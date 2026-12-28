import {
  areaIds,
  CATALOGS,
  findCatalog,
  getCatalog,
  type Catalog,
  type CatalogId,
} from "@/data/catalog";
import { PAIR_BY_ID } from "@/data/pairs";
import { SPECIES_BY_ID } from "@/data/species";
import { emptyDeck, type Deck } from "./deck";
import type { Exam, ExamResult } from "./exam";
import type { Tallies } from "./stats";

const APP = "fischereipruefung";
const VERSION = 2;

/** Merkt sich das gewählte Bundesland. */
export const CHOICE_KEY = `${APP}-land`;

/**
 * Jedes Bundesland hat seinen eigenen Eintrag im localStorage. Der Schlüssel
 * ohne Zusatz gehört NRW, weil es die App zuerst nur dafür gab.
 */
export const storageKey = (id: CatalogId) =>
  id === "nw" ? APP : `${APP}-${id}`;

/** Lernstand in einem Bundesland. */
export interface AppState {
  /** Gewählte Sachgebiete der Lernkarten. */
  areas: string[];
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

export const initialState = (catalog: Catalog): AppState => ({
  areas: areaIds(catalog),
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

function readExam(v: unknown, known: (id: string) => boolean): Exam | null {
  if (!isObj(v) || !isCount(v.startedAt)) return null;
  const { ids, orders, answers } = v;
  if (!Array.isArray(ids) || !Array.isArray(orders) || !Array.isArray(answers))
    return null;
  const n = ids.length;
  const ok =
    n > 0 &&
    orders.length === n &&
    answers.length === n &&
    ids.every((id) => typeof id === "string" && known(id)) &&
    orders.every((o) => Array.isArray(o) && [...o].sort().join() === "0,1,2") &&
    answers.every((a) => a === null || a === 0 || a === 1 || a === 2);
  return ok ? { startedAt: v.startedAt, ids, orders, answers } : null;
}

function readResults(v: unknown, areas: string[]): ExamResult[] {
  if (!Array.isArray(v)) return [];
  return v.filter(
    (r): r is ExamResult =>
      isObj(r) &&
      isCount(r.finishedAt) &&
      isCount(r.right) &&
      typeof r.passed === "boolean" &&
      isObj(r.areas) &&
      areas.every((id) => isCount((r.areas as Obj)[id])),
  );
}

/** Übernimmt nur, was die App kennt. Unlesbares fällt weg statt zu stören. */
export function readState(catalog: Catalog, v: unknown): AppState {
  const s = initialState(catalog);
  if (!isObj(v)) return s;
  const q = (id: string) => catalog.questionById.has(id);
  const f = (id: string) => SPECIES_BY_ID.has(id);
  if (Array.isArray(v.areas)) {
    const wanted = v.areas;
    const areas = areaIds(catalog).filter((id) => wanted.includes(id));
    if (areas.length > 0) s.areas = areas;
  }
  s.questions = readDeck(v.questions, q);
  s.species = readDeck(v.species, f);
  s.pairs = readDeck(v.pairs, (id) => PAIR_BY_ID.has(id));
  s.questionStats = readTallies(v.questionStats, q);
  s.speciesStats = readTallies(v.speciesStats, f);
  s.pairStats = readTallies(v.pairStats, (id) => PAIR_BY_ID.has(id));
  s.exam = readExam(v.exam, q);
  s.lastExam = readExam(v.lastExam, q);
  s.results = readResults(v.results, areaIds(catalog));
  return s;
}

type Reader = Pick<Storage, "getItem">;

export function loadState(storage: Reader, catalog: Catalog): AppState {
  try {
    const raw = storage.getItem(storageKey(catalog.id));
    return raw ? readState(catalog, JSON.parse(raw)) : initialState(catalog);
  } catch {
    return initialState(catalog);
  }
}

/**
 * Zuletzt gewähltes Bundesland, `undefined` beim ersten Start. Wer schon einen
 * Lernstand aus der Zeit vor der Auswahl hat, lernt für NRW.
 */
export function loadChoice(storage: Reader): Catalog | undefined {
  try {
    return (
      findCatalog(storage.getItem(CHOICE_KEY)) ??
      (storage.getItem(storageKey("nw")) ? getCatalog("nw") : undefined)
    );
  } catch {
    return undefined;
  }
}

/** Inhalt einer Sicherungsdatei: Lernstände und das gewählte Bundesland. */
export interface Backup {
  choice: CatalogId;
  states: Partial<Record<CatalogId, AppState>>;
}

/** Lernstände aller Bundesländer, in denen es schon einen gibt. */
export function collectBackup(
  storage: Reader,
  choice: CatalogId,
  state: AppState,
): Backup {
  const states: Backup["states"] = {};
  for (const c of CATALOGS) {
    if (c.id === choice) states[c.id] = state;
    else if (storage.getItem(storageKey(c.id)))
      states[c.id] = loadState(storage, c);
  }
  return { choice, states };
}

export const exportBackup = (backup: Backup, now: Date) =>
  JSON.stringify(
    { app: APP, version: VERSION, savedAt: now.toISOString(), ...backup },
    null,
    1,
  );

/** `null`, wenn die Datei keine lesbare Sicherung dieser App ist. */
export function importBackup(text: string): Backup | null {
  try {
    const v: unknown = JSON.parse(text);
    if (!isObj(v) || v.app !== APP) return null;
    // Version 1 kannte nur NRW
    if (v.version === 1 && isObj(v.state))
      return {
        choice: "nw",
        states: { nw: readState(getCatalog("nw"), v.state) },
      };
    if (v.version !== VERSION || !isObj(v.states)) return null;
    const saved = v.states;
    const found = CATALOGS.filter((c) => isObj(saved[c.id]));
    if (found.length === 0) return null;
    return {
      choice: (found.find((c) => c.id === v.choice) ?? found[0]).id,
      states: Object.fromEntries(
        found.map((c) => [c.id, readState(c, saved[c.id])]),
      ),
    };
  } catch {
    return null;
  }
}
