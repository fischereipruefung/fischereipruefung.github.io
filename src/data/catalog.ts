import raw from "./questions.json";

export const AREAS = [
  { id: "A", name: "Allgemeine Fischkunde" },
  { id: "B", name: "Spezielle Fischkunde" },
  { id: "C", name: "Gewässerkunde und Fischhege" },
  { id: "D", name: "Natur- und Tierschutz" },
  { id: "E", name: "Gerätekunde" },
  { id: "F", name: "Gesetzeskunde" },
] as const;

export type AreaId = (typeof AREAS)[number]["id"];

export interface Question {
  /** Sachgebiet und Nummer wie im amtlichen Katalog, etwa "A12". */
  id: string;
  area: AreaId;
  text: string;
  /** Antworten in der Reihenfolge a, b, c des Katalogs. */
  options: string[];
  /** Index der richtigen Antwort in `options`. */
  correct: number;
  note?: string;
  /** Grund, warum die Lösung beim Abgleich zuerst zu prüfen ist. */
  unsure?: string;
}

export const QUESTIONS = raw as Question[];

export const QUESTION_BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));

/**
 * Erst auf true stellen, wenn alle Lösungen mit dem amtlichen Schlüssel
 * abgeglichen sind. Bis dahin weist die App darauf hin.
 */
export const ANSWERS_VERIFIED = false;

/** "A12" wird zu "A 12". */
export const labelOf = (id: string) => `${id[0]} ${id.slice(1)}`;
