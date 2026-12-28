"""Liest die bayerischen Prüfungsfragen aus dem amtlichen PDF.

Aufruf: python3 scripts/catalog/extract_bayern.py PRUEFUNGSFRAGEN.pdf
Nötig ist pdfplumber. Das PDF ist eine Tabelle mit den Spalten Sortierung,
richtige Antwort, (Bild,) Frage und Antwort A bis C. Durchgestrichene Fragen gelten nicht
mehr, das Skript kennzeichnet sie mit [gestrichen]. Die Bilder zu den Bildfragen
(B1 bis B4) sind geschützt, das Skript liest nur den Text. Danach build.py starten.
Quelle: https://fischerpruefung-online.bayern.de/fprApp/verwaltung/Downloads
"""

import re
import sys
from pathlib import Path

import pdfplumber

# Nummern im Katalog, Bezeichnungen aus dem Ausbildungsplan der LfL (Stand März 2022)
AREAS = {
    "1": "Fischkunde",
    "2": "Gewässerkunde",
    "3": "Schutz und Pflege der Fischgewässer, Fischhege",
    "4": "Fanggeräte, fischereiliche Praxis, Behandlung gefangener Fische",
    "5": "Rechtsvorschriften",
    "B1": "Insektenlarven am Bild",
    "B2": "Fischarten am Bild",
    "B3": "Angelgerät am Bild",
    "B4": "Knoten am Bild",
}
# Im PDF mitten im Wort umbrochen
BROKEN = {"Schlaufenverbindungskno ten": "Schlaufenverbindungsknoten", "Unterwasserposen-montage": "Unterwasserposenmontage"}
ROW_ID = re.compile(r"(\d|B\d)\.(\d+)")


def cell(words):
    """Wörter einer Zelle zeilenweise verbinden, Bindestriche am Zeilenende schließen."""
    lines = {}
    for w in sorted(words, key=lambda w: (w["top"], w["x0"])):
        top = next((t for t in lines if abs(t - w["top"]) <= 2), w["top"])
        lines.setdefault(top, []).append(w["text"])
    text = "\n".join(" ".join(line) for line in lines.values())
    text = re.sub(r"(?<=\w)-\n(?!(?:und|oder|bzw)\b)", "-", text)
    text = re.sub(r"\s+(?=[?,;.])", "", re.sub(r"\s+", " ", text))
    for wrong, right in BROKEN.items():
        text = text.replace(wrong, right)
    return text


def column_starts(words):
    """Linke Kanten von Frage und Antwort A bis C. Nur Tabellenseiten mit Kopf haben sie."""
    head = [w for w in words if w["top"] < 90]
    question = [w["x0"] for w in head if w["text"] == "Frage"]
    answers = [
        w["x0"] for w in head if w["text"] == "Antwort"
        and any(v["text"] in ("A", "B", "C") and 0 < v["x0"] - w["x1"] < 8 and abs(v["top"] - w["top"]) < 3 for v in head)
    ]
    return question + sorted(answers)


questions = {}
with pdfplumber.open(sys.argv[1]) as pdf:
    starts = None
    for page in pdf.pages:
        words = page.extract_words(x_tolerance=1.5, y_tolerance=2)
        starts = column_starts(words) or starts  # Folgeseiten der Bildfragen haben keinen Kopf
        assert len(starts) == 4, (page.page_number, starts)
        ids = sorted((w for w in words if w["x0"] < 110 and ROW_ID.fullmatch(w["text"])), key=lambda w: w["top"])
        # Dünne Balken mitten durch die Nummer: Frage gestrichen
        strikes = [r for r in page.rects if r["height"] < 1.5]
        for row, following in zip(ids, ids[1:] + [None]):
            top, end = row["top"] - 4, following["top"] - 4 if following else page.height - 50
            inside = [w for w in words if top <= w["top"] < end]
            columns = [[], [], [], []]
            for w in inside:
                if w["x0"] >= starts[0] - 3:
                    columns[max(i for i, x in enumerate(starts) if w["x0"] >= x - 3)].append(w)
            solution = [w["text"] for w in inside if row["x1"] < w["x0"] < starts[0] - 3 and w["text"] in ("A", "B", "C")]
            struck = any(
                r["x0"] < row["x1"] and r["x1"] > row["x0"] and row["top"] + 2 < r["top"] < row["bottom"] - 2 for r in strikes
            )
            area, number = ROW_ID.fullmatch(row["text"]).groups()
            if area in AREAS:
                texts = [cell(c) for c in columns]
                assert len(solution) == 1 and all(texts), (row["text"], solution, texts)
                assert (area, int(number)) not in questions, row["text"]
                questions[area, int(number)] = (struck, solution[0], texts)

out = []
for area, name in AREAS.items():
    out += ["", f"# {area}: {name}"]
    for number in sorted(n for a, n in questions if a == area):
        struck, solution, (text, *options) = questions[area, number]
        out += ["", f"{number}. {'[gestrichen] ' * struck}{text}"]
        out += [f"{'*' * (x == solution)}{x.lower()}) {o}" for x, o in zip("ABC", options)]
target = Path(__file__).parent / "bayern.txt"
target.write_text("\n".join(out).strip() + "\n", encoding="utf-8")
print(len(questions), "Fragen, davon", sum(q[0] for q in questions.values()), "gestrichen, in", target.name)
