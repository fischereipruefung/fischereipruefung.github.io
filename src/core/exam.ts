import type { Catalog, ExamRules } from "@/data/catalog";
import { shuffle, type Random } from "./random";

export interface Exam {
  startedAt: number;
  ids: string[];
  /** Reihenfolge der Antworten je Frage, als Index in `options`. */
  orders: number[][];
  /** Gewählter Index in `options`, `null` ohne Antwort. */
  answers: (number | null)[];
}

export interface ExamResult {
  finishedAt: number;
  right: number;
  /** Richtige Antworten je Sachgebiet. */
  areas: Record<string, number>;
  passed: boolean;
}

export const examSize = ({ areas, exam }: Catalog) =>
  areas.length * exam.perArea;

export function createExam(
  catalog: Catalog,
  now: number,
  random: Random = Math.random,
): Exam {
  const ids = catalog.areas.flatMap((a) =>
    shuffle(
      catalog.questions.filter((q) => q.area === a.id),
      random,
    )
      .slice(0, catalog.exam.perArea)
      .map((q) => q.id),
  );
  return {
    startedAt: now,
    ids,
    orders: ids.map(() => shuffle([0, 1, 2], random)),
    answers: ids.map(() => null),
  };
}

export const endOf = (exam: Exam, rules: ExamRules) =>
  exam.startedAt + rules.minutes * 60_000;

export const remainingMs = (exam: Exam, rules: ExamRules, now: number) =>
  Math.max(0, endOf(exam, rules) - now);

export function gradeExam(
  catalog: Catalog,
  exam: Exam,
  now: number,
): ExamResult {
  const areas: Record<string, number> = Object.fromEntries(
    catalog.areas.map((a) => [a.id, 0]),
  );
  exam.ids.forEach((id, i) => {
    const q = catalog.questionById.get(id);
    if (q && exam.answers[i] === q.correct) areas[q.area]++;
  });
  const right = Object.values(areas).reduce((a, b) => a + b, 0);
  const { passTotal, passPerArea = 0 } = catalog.exam;
  return {
    finishedAt: now,
    right,
    areas,
    passed:
      right >= passTotal && Object.values(areas).every((n) => n >= passPerArea),
  };
}
