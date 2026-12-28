import { readdirSync } from "node:fs";
import { CATALOGS, getCatalog, type CatalogId } from "./catalog";
import { IMAGES } from "./images";
import { PAIR_BY_ID, PAIR_GROUPS, PAIR_QUESTIONS } from "./pairs";
import { CHOICES, MAX_POINTS, PARTS, PASS_POINTS, ROD_TASKS } from "./rods";
import { PICTURED, SPECIES, SPECIES_BY_ID } from "./species";

const perArea = (id: CatalogId) => {
  const { areas, questions } = getCatalog(id);
  return areas.map((a) => questions.filter((q) => q.area === a.id).length);
};

it("enthält für NRW die 354 seit Juli 2026 gültigen Fragen", () => {
  expect(perArea("nw")).toEqual([53, 73, 77, 45, 41, 65]);
  const { questionById } = getCatalog("nw");
  expect(questionById.size).toBe(354);
  for (const id of ["F4", "F13", "F44", "F47", "F52"])
    expect(questionById.has(id)).toBe(false);
});

it("enthält für Hessen alle 563 Fragen", () => {
  expect(perArea("he")).toEqual([156, 162, 94, 115, 36]);
});

it("enthält für Schleswig-Holstein alle 549 Fragen mit Bildern", () => {
  expect(perArea("sh")).toEqual([127, 65, 132, 61, 86, 78]);
});

it("enthält für Sachsen-Anhalt alle 619 Fragen", () => {
  expect(perArea("st")).toEqual([209, 108, 125, 177]);
  // Wortlaut von 2022 mit Hinweis auf das Recht von 2026
  expect(getCatalog("st").questionById.get("Gs56")).toMatchObject({
    text: "Welche Fischseuche ist anzeigepflichtig?",
    note: expect.stringContaining("meldepflichtig"),
  });
});

it("enthält für Bayern die gültigen Textfragen und Bildfragen mit freiem Bild", () => {
  // 974 Textfragen, 23 zu Fischarten am Bild, 29 mit Zeichnung
  expect(perArea("by")).toEqual([341, 135, 133, 214, 203]);
  const { questionById } = getCatalog("by");
  // Im amtlichen PDF durchgestrichen
  for (const id of ["1.132", "3.032", "5.054", "5.219", "B2.22", "B3.7"])
    expect(questionById.has(id), id).toBe(false);
  expect(questionById.get("1.026")).toMatchObject({ area: "1", correct: 2 });
  expect(questionById.get("B2.3")).toMatchObject({
    area: "1",
    correct: 1,
    image: "doebel",
  });
  expect(questionById.get("B1.3")).toMatchObject({
    area: "2",
    correct: 1,
    drawing: "steinfliege.svg",
  });
  expect(questionById.get("B4.7")).toMatchObject({
    area: "4",
    correct: 2,
    drawing: "clinchknoten.webp",
  });
});

it("zeigt zu jeder Bildfrage ein Bild", () => {
  for (const c of CATALOGS)
    for (const q of c.questions) {
      if (q.image) expect(IMAGES[q.image], `${c.id} ${q.id}`).toBeDefined();
      else if (!q.drawing)
        expect(q.text, `${c.id} ${q.id}`).not.toMatch(
          /abgebildet|dargestellt/i,
        );
    }
});

it("nutzt jede Zeichnung für genau eine Frage", () => {
  const used = CATALOGS.flatMap((c) =>
    c.questions.flatMap((q) => q.drawing ?? []),
  );
  expect(used.sort()).toEqual(readdirSync("public/zeichnungen").sort());
});

it.each(CATALOGS)("hat für $name eine lösbare Prüfung", (c) => {
  expect(c.questionById.size).toBe(c.questions.length);
  for (const a of c.areas)
    expect(
      c.questions.filter((q) => q.area === a.id).length,
      a.name,
    ).toBeGreaterThanOrEqual(c.exam.perArea);
  expect(c.areas.length * c.exam.perArea).toBe(60);
});

it.each(CATALOGS)("hat für $name drei Antworten und eine Lösung", (c) => {
  for (const q of c.questions) {
    expect(q.text, q.id).not.toBe("");
    expect(new Set(q.options).size, q.id).toBe(3);
    expect([0, 1, 2], q.id).toContain(q.correct);
  }
});

it("führt die 49 Arten mit Bild", () => {
  expect(PICTURED).toHaveLength(49);
  expect(new Set(SPECIES.map((s) => s.name)).size).toBe(49);
});

it("hat zu jedem Bild einen vollständigen Nachweis", () => {
  const files = Object.entries(IMAGES).map(([id, image]) => {
    const { species, file, title, author, license, source } = image!;
    for (const v of [species, title, author, license, source])
      expect(v, id).toBeTruthy();
    return file;
  });
  expect(files.sort()).toEqual(readdirSync("public/arten").sort());
});

it("hat zehn Rutenaufgaben mit 28 Punkten und wählbaren Lösungen", () => {
  expect(ROD_TASKS.map((t) => t.id)).toEqual(
    Array.from({ length: 10 }, (_, i) => `A${i + 1}`),
  );
  expect([MAX_POINTS, PASS_POINTS]).toEqual([28, 25]);
  for (const t of ROD_TASKS)
    for (const p of PARTS) {
      expect(t.accept[p.id].length, `${t.id} ${p.id}`).toBeGreaterThan(0);
      for (const a of t.accept[p.id]) expect(CHOICES[p.id]).toContain(a);
    }
});

it("hat zu jeder Verwechslungsgruppe gültige Fragen und Arten", () => {
  expect(PAIR_BY_ID.size).toBe(PAIR_QUESTIONS.length);
  for (const g of PAIR_GROUPS) {
    for (const s of g.species) expect(SPECIES_BY_ID.has(s), s).toBe(true);
    expect(
      PAIR_QUESTIONS.some((q) => q.group === g.id),
      g.id,
    ).toBe(true);
  }
  for (const q of PAIR_QUESTIONS) {
    expect(
      PAIR_GROUPS.some((g) => g.id === q.group),
      q.id,
    ).toBe(true);
    expect(q.options[q.correct], q.id).toBeTruthy();
    expect(new Set(q.options).size, q.id).toBe(q.options.length);
  }
});
