import { pick, type Random } from "./random";

/** So viele andere Karten liegen zwischen Fehler und Wiederholung. */
export const RETRY_GAP = 10;
/** So oft in Folge muss eine falsch beantwortete Karte danach stimmen. */
export const RETRY_STREAK = 2;

/** "done": im laufenden Durchgang erledigt. Sonst wartet die Karte auf Wiederholung. */
export type CardState = "done" | { due: number; streak: number };

/** Ein Kartenstapel. Karten ohne Eintrag in `cards` sind im Durchgang noch neu. */
export interface Deck {
  /** Zahl der bisher gegebenen Antworten. */
  step: number;
  last: string | null;
  cards: Record<string, CardState>;
}

export const emptyDeck = (): Deck => ({ step: 0, last: null, cards: {} });

/**
 * Nächste Karte aus `ids`: zuerst fällige Wiederholungen, dann zufällig eine
 * neue, zuletzt die übrigen Wiederholungen vor ihrer Zeit. `null`, wenn der
 * Durchgang für diese Auswahl geschafft ist.
 */
export function nextCard(
  deck: Deck,
  ids: readonly string[],
  random: Random = Math.random,
): string | null {
  const retries = ids
    .flatMap((id) => {
      const s = deck.cards[id];
      return s && s !== "done" ? [{ id, due: s.due }] : [];
    })
    .sort((a, b) => a.due - b.due);

  const due = retries.find((r) => r.due <= deck.step && r.id !== deck.last);
  if (due) return due.id;

  const fresh = ids.filter((id) => !deck.cards[id]);
  if (fresh.length > 0) return pick(fresh, random);

  const other = retries.find((r) => r.id !== deck.last);
  return other?.id ?? retries[0]?.id ?? null;
}

export function answerCard(deck: Deck, id: string, correct: boolean): Deck {
  const before = deck.cards[id];
  const step = deck.step + 1;
  let after: CardState;
  if (!correct) {
    after = { due: step + RETRY_GAP, streak: 0 };
  } else if (before && before !== "done") {
    const streak = before.streak + 1;
    after = streak >= RETRY_STREAK ? "done" : { due: step + RETRY_GAP, streak };
  } else {
    after = "done";
  }
  return { step, last: id, cards: { ...deck.cards, [id]: after } };
}

/** Neuer Durchgang nur für diese Auswahl, andere Karten behalten ihren Stand. */
export function restart(deck: Deck, ids: readonly string[]): Deck {
  const drop = new Set(ids);
  return {
    ...deck,
    cards: Object.fromEntries(
      Object.entries(deck.cards).filter(([id]) => !drop.has(id)),
    ),
  };
}

export function deckProgress(deck: Deck, ids: readonly string[]) {
  let done = 0;
  let retry = 0;
  for (const id of ids) {
    const s = deck.cards[id];
    if (s === "done") done++;
    else if (s) retry++;
  }
  return { total: ids.length, done, retry, fresh: ids.length - done - retry };
}
