"""Liest den Fragenkatalog des Landes Sachsen-Anhalt aus dem amtlichen PDF.

Aufruf: python3 scripts/catalog/extract_sachsen_anhalt.py KATALOG.pdf
Nötig ist pdfplumber. Das PDF ist eine Tabelle mit den Spalten Frage, richtige
Antwort und zwei falsche Antworten, ohne Nummern. Das Skript zählt je Fachgebiet
in der Reihenfolge des Katalogs. Danach build.py starten.
Quelle: https://fischerpruefung.sachsen-anhalt.de/
"""

import re
import sys
from pathlib import Path

import pdfplumber

AREAS = {"Fischkunde": "Fk", "Gewässerkunde": "Gw", "Gesetzeskunde": "Gs", "Gerätekunde": "Gr"}
# Zwei Regeln in einer Zelle, im PDF nur durch den Zeilenwechsel getrennt
TWO_LINES = "steife Rutenspitze\nkleiner Haken"


def cell(text):
    """Zeilen einer Zelle verbinden. Der Wortlaut bleibt unverändert (§ 62 UrhG)."""
    text = text.strip().replace(TWO_LINES, TWO_LINES.replace("\n", "; "))
    text = re.sub(r"(?<=\w)-\n(?=(?:und|oder|bzw)\b)", "- ", text)
    text = re.sub(r"(?<=[a-zäöüß])-\n(?=[a-zäöüß])", "", text)
    text = re.sub(r"(?<=\w)([-/])\n", r"\1", text)
    return re.sub(r"\s+", " ", text)


out, area, number = [], None, 0
with pdfplumber.open(sys.argv[1]) as pdf:
    for page in pdf.pages[1:]:  # Seite 1 ist das Deckblatt
        if m := re.search(r"^Fachgebiet (.+)$", page.extract_text(), re.M):
            area, number = m[1], 0
            out += ["", f"# {AREAS[area]}: {area}"]
        for table in page.extract_tables():
            for row in table:
                if row[0] == "Frage":
                    continue
                question, *options = map(cell, row)
                assert question and len(options) == 3 and all(options), row
                number += 1
                out += ["", f"{number}. {question}"]
                out += [f"{'*' * (x == 'a')}{x}) {o}" for x, o in zip("abc", options)]
target = Path(__file__).parent / "sachsen-anhalt.txt"
target.write_text("\n".join(out).strip() + "\n", encoding="utf-8")
print(sum(s.startswith("*") for s in out), "Lösungen in", target.name)
