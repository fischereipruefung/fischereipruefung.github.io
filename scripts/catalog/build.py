"""Erzeugt src/data/questions.json aus dem Text des amtlichen Katalogs.

Aufruf: python3 scripts/catalog/build.py
anlage1.txt stammt aus dem PDF (pdftotext -layout).
"""

import json
import re
from pathlib import Path

from answers import ANSWERS, NOTES, UNSURE

HERE = Path(__file__).parent
# Seit dem 1.7.2026 ersatzlos gestrichen
REMOVED = {"F4", "F13", "F44", "F47", "F52"}
FIXES = [("l0°C", "10 °C"), ("l8°C", "18 °C"), ("11 ,5", "11,5"), ("Wieviel ", "Wie viel "), ("wieviel ", "wie viel ")]


def join(a, b):
    """Zeilen verbinden, Trennstriche am Zeilenende auflösen."""
    if a.endswith("-") and b[:1].islower() and not b.startswith(("und ", "oder ")):
        return a[:-1] + b
    if a.endswith("/"):
        return a + b
    return f"{a} {b}"


questions, area, slot = [], None, None
for line in (HERE / "anlage1.txt").read_text(encoding="utf-8").splitlines():
    s = line.replace("\f", "").strip()
    if not s:
        continue
    if m := re.match(r"^([A-F])\. ?[A-ZÄÖÜ]{3}", s):
        area, slot = m[1], None
    elif area is None:
        continue
    elif m := re.match(r"^(\d+)\. ?(.*)", s):
        questions.append({"id": f"{area}{m[1]}", "area": area, "text": m[2], "options": []})
        slot = "text"
    elif m := re.match(r"^([abc])\) ?(.*)", s):
        questions[-1]["options"].append(m[2])
        slot = "options"
    elif slot == "text":
        questions[-1]["text"] = join(questions[-1]["text"], s)
    else:
        questions[-1]["options"][-1] = join(questions[-1]["options"][-1], s)

key = {f"{a}{x[:-1]}": "abc".index(x[-1]) for a, row in ANSWERS.items() for x in row.split()}


def fix(t):
    for a, b in FIXES:
        t = t.replace(a, b)
    return re.sub(r"\s+", " ", t).strip()


out = []
for q in questions:
    if q["id"] in REMOVED:
        continue
    assert len(q["options"]) == 3, q
    item = {"id": q["id"], "area": q["area"], "text": fix(q["text"]), "options": [fix(o) for o in q["options"]], "correct": key.pop(q["id"])}
    if q["id"] in NOTES:
        item["note"] = NOTES[q["id"]]
    if q["id"] in UNSURE:
        item["unsure"] = UNSURE[q["id"]]
    out.append(item)
assert not key and len(out) == 354, (key, len(out))
assert not ({*NOTES, *UNSURE} - {q["id"] for q in out})
(HERE / "../../src/data/questions.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(len(out), "Fragen,", len(NOTES), "Erklärungen,", len(UNSURE), "unsicher")
