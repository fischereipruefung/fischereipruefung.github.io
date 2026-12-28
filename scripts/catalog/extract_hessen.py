"""Liest den Fragenkatalog des Landes Hessen aus dem amtlichen PDF.

Aufruf: python3 scripts/catalog/extract_hessen.py KATALOG.pdf
Nötig ist pdfplumber. Das PDF druckt die richtige Antwort fett, hessen.txt
kennzeichnet sie mit einem Stern vor dem Buchstaben. Danach build.py starten.
Quelle: https://landwirtschaft.hessen.de/wasser/fischerei
"""

import re
import sys
from pathlib import Path

import pdfplumber

out = []
answer = None  # Zeile und Fettdruck der Antwort, die gerade gelesen wird


def close():
    """Setzt den Stern, wenn alle Zeilen der Antwort fett sind."""
    if answer is None:
        return
    at, bold = answer
    assert len(set(bold)) == 1, (out[at], bold)
    if bold[0]:
        out[at] = "*" + out[at]


with pdfplumber.open(sys.argv[1]) as pdf:
    for page in pdf.pages:
        for line in page.extract_text_lines(return_chars=True):
            text = line["text"].strip()
            if line["top"] < 60:  # Kopfzeile
                continue
            chars = [c for c in line["chars"] if c["text"].strip()]
            share = sum("Bold" in c["fontname"] for c in chars) / len(chars)
            if line["x0"] < 80:  # Sachgebiet
                close()
                answer = None
                out += ["", f"# {text}"]
            elif line["x0"] < 100:  # Frage
                close()
                answer = None
                out += ["", text]
            elif re.match(r"[abc]\)", text):
                close()
                out.append(text)
                answer = (len(out) - 1, [share > 0.9])
            else:
                out.append(text)
                if answer:
                    answer[1].append(share > 0.9)
close()
target = Path(__file__).parent / "hessen.txt"
target.write_text("\n".join(out).strip() + "\n", encoding="utf-8")
print(sum(s.startswith("*") for s in out), "Lösungen in", target.name)
