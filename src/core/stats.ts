export interface Tally {
  right: number;
  wrong: number;
}

export type Tallies = Record<string, Tally>;

export function addAnswer(t: Tallies, id: string, correct: boolean): Tallies {
  const old = t[id] ?? { right: 0, wrong: 0 };
  return {
    ...t,
    [id]: correct
      ? { ...old, right: old.right + 1 }
      : { ...old, wrong: old.wrong + 1 },
  };
}

export function sumTallies(t: Tallies, ids: readonly string[]): Tally {
  const sum = { right: 0, wrong: 0 };
  for (const id of ids) {
    sum.right += t[id]?.right ?? 0;
    sum.wrong += t[id]?.wrong ?? 0;
  }
  return sum;
}

/** Anteil richtiger Antworten in ganzen Prozent, `null` ohne Antworten. */
export function percent({ right, wrong }: Tally): number | null {
  const all = right + wrong;
  return all === 0 ? null : Math.round((right / all) * 100);
}

/** Karten mit den meisten Fehlern, bei Gleichstand die mit der kleineren Quote. */
export function hardest(t: Tallies, ids: readonly string[], limit: number) {
  return ids
    .filter((id) => (t[id]?.wrong ?? 0) > 0)
    .sort(
      (a, b) =>
        t[b].wrong - t[a].wrong || (percent(t[a]) ?? 0) - (percent(t[b]) ?? 0),
    )
    .slice(0, limit);
}
