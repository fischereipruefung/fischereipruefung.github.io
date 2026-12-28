"""Erzeugt die Dateien in src/data/questions aus den amtlichen Katalogen.

Aufruf: python3 scripts/catalog/build.py
anlage1.txt (Nordrhein-Westfalen) stammt aus dem PDF (pdftotext -layout), die
Lösungen stehen in answers.py. hessen.txt erzeugt extract_hessen.py, dort steht
vor der richtigen Antwort ein Stern. schleswig-holstein.txt erzeugt
extract_schleswig_holstein.py, die Lösungen kommen aus Hessen und answers_sh.py.
sachsen-anhalt.txt erzeugt extract_sachsen_anhalt.py, dort ist immer a richtig.
bayern.txt erzeugt extract_bayern.py, mit Stern wie bei Hessen.
"""

import json
import re
from pathlib import Path

import answers as nw
import answers_sh as sh

HERE = Path(__file__).parent
DATA = HERE / "../../src/data"
OUT = DATA / "questions"
# Seit dem 1.7.2026 ersatzlos gestrichen
REMOVED = {"F4", "F13", "F44", "F47", "F52"}
FIXES = [("l0°C", "10 °C"), ("l8°C", "18 °C"), ("11 ,5", "11,5"), ("Wieviel ", "Wie viel "), ("wieviel ", "wie viel ")]

# Hinweise zu Fragen aus Sachsen-Anhalt, deren Recht sich seit dem Katalog von
# 2022 geändert hat. Der Wortlaut selbst bleibt unverändert (§ 62 UrhG).
SAXONY_ANHALT_NOTES = {
    # Tierseuchenmeldeverordnung vom 10.3.2026, Anlage 1 Teil 2 Nr. 3
    "Gs56": "Hinweis der App, nicht amtlich: Seit dem 11. März 2026 heißen diese Seuchen „meldepflichtig“ statt „anzeigepflichtig“. IHN gehört weiter dazu, SVC nicht.",
}

# Lösungen der bayerischen Bildfragen und die Bilder der App in images.json
BAVARIAN_PICTURES = {
    "Seesaibling": "seesaibling",
    "Brachse": "brasse",
    "Aitel (Döbel)": "doebel",
    "Äsche": "aesche",
    "Bachforelle": "bachforelle",
    "Bachsaibling": "bachsaibling",
    "Barbe": "barbe",
    "Flussbarsch": "flussbarsch",
    "Güster": "guester",
    "Kaulbarsch": "kaulbarsch",
    "Nase": "nase",
    "Rutte (Quappe, Trüsche)": "quappe",
    "Schlammpeitzger": "schlammpeitzger",
    "Schneider": "schneider",
    "Schrätzer": "schraetzer",
    "Waller (Wels)": "wels",
    "Zander": "zander",
    "Hecht": "hecht",
    "Spiegelkarpfen": "spiegelkarpfen",
    "Dreistachliger Stichling": "dreistachliger-stichling",
    "Giebel": "giebel",
    "Schleie": "schleie",
    "Nerfling (Aland)": "aland",
}
# Eigene Zeichnungen aus scripts/drawings in der Reihenfolge der Fragen, ein Strich heißt gestrichen
BAVARIAN_DRAWINGS = {
    "B1": "eintagsfliege.svg kleinlibelle.svg steinfliege.svg koecherfliege_ohne.svg koecherfliege_mit.svg grosslibelle.svg",
    "B3": "fliegenrolle.svg stationaerrolle.svg multirolle.svg gummifisch.svg futterkorb.svg spinnmontage.svg - bissanzeiger.svg"
    " haarmontage.svg trockenfliege.svg welsmontage.svg lipgrip.svg spinner.svg spundwandkescher.svg watkescher.svg"
    " blinker.svg wobbler.svg",
    "B4": "blutknoten.webp hakenschaftknoten.webp rapalaknoten.webp schlaufenverbindung.webp spulenachsenknoten.webp"
    " chirurgenknoten.webp clinchknoten.webp",
}
# Prüfungsgebiet der Bildfragen, nach dem Ausbildungsplan der LfL
BAVARIAN_AREAS = {"B1": "2", "B2": "1", "B3": "4", "B4": "4"}


def join(a, b):
    """Zeilen verbinden, Trennstriche am Zeilenende auflösen."""
    if a.endswith("-") and b[:1].islower() and not b.startswith(("und ", "oder ")):
        return a[:-1] + b
    if a.endswith("/") or b.startswith("/"):
        return a + b
    return f"{a} {b}"


def parse(file, header, separator=""):
    """Liest Fragen und Antworten. Ein Stern vor der Antwort heißt richtig."""
    questions, area, slot = [], None, None
    for line in (HERE / file).read_text(encoding="utf-8").splitlines():
        s = line.replace("\f", "").strip()
        if not s:
            continue
        if m := re.match(header, s):
            area, slot, number = m[1], None, 0
        elif area is None:
            continue
        elif m := re.match(r"^(\d+)\. ?(.*)", s):
            number += 1
            assert int(m[1]) == number, (file, area, s)
            questions.append({"id": f"{area}{separator}{number}", "area": area, "text": m[2], "options": []})
            slot = "text"
        elif m := re.match(r"^(\*?)[abc]\) ?(.*)", s):
            if m[1]:
                assert "correct" not in questions[-1], questions[-1]
                questions[-1]["correct"] = len(questions[-1]["options"])
            questions[-1]["options"].append(m[2])
            slot = "options"
        elif slot == "text":
            questions[-1]["text"] = join(questions[-1]["text"], s)
        else:
            questions[-1]["options"][-1] = join(questions[-1]["options"][-1], s)
    for q in questions:
        assert len(q["options"]) == 3, q
    return questions


def write(name, questions):
    (OUT / f"{name}.json").write_text(json.dumps(questions, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{name}: {len(questions)} Fragen, {sum('note' in q for q in questions)} Erklärungen")


def solutions(answers):
    """Aus {"A": "1c 2b"} wird {"A1": 2, "A2": 1}."""
    return {f"{a}{x[:-1]}": "abc".index(x[-1]) for a, row in answers.items() for x in row.split()}


def fix(t):
    for a, b in FIXES:
        t = t.replace(a, b)
    return re.sub(r"\s+", " ", t).strip()


def nordrhein_westfalen():
    key = solutions(nw.ANSWERS)
    out = []
    for q in parse("anlage1.txt", r"^([A-F])\. ?[A-ZÄÖÜ]{3}"):
        if q["id"] in REMOVED:
            continue
        item = {"id": q["id"], "area": q["area"], "text": fix(q["text"]), "options": [fix(o) for o in q["options"]], "correct": key.pop(q["id"])}
        if q["id"] in nw.NOTES:
            item["note"] = nw.NOTES[q["id"]]
        out.append(item)
    assert not key and len(out) == 354, (key, len(out))
    assert not (set(nw.NOTES) - {q["id"] for q in out})
    return out


def hessen():
    out = parse("hessen.txt", r"^# (\d)\.", ".")
    assert all("correct" in q for q in out) and len(out) == 563, len(out)
    return out


def plain(t):
    return re.sub(r"[\W_]", "", t.lower())


def bayern():
    images = json.loads((DATA / "images.json").read_text(encoding="utf-8"))
    out, without = [], []
    for q in parse("bayern.txt", r"^# (\w+):", "."):
        if q["text"].startswith("[gestrichen]"):
            continue
        area, number = q["id"].split(".")
        # Die amtlichen Bilder sind geschützt, die App zeigt eigene
        q["area"] = BAVARIAN_AREAS.get(area, area)
        if area in BAVARIAN_DRAWINGS:
            q["drawing"] = BAVARIAN_DRAWINGS[area].split()[int(number) - 1]
        elif area == "B2":
            q["image"] = BAVARIAN_PICTURES[q["options"][q["correct"]]]
            if q["image"] not in images:
                without.append(q["image"])
                continue
        else:
            q["id"] = f"{area}.{number:0>3}"
        out.append(q)
    assert all("correct" in q for q in out) and len(out) + len(without) == 974 + 23 + 29, (len(out), without)
    if without:
        print("by: noch ohne Bild:", *without)
    return out


def schleswig_holstein(he):
    """Gleiche Frage mit gleichen Antworten in Hessen heißt gleiche Lösung."""
    known = {(plain(q["text"]), frozenset(map(plain, q["options"]))): plain(q["options"][q["correct"]]) for q in he}
    key = solutions(sh.ANSWERS)
    pictures = {f"SFk{i}": name for i, name in enumerate(sh.PICTURES, 1)}
    images = json.loads((DATA / "images.json").read_text(encoding="utf-8"))
    out, shared, without = [], 0, []
    for q in parse("schleswig-holstein.txt", r"^# (\w+):"):
        options = [plain(o) for o in q["options"]]
        solution = known.get((plain(q["text"]), frozenset(options)))
        if solution:
            q["correct"] = options.index(solution)
            shared += 1
        else:
            q["correct"] = key.pop(q["id"])
        if q["area"] == "SFk":
            # Die Zeichnungen sind geschützt, die App zeigt ein eigenes Bild
            q["text"] = re.sub(r" \(Bild SFk_\w+\)", "", q["text"])
            q["image"] = pictures.pop(q["id"])
            if q["image"] not in images:  # ohne Bild nicht lösbar
                without.append(q["image"])
                continue
        # Verirrte Anführungszeichen um eine ganze Antwort
        q["options"] = [re.sub(r'^"(.*)“$', r"\1", o) for o in q["options"]]
        if q["id"] in sh.NOTES:
            q["note"] = sh.NOTES[q["id"]]
        out.append(q)
    assert not key and not pictures and (len(out) + len(without), shared) == (549, 382), (key, pictures, len(out), shared)
    if without:
        print("sh: noch ohne Bild:", *without)
    assert not (set(sh.NOTES) - {q["id"] for q in out})
    return out


def sachsen_anhalt():
    out = parse("sachsen-anhalt.txt", r"^# (\w+):")
    assert all(q["correct"] == 0 for q in out) and len(out) == 619, len(out)
    for q in out:
        # Im PDF fehlt an zwei Stellen ein Leerzeichen, sonst bleibt der Wortlaut (§ 62 UrhG)
        q["options"] = [re.sub(r"\b(von|des)(?=(Wasservögeln|Gewässers)\b)", r"\1 ", o) for o in q["options"]]
        if q["id"] in SAXONY_ANHALT_NOTES:
            q["note"] = SAXONY_ANHALT_NOTES[q["id"]]
    return out


he = hessen()
write("by", bayern())
write("nw", nordrhein_westfalen())
write("he", he)
write("sh", schleswig_holstein(he))
write("st", sachsen_anhalt())
