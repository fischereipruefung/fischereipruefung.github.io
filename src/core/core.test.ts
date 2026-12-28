import { CATALOGS, getCatalog, type Catalog } from "@/data/catalog";
import { PARTS, ROD_TASKS, STEPS } from "@/data/rods";
import { SPECIES } from "@/data/species";
import { answerCard, deckProgress, emptyDeck, nextCard, restart } from "./deck";
import { createExam, examSize, gradeExam, remainingMs } from "./exam";
import { gradeRod } from "./rods";
import { nameChoices } from "./species";
import { addAnswer, hardest, percent, sumTallies } from "./stats";
import {
  CHOICE_KEY,
  collectBackup,
  exportBackup,
  importBackup,
  initialState,
  loadChoice,
  loadState,
  storageKey,
} from "./store";

const NW = getCatalog("nw");
const HE = getCatalog("he");
const ST = getCatalog("st");
const BY = getCatalog("by");

const ids = Array.from({ length: 30 }, (_, i) => `k${i}`);

describe("Kartenstapel", () => {
  it("zeigt richtige Karten erst wieder, wenn alle durch sind", () => {
    let deck = emptyDeck();
    const seen: string[] = [];
    for (let id = nextCard(deck, ids); id; id = nextCard(deck, ids)) {
      seen.push(id);
      deck = answerCard(deck, id, true);
    }
    expect(seen).toHaveLength(30);
    expect(new Set(seen).size).toBe(30);
    expect(nextCard(restart(deck, ids), ids)).not.toBeNull();
  });

  it("bringt eine falsche Karte nach zehn anderen wieder, bis sie zweimal stimmt", () => {
    let deck = emptyDeck();
    const wrong = nextCard(deck, ids)!;
    deck = answerCard(deck, wrong, false);
    const at: number[] = [];
    for (let i = 1; ; i++) {
      const id = nextCard(deck, ids);
      if (!id) break;
      if (id === wrong) at.push(i);
      deck = answerCard(deck, id, true);
    }
    expect(at).toEqual([11, 22]);
    expect(deckProgress(deck, ids).done).toBe(30);
  });

  it("zählt nach einem neuen Fehler wieder von vorn", () => {
    let deck = answerCard(emptyDeck(), "a", false);
    deck = answerCard(deck, "a", true);
    deck = answerCard(deck, "a", false);
    deck = answerCard(deck, "a", true);
    expect(deckProgress(deck, ["a"])).toMatchObject({ done: 0, retry: 1 });
    expect(deckProgress(answerCard(deck, "a", true), ["a"]).done).toBe(1);
  });

  it("bleibt in der Auswahl und wiederholt Reste vor ihrer Zeit", () => {
    let deck = answerCard(emptyDeck(), "x", false);
    expect(nextCard(deck, ["a"])).toBe("a");
    deck = answerCard(deck, "a", false);
    expect(nextCard(deck, ["a", "x"])).toBe("x");
    expect(nextCard(deck, ["a"])).toBe("a");
  });

  it("setzt nur die gewählten Karten zurück", () => {
    let deck = answerCard(emptyDeck(), "a", true);
    deck = answerCard(deck, "b", true);
    expect(restart(deck, ["a"]).cards).toEqual({ b: "done" });
  });
});

describe("Prüfung", () => {
  // Fehler in den ersten Fragen jedes Sachgebiets
  const graded = (catalog: Catalog, wrongPerArea: number[]) => {
    const e = createExam(catalog, 1000);
    const { perArea } = catalog.exam;
    e.answers = e.ids.map((id, i) => {
      const { correct } = catalog.questionById.get(id)!;
      return i % perArea < wrongPerArea[Math.floor(i / perArea)]
        ? (correct + 1) % 3
        : correct;
    });
    return gradeExam(catalog, e, 2000);
  };

  it.each(CATALOGS)("zieht für $name gleich viele je Sachgebiet", (c) => {
    const e = createExam(c, 1000);
    expect(new Set(e.ids).size).toBe(examSize(c));
    for (const a of c.areas)
      expect(
        e.ids.filter((id) => c.questionById.get(id)!.area === a.id),
      ).toHaveLength(c.exam.perArea);
  });

  it("verlangt in NRW 45 richtige und sechs je Sachgebiet", () => {
    const passed = (wrong: number[]) => graded(NW, wrong);
    expect(passed([3, 3, 3, 3, 3, 0])).toMatchObject({
      right: 45,
      passed: true,
    });
    expect(passed([3, 3, 3, 3, 3, 1])).toMatchObject({
      right: 44,
      passed: false,
    });
    expect(passed([5, 0, 0, 0, 0, 0])).toMatchObject({
      right: 55,
      passed: false,
    });
    expect(passed([4, 0, 0, 0, 0, 0])).toMatchObject({
      right: 56,
      passed: true,
    });
  });

  it("verlangt in Hessen 45 richtige und neun je Sachgebiet", () => {
    const passed = (wrong: number[]) => graded(HE, wrong);
    expect(passed([3, 3, 3, 3, 3])).toMatchObject({ right: 45, passed: true });
    expect(passed([4, 0, 0, 0, 0])).toMatchObject({ right: 56, passed: false });
  });

  it("verlangt in Bayern 45 richtige und sechs je Sachgebiet", () => {
    const passed = (wrong: number[]) => graded(BY, wrong);
    expect(passed([6, 6, 3, 0, 0])).toMatchObject({ right: 45, passed: true });
    expect(passed([7, 0, 0, 0, 0])).toMatchObject({ right: 53, passed: false });
  });

  it("verlangt in Sachsen-Anhalt nur 45 richtige, egal in welchem Sachgebiet", () => {
    const passed = (wrong: number[]) => graded(ST, wrong);
    expect(passed([15, 0, 0, 0])).toMatchObject({ right: 45, passed: true });
    expect(passed([4, 4, 4, 4])).toMatchObject({ right: 44, passed: false });
  });

  it("wertet offene Fragen als falsch und läuft nach der Prüfungszeit ab", () => {
    const e = createExam(HE, 1000);
    expect(gradeExam(HE, e, 0).right).toBe(0);
    expect(remainingMs(e, HE.exam, 1000)).toBe(120 * 60_000);
    expect(remainingMs(e, HE.exam, 1e9)).toBe(0);
  });
});

describe("Auswertung", () => {
  it("rechnet Quoten und findet schwierige Karten", () => {
    let t = addAnswer({}, "a", true);
    t = addAnswer(t, "a", false);
    t = addAnswer(t, "b", false);
    t = addAnswer(t, "c", true);
    expect(sumTallies(t, ["a", "b", "c", "d"])).toEqual({ right: 2, wrong: 2 });
    expect(percent({ right: 2, wrong: 1 })).toBe(67);
    expect(percent({ right: 0, wrong: 0 })).toBeNull();
    expect(hardest(t, ["a", "b", "c"], 5)).toEqual(["b", "a"]);
  });
});

describe("Praxis", () => {
  it("vergibt 28 Punkte für die Musterlösung", () => {
    for (const task of ROD_TASKS) {
      const chosen = Object.fromEntries(
        PARTS.map((p) => [p.id, task.accept[p.id][0]]),
      );
      expect(gradeRod(task, chosen, STEPS)).toMatchObject({
        points: 28,
        passed: true,
      });
      expect(gradeRod(task, { ...chosen, rod: "x" }, STEPS)).toMatchObject({
        points: 25,
        passed: true,
      });
      expect(
        gradeRod(task, { ...chosen, rod: "x" }, [...STEPS].reverse()),
      ).toMatchObject({ points: 23, passed: false });
    }
  });

  it("stellt verwechselbare Arten immer gemeinsam zur Wahl", () => {
    const names = nameChoices(SPECIES.find((s) => s.id === "doebel")!);
    expect(names).toEqual(expect.arrayContaining(["Döbel", "Aland", "Hasel"]));
  });

  it("bietet vier verschiedene Artnamen mit dem richtigen an", () => {
    for (const s of SPECIES) {
      const c = nameChoices(s);
      expect(new Set(c).size).toBe(4);
      expect(c).toContain(s.name);
    }
  });
});

describe("Speicher", () => {
  const inNw = {
    ...initialState(NW),
    areas: ["B"],
    questions: answerCard(answerCard(emptyDeck(), "A1", false), "B2", true),
    questionStats: addAnswer({}, "A1", false),
    pairs: answerCard(emptyDeck(), "rot-maul", true),
    pairStats: addAnswer({}, "rot-maul", true),
    exam: createExam(NW, 5),
    results: [gradeExam(NW, createExam(NW, 5), 9)],
  };
  const inHe = {
    ...initialState(HE),
    questions: answerCard(emptyDeck(), "1.12", true),
    results: [gradeExam(HE, createExam(HE, 5), 9)],
  };
  const storage = (entries: Record<string, string>) => ({
    getItem: (key: string) => entries[key] ?? null,
  });

  it("sichert alle Bundesländer und liest sie unverändert zurück", () => {
    const saved = storage({ [storageKey("nw")]: JSON.stringify(inNw) });
    const backup = collectBackup(saved, "he", inHe);
    expect(backup).toEqual({ choice: "he", states: { nw: inNw, he: inHe } });
    expect(importBackup(exportBackup(backup, new Date()))).toEqual(backup);
  });

  it("sichert keine Bundesländer ohne Lernstand", () => {
    expect(collectBackup(storage({}), "he", inHe).states).toEqual({ he: inHe });
  });

  it("weist fremde Dateien ab und lässt Unbekanntes weg", () => {
    expect(importBackup("kaputt")).toBeNull();
    expect(
      importBackup('{"app":"impfpass","version":1,"state":{}}'),
    ).toBeNull();
    expect(
      importBackup(
        '{"app":"fischereipruefung","version":2,"states":{"xx":{}}}',
      ),
    ).toBeNull();
    const text = JSON.stringify({
      app: "fischereipruefung",
      version: 1,
      state: {
        areas: ["Z"],
        questions: {
          step: 3,
          last: "F4",
          cards: { F4: "done", A1: "done", A2: { due: "x" } },
        },
        questionStats: {
          F4: { right: 1, wrong: 0 },
          A1: { right: -1, wrong: 0 },
        },
        exam: {
          startedAt: 1,
          ids: ["F4"],
          orders: [[0, 1, 2]],
          answers: [null],
        },
      },
    });
    expect(importBackup(text)).toEqual({
      choice: "nw",
      states: {
        nw: {
          ...initialState(NW),
          questions: { step: 3, last: null, cards: { A1: "done" } },
        },
      },
    });
  });

  it("startet bei kaputtem Speicher leer", () => {
    const broken = { getItem: () => "{" };
    expect(loadState(broken, HE)).toEqual(initialState(HE));
    expect(loadChoice(storage({}))).toBeUndefined();
  });

  it("erkennt das Bundesland, auch ohne Auswahl aus früheren Versionen", () => {
    expect(loadChoice(storage({ [CHOICE_KEY]: "he" }))?.id).toBe("he");
    expect(loadChoice(storage({ fischereipruefung: "{}" }))?.id).toBe("nw");
    expect(
      loadChoice(storage({ [CHOICE_KEY]: "he", fischereipruefung: "{}" }))?.id,
    ).toBe("he");
  });
});
