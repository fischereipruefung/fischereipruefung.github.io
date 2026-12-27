import { useState } from "react";
import { answerCard, deckProgress, nextCard, restart } from "@/core/deck";
import { shuffle } from "@/core/random";
import { addAnswer, percent } from "@/core/stats";
import type { AppState } from "@/core/store";
import {
  AREAS,
  labelOf,
  QUESTIONS,
  QUESTION_BY_ID,
  type AreaId,
} from "@/data/catalog";
import { Back, ChoiceCard, UnverifiedNote, Waterline } from "./parts";
import type { Store } from "./useStore";

const idsOf = (areas: readonly AreaId[]) =>
  QUESTIONS.filter((q) => areas.includes(q.area)).map((q) => q.id);

export function LearnStart({ state, update }: Store) {
  const toggle = (id: AreaId) =>
    update((s) => {
      const areas = s.areas.includes(id)
        ? s.areas.filter((a) => a !== id)
        : AREAS.map((a) => a.id).filter((a) => a === id || s.areas.includes(a));
      return { ...s, areas };
    });
  const all = state.areas.length === AREAS.length;
  const progress = deckProgress(state.questions, idsOf(state.areas));
  const started = progress.done + progress.retry > 0;
  return (
    <>
      <h1>Lernkarten</h1>
      <UnverifiedNote />
      <div className="row between">
        <h2>Sachgebiete</h2>
        <button
          type="button"
          className="link"
          onClick={() =>
            update((s) => ({ ...s, areas: all ? [] : AREAS.map((a) => a.id) }))
          }
        >
          {all ? "Keins auswählen" : "Alle auswählen"}
        </button>
      </div>
      <ul className="areas">
        {AREAS.map((a) => {
          const p = deckProgress(state.questions, idsOf([a.id]));
          return (
            <li key={a.id}>
              <label className="area">
                <input
                  type="checkbox"
                  checked={state.areas.includes(a.id)}
                  onChange={() => toggle(a.id)}
                />
                <span className="grow">
                  <span className="name">{a.name}</span>
                  <Waterline
                    done={p.done}
                    total={p.total}
                    label={`${a.name}: geschafft`}
                  />
                </span>
                <span className="count">
                  {p.done}/{p.total}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      {state.areas.length === 0 ? (
        <p className="muted">Wähle mindestens ein Sachgebiet.</p>
      ) : (
        <a className="button primary sticky" href="#/lernen/karten">
          {started ? "Weiterlernen" : "Lernen starten"}
        </a>
      )}
    </>
  );
}

interface Current {
  id: string;
  order: number[];
  picked: number | null;
}

const draw = (s: AppState): Current | null => {
  const id = nextCard(s.questions, idsOf(s.areas));
  return id ? { id, order: shuffle([0, 1, 2]), picked: null } : null;
};

export function LearnCards({ state, update }: Store) {
  const [current, setCurrent] = useState(() => draw(state));
  const [session, setSession] = useState({ right: 0, wrong: 0 });
  const ids = idsOf(state.areas);
  const progress = deckProgress(state.questions, ids);
  const q = current && QUESTION_BY_ID.get(current.id);

  if (!current || !q) {
    if (ids.length === 0)
      return (
        <>
          <Back to="lernen">Sachgebiete</Back>
          <p>Es ist kein Sachgebiet ausgewählt.</p>
        </>
      );
    return (
      <>
        <Back to="lernen">Sachgebiete</Back>
        <h1>Durchgang geschafft</h1>
        <p>
          Du hast alle {ids.length} Fragen deiner Auswahl richtig beantwortet.
          Im neuen Durchgang kommen alle wieder, neu gemischt.
        </p>
        <button
          type="button"
          className="button primary"
          onClick={() => {
            const questions = restart(state.questions, ids);
            update((s) => ({ ...s, questions: restart(s.questions, ids) }));
            setCurrent(draw({ ...state, questions }));
          }}
        >
          Neuen Durchgang starten
        </button>
      </>
    );
  }

  const answer = (i: number) => {
    const right = current.order[i] === q.correct;
    setCurrent({ ...current, picked: i });
    setSession((t) =>
      right ? { ...t, right: t.right + 1 } : { ...t, wrong: t.wrong + 1 },
    );
    update((s) => ({
      ...s,
      questions: answerCard(s.questions, q.id, right),
      questionStats: addAnswer(s.questionStats, q.id, right),
    }));
  };
  const p = percent(session);

  return (
    <>
      <div className="row between">
        <Back to="lernen">Sachgebiete</Back>
        <span className="muted">{p === null ? "" : `${p} % richtig`}</span>
      </div>
      <Waterline
        done={progress.done}
        total={progress.total}
        label="Fragen in diesem Durchgang geschafft"
      />
      <p className="muted small">
        {progress.done} von {progress.total} geschafft
        {progress.retry > 0 && `, ${progress.retry} zur Wiederholung`}
      </p>
      <ChoiceCard
        topic={AREAS.find((a) => a.id === q.area)!.name}
        label={labelOf(q.id)}
        question={q.text}
        options={current.order.map((i) => q.options[i])}
        correct={current.order.indexOf(q.correct)}
        picked={current.picked}
        onPick={answer}
        after={
          <>
            {q.note && <p>{q.note}</p>}
            {q.unsure && (
              <p className="notice">
                Diese Lösung ist unsicher. Bitte im Lösungsschlüssel nachsehen.
              </p>
            )}
          </>
        }
      />
      {current.picked !== null && (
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
