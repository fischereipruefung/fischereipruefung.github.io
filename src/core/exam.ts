import {
  AREAS,
  QUESTION_BY_ID,
  type AreaId,
  type Question,
} from "@/data/catalog";
import { shuffle, type Random } from "./random";

// § 5 und § 6 der Fischerprüfungsordnung, Fassung vom 3.7.2026
export const PER_AREA = 10;
export const EXAM_MINUTES = 60;
export const PASS_TOTAL = 45;
export const PASS_PER_AREA = 6;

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
  areas: Record<AreaId, number>;
  passed: boolean;
}

export function createExam(
  questions: readonly Question[],
  now: number,
  random: Random = Math.random,
): Exam {
  const ids = AREAS.flatMap((a) =>
    shuffle(
      questions.filter((q) => q.area === a.id),
      random,
    )
      .slice(0, PER_AREA)
      .map((q) => q.id),
  );
  return {
    startedAt: now,
    ids,
    orders: ids.map(() => shuffle([0, 1, 2], random)),
    answers: ids.map(() => null),
  };
}

export const remainingMs = (exam: Exam, now: number) =>
  Math.max(0, exam.startedAt + EXAM_MINUTES * 60_000 - now);

export function gradeExam(exam: Exam, now: number): ExamResult {
  const areas = Object.fromEntries(AREAS.map((a) => [a.id, 0])) as Record<
    AreaId,
    number
  >;
  exam.ids.forEach((id, i) => {
    const q = QUESTION_BY_ID.get(id);
    if (q && exam.answers[i] === q.correct) areas[q.area]++;
  });
  const right = Object.values(areas).reduce((a, b) => a + b, 0);
  return {
    finishedAt: now,
    right,
    areas,
    passed:
      right >= PASS_TOTAL &&
      Object.values(areas).every((n) => n >= PASS_PER_AREA),
  };
}
