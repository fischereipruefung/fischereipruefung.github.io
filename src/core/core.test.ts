import { QUESTIONS, QUESTION_BY_ID } from "@/data/catalog";
import { PARTS, ROD_TASKS, STEPS } from "@/data/rods";
import { SPECIES } from "@/data/species";
import { answerCard, deckProgress, emptyDeck, nextCard, restart } from "./deck";
import { createExam, EXAM_MINUTES, gradeExam, remainingMs } from "./exam";
import { gradeRod } from "./rods";
import { nameChoices } from "./species";
import { addAnswer, hardest, percent, sumTallies } from "./stats";
import { exportState, importState, initialState, loadState } from "./store";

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
  const exam = () => createExam(QUESTIONS, 1000);
  const answered = (wrong: (i: number) => boolean) => {
    const e = exam();
    e.answers = e.ids.map((id, i) => {
      const { correct } = QUESTION_BY_ID.get(id)!;
      return wrong(i) ? (correct + 1) % 3 : correct;
    });
    return gradeExam(e, 2000);
  };

  it("zieht zehn verschiedene Fragen je Sachgebiet", () => {
    const e = exam();
    expect(new Set(e.ids).size).toBe(60);
    for (const a of "ABCDEF")
      expect(e.ids.filter((id) => id.startsWith(a))).toHaveLength(10);
  });

  it("verlangt 45 richtige und sechs je Sachgebiet", () => {
    // Drei Fehler in fünf Gebieten: 45 richtig
    expect(answered((i) => i < 50 && i % 10 < 3)).toMatchObject({
      right: 45,
      passed: true,
    });
    expect(answered((i) => i === 59 || (i < 50 && i % 10 < 3))).toMatchObject({
      right: 44,
      passed: false,
    });
    // Nur fünf richtige in einem Gebiet, sonst alles richtig
    expect(answered((i) => i < 5)).toMatchObject({ right: 55, passed: false });
    expect(answered((i) => i < 4)).toMatchObject({ right: 56, passed: true });
  });

  it("wertet offene Fragen als falsch und läuft nach 60 Minuten ab", () => {
    const e = exam();
    expect(gradeExam(e, 0).right).toBe(0);
    expect(remainingMs(e, 1000)).toBe(EXAM_MINUTES * 60_000);
    expect(remainingMs(e, 1e9)).toBe(0);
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
  it("liest eine eigene Sicherung unverändert zurück", () => {
    const state = {
      ...initialState(),
      areas: ["B" as const],
      questions: answerCard(answerCard(emptyDeck(), "A1", false), "B2", true),
      questionStats: addAnswer({}, "A1", false),
      pairs: answerCard(emptyDeck(), "rot-maul", true),
      pairStats: addAnswer({}, "rot-maul", true),
      exam: createExam(QUESTIONS, 5),
      results: [gradeExam(createExam(QUESTIONS, 5), 9)],
    };
    expect(importState(exportState(state, new Date()))).toEqual(state);
  });

  it("weist fremde Dateien ab und lässt Unbekanntes weg", () => {
    expect(importState("kaputt")).toBeNull();
    expect(importState('{"app":"impfpass","version":1,"state":{}}')).toBeNull();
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
    expect(importState(text)).toEqual({
      ...initialState(),
      questions: { step: 3, last: null, cards: { A1: "done" } },
    });
  });

  it("startet bei kaputtem Speicher leer", () => {
    expect(loadState({ getItem: () => "{" })).toEqual(initialState());
  });
});
