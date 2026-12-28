"""Liest den Fragenkatalog des Landes Schleswig-Holstein aus dem amtlichen PDF.

Aufruf: python3 scripts/catalog/extract_schleswig_holstein.py KATALOG.pdf
Nötig ist pdfplumber. Das PDF enthält keine Lösungen, sie stehen in
answers_sh.py oder folgen aus dem hessischen Katalog. Danach build.py starten.
Quelle: https://www.schleswig-holstein.de/DE/fachinhalte/F/fischerei/Startseite_Box_Recht_Infos
"""

import re
import sys
from pathlib import Path

import pdfplumber

out = []
with pdfplumber.open(sys.argv[1]) as pdf:
    for page in pdf.pages:
        for line in page.extract_text_lines(return_chars=True):
            text = line["text"].strip()
            if line["top"] < 60 or line["top"] > 790:  # Kopfzeile, Seitenzahl
                continue
            if text.startswith("Bildnachweis für alle") or text == "ILLUSTRATION":
                continue
            bold = "Bold" in line["chars"][0]["fontname"]
            if bold and (m := re.search(r"\((\w+)\)", text)):  # Sachgebiet
                out += ["", f"# {m[1]}: {text}"]
            elif line["x0"] < 80 and re.match(r"\d+ ?\.", text):  # Frage
                out += ["", re.sub(r"^(\d+) ?\. ?", r"\1. ", text)]
            else:
                out.append(text)
target = Path(__file__).parent / "schleswig-holstein.txt"
target.write_text("\n".join(out).strip() + "\n", encoding="utf-8")
print(sum(bool(re.match(r"\d+\. ", s)) for s in out), "Fragen in", target.name)
