import { useState } from "react";
import { answerCard, deckProgress, nextCard, restart } from "@/core/deck";
import { shuffle } from "@/core/random";
import { addAnswer } from "@/core/stats";
import type { AppState } from "@/core/store";
import {
  PAIR_BY_ID,
  PAIR_GROUPS,
  PAIR_QUESTIONS,
  type PairQuestion,
} from "@/data/pairs";
import { SPECIES_BY_ID } from "@/data/species";
import { Back, ChoiceCard, Waterline } from "./parts";
import type { Store } from "./useStore";

const IDS = PAIR_QUESTIONS.map((q) => q.id);

interface Current {
  q: PairQuestion;
  order: number[];
  picked: number | null;
}

const draw = (s: AppState): Current | null => {
  const id = nextCard(s.pairs, IDS);
  if (!id) return null;
  const q = PAIR_BY_ID.get(id)!;
  return { q, order: shuffle(q.options.map((_, i) => i)), picked: null };
};

/** Die Arten einer Gruppe nebeneinander, erst nach der Antwort zu sehen. */
function Compare({ species }: { species: string[] }) {
  return (
    <div className="compare">
      {species.map((id) => {
        const s = SPECIES_BY_ID.get(id)!;
        return (
          <figure key={id}>
            {s.image && <img src={`/arten/${s.image.file}`} alt="" />}
            <figcaption>{s.name}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}

export function PairCards({ state, update }: Store) {
  const [current, setCurrent] = useState(() => draw(state));
  const p = deckProgress(state.pairs, IDS);
  if (!current)
    return (
      <>
        <Back to="praxis">Praktischer Teil</Back>
        <h1>Alle Verwechslungsfragen geschafft</h1>
        <p>Im neuen Durchgang kommen alle {IDS.length} Fragen wieder.</p>
        <button
          type="button"
          className="button primary"
          onClick={() => {
            const pairs = restart(state.pairs, IDS);
            update((s) => ({ ...s, pairs: restart(s.pairs, IDS) }));
            setCurrent(draw({ ...state, pairs }));
          }}
        >
          Neuen Durchgang starten
        </button>
      </>
    );
  const { q, order, picked } = current;
  const group = PAIR_GROUPS.find((g) => g.id === q.group)!;
  return (
    <>
      <Back to="praxis">Praktischer Teil</Back>
      <Waterline done={p.done} total={p.total} label="Fragen geschafft" />
      <p className="muted small">
        {p.done} von {p.total} geschafft
        {p.retry > 0 && `, ${p.retry} zur Wiederholung`}
      </p>
      <ChoiceCard
        topic={group.name}
        question={q.text}
        options={order.map((i) => q.options[i])}
        correct={order.indexOf(q.correct)}
        picked={picked}
        onPick={(i) => {
          const right = order[i] === q.correct;
          setCurrent({ ...current, picked: i });
          update((s) => ({
            ...s,
            pairs: answerCard(s.pairs, q.id, right),
            pairStats: addAnswer(s.pairStats, q.id, right),
          }));
        }}
        after={
          <>
            {order[picked ?? 0] !== q.correct && (
              <p>
                <b>Richtig ist: {q.options[q.correct]}</b>
              </p>
            )}
            <p>{q.note}</p>
            <Compare species={group.species} />
          </>
        }
      />
      {picked !== null && (
        <button
          type="button"
          className="button primary sticky"
          onClick={() => setCurrent(draw(state))}
        >
          Nächste Frage
        </button>
      )}
    </>
  );
}
