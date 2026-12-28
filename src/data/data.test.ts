import { existsSync } from "node:fs";
import { AREAS, QUESTIONS, QUESTION_BY_ID } from "./catalog";
import { PAIR_BY_ID, PAIR_GROUPS, PAIR_QUESTIONS } from "./pairs";
import { CHOICES, MAX_POINTS, PARTS, PASS_POINTS, ROD_TASKS } from "./rods";
import { PICTURED, SPECIES, SPECIES_BY_ID } from "./species";

it("enthält die 354 seit Juli 2026 gültigen Fragen", () => {
  const count = AREAS.map(
    (a) => QUESTIONS.filter((q) => q.area === a.id).length,
  );
  expect(count).toEqual([53, 73, 77, 45, 41, 65]);
  expect(QUESTION_BY_ID.size).toBe(354);
  for (const id of ["F4", "F13", "F44", "F47", "F52"])
    expect(QUESTION_BY_ID.has(id)).toBe(false);
});

it("jede Frage hat drei verschiedene Antworten und eine Lösung", () => {
  for (const q of QUESTIONS) {
    expect(q.text, q.id).not.toBe("");
    expect(new Set(q.options).size, q.id).toBe(3);
    expect([0, 1, 2], q.id).toContain(q.correct);
  }
});

it("führt die 49 Arten mit vollständigem Bildnachweis", () => {
  expect(SPECIES).toHaveLength(49);
  expect(new Set(SPECIES.map((s) => s.name)).size).toBe(49);
  for (const s of PICTURED) {
    const { file, title, author, license, source } = s.image!;
    for (const v of [file, title, author, license, source])
      expect(v, s.id).toBeTruthy();
    expect(existsSync(`public/arten/${file}`), file).toBe(true);
  }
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
