import { useState } from "react";
import { answerCard, deckProgress, nextCard, restart } from "@/core/deck";
import { shuffle } from "@/core/random";
import { addAnswer, percent } from "@/core/stats";
import type { AppState } from "@/core/store";
import {
  areaIds,
  areaName,
  labelOf,
  questionIds,
  type Catalog,
} from "@/data/catalog";
import { Back, ChoiceCard, QuestionPicture, Waterline } from "./parts";
import type { Store } from "./useStore";

export function LearnStart({ catalog, state, update }: Store) {
  const everything = areaIds(catalog);
  const toggle = (id: string) =>
    update((s) => {
      const areas = s.areas.includes(id)
        ? s.areas.filter((a) => a !== id)
        : everything.filter((a) => a === id || s.areas.includes(a));
      return { ...s, areas };
    });
  const all = state.areas.length === everything.length;
  const progress = deckProgress(
    state.questions,
    questionIds(catalog, state.areas),
  );
  const started = progress.done + progress.retry > 0;
  return (
    <>
      <h1>Lernkarten</h1>
      <p className="muted">
        {catalog.name}, {catalog.questions.length} Fragen
      </p>
      <div className="row between">
        <h2>Sachgebiete</h2>
        <button
          type="button"
          className="link"
          onClick={() =>
            update((s) => ({ ...s, areas: all ? [] : everything }))
          }
        >
          {all ? "Keins auswählen" : "Alle auswählen"}
        </button>
      </div>
      <ul className="areas">
        {catalog.areas.map((a) => {
          const p = deckProgress(state.questions, questionIds(catalog, [a.id]));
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

const draw = (catalog: Catalog, s: AppState): Current | null => {
  const id = nextCard(s.questions, questionIds(catalog, s.areas));
  return id ? { id, order: shuffle([0, 1, 2]), picked: null } : null;
};

export function LearnCards({ catalog, state, update }: Store) {
  const [current, setCurrent] = useState(() => draw(catalog, state));
  const [session, setSession] = useState({ right: 0, wrong: 0 });
  const ids = questionIds(catalog, state.areas);
  const progress = deckProgress(state.questions, ids);
  const q = current && catalog.questionById.get(current.id);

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
            setCurrent(draw(catalog, { ...state, questions }));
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
        topic={areaName(catalog, q.area)}
        label={labelOf(q.id)}
        question={q.text}
        options={current.order.map((i) => q.options[i])}
        correct={current.order.indexOf(q.correct)}
        picked={current.picked}
        onPick={answer}
        after={<>{q.note && <p>{q.note}</p>}</>}
      >
        <QuestionPicture question={q} />
      </ChoiceCard>
      {current.picked !== null && (
        <button
          type="button"
          className="button primary sticky"
          onClick={() => setCurrent(draw(catalog, state))}
        >
          Nächste Frage
        </button>
      )}
    </>
  );
}
