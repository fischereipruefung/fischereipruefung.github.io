import { AREAS, QUESTION_BY_ID, type AreaId } from "@/data/catalog";
import { PAIR_BY_ID } from "@/data/pairs";
import { SPECIES_BY_ID } from "@/data/species";
import { emptyDeck, type Deck } from "./deck";
import type { Exam, ExamResult } from "./exam";
import type { Tallies } from "./stats";

export const STORAGE_KEY = "fischereipruefung";
const APP = "fischereipruefung";
const VERSION = 1;

export interface AppState {
  /** Gewählte Sachgebiete der Lernkarten. */
  areas: AreaId[];
  questions: Deck;
  species: Deck;
  /** Fragen zu leicht verwechselbaren Arten. */
  pairs: Deck;
  questionStats: Tallies;
  speciesStats: Tallies;
  pairStats: Tallies;
  /** Laufende Prüfungssimulation. */
  exam: Exam | null;
  /** Zuletzt abgegebene Prüfung, zum Durchsehen. */
  lastExam: Exam | null;
  results: ExamResult[];
}

export const initialState = (): AppState => ({
  areas: AREAS.map((a) => a.id),
  questions: emptyDeck(),
  species: emptyDeck(),
  pairs: emptyDeck(),
  questionStats: {},
  speciesStats: {},
  pairStats: {},
  exam: null,
  lastExam: null,
  results: [],
});

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 0;

function readDeck(v: unknown, known: (id: string) => boolean): Deck {
  const deck = emptyDeck();
  if (!isObj(v)) return deck;
  if (isCount(v.step)) deck.step = v.step;
  if (typeof v.last === "string" && known(v.last)) deck.last = v.last;
  if (isObj(v.cards)) {
    for (const [id, s] of Object.entries(v.cards)) {
      if (!known(id)) continue;
      if (s === "done") deck.cards[id] = s;
      else if (isObj(s) && isCount(s.due) && isCount(s.streak))
        deck.cards[id] = { due: s.due, streak: s.streak };
    }
  }
  return deck;
}

function readTallies(v: unknown, known: (id: string) => boolean): Tallies {
  const out: Tallies = {};
  if (!isObj(v)) return out;
  for (const [id, t] of Object.entries(v)) {
    if (known(id) && isObj(t) && isCount(t.right) && isCount(t.wrong))
      out[id] = { right: t.right, wrong: t.wrong };
  }
  return out;
}

function readExam(v: unknown): Exam | null {
  if (!isObj(v) || !isCount(v.startedAt)) return null;
  const { ids, orders, answers } = v;
  if (!Array.isArray(ids) || !Array.isArray(orders) || !Array.isArray(answers))
    return null;
  const n = ids.length;
  const ok =
    n > 0 &&
    orders.length === n &&
    answers.length === n &&
    ids.every((id) => typeof id === "string" && QUESTION_BY_ID.has(id)) &&
    orders.every((o) => Array.isArray(o) && [...o].sort().join() === "0,1,2") &&
    answers.every((a) => a === null || a === 0 || a === 1 || a === 2);
  return ok ? { startedAt: v.startedAt, ids, orders, answers } : null;
}

function readResults(v: unknown): ExamResult[] {
  if (!Array.isArray(v)) return [];
  return v.filter(
    (r): r is ExamResult =>
      isObj(r) &&
      isCount(r.finishedAt) &&
      isCount(r.right) &&
      typeof r.passed === "boolean" &&
      isObj(r.areas) &&
      AREAS.every((a) => isCount((r.areas as Obj)[a.id])),
  );
}

/** Übernimmt nur, was die App kennt. Unlesbares fällt weg statt zu stören. */
export function readState(v: unknown): AppState {
  const s = initialState();
  if (!isObj(v)) return s;
  const q = (id: string) => QUESTION_BY_ID.has(id);
  const f = (id: string) => SPECIES_BY_ID.has(id);
  if (Array.isArray(v.areas)) {
    const wanted = v.areas;
    const areas = AREAS.map((a) => a.id).filter((id) => wanted.includes(id));
    if (areas.length > 0) s.areas = areas;
  }
  s.questions = readDeck(v.questions, q);
  s.species = readDeck(v.species, f);
  s.pairs = readDeck(v.pairs, (id) => PAIR_BY_ID.has(id));
  s.questionStats = readTallies(v.questionStats, q);
  s.speciesStats = readTallies(v.speciesStats, f);
  s.pairStats = readTallies(v.pairStats, (id) => PAIR_BY_ID.has(id));
  s.exam = readExam(v.exam);
  s.lastExam = readExam(v.lastExam);
  s.results = readResults(v.results);
  return s;
}

export function loadState(storage: Pick<Storage, "getItem">): AppState {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    return raw ? readState(JSON.parse(raw)) : initialState();
  } catch {
    return initialState();
  }
}

export const exportState = (state: AppState, now: Date) =>
  JSON.stringify(
    { app: APP, version: VERSION, savedAt: now.toISOString(), state },
    null,
    1,
  );

/** `null`, wenn die Datei keine lesbare Sicherung dieser App ist. */
export function importState(text: string): AppState | null {
  try {
    const v: unknown = JSON.parse(text);
    return isObj(v) && v.app === APP && v.version === VERSION && isObj(v.state)
      ? readState(v.state)
      : null;
  } catch {
    return null;
  }
}
