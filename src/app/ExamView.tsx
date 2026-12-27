import { useCallback, useEffect, useRef, useState } from "react";
import {
  createExam,
  EXAM_MINUTES,
  gradeExam,
  PASS_PER_AREA,
  PASS_TOTAL,
  PER_AREA,
  remainingMs,
  type Exam,
  type ExamResult,
} from "@/core/exam";
import { AREAS, labelOf, QUESTIONS, QUESTION_BY_ID } from "@/data/catalog";
import { Back, UnverifiedNote } from "./parts";
import type { Store } from "./useStore";

const clock = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
const dateText = (t: number) =>
  new Date(t).toLocaleString("de-DE", {
    dateStyle: "medium",
    timeStyle: "short",
  });

export function ExamStart({ state, update }: Store) {
  return (
    <>
      <h1>Prüfungssimulation</h1>
      <p>
        {AREAS.length * PER_AREA} Fragen in {EXAM_MINUTES} Minuten, {PER_AREA}{" "}
        aus jedem Sachgebiet. Bestanden ist sie ab {PASS_TOTAL} richtigen
        Antworten, davon mindestens {PASS_PER_AREA} je Sachgebiet. Das Ergebnis
        siehst du erst nach der Abgabe.
      </p>
      <UnverifiedNote />
      <a
        className="button primary"
        href="#/pruefung/laeuft"
        onClick={() =>
          update((s) =>
            s.exam ? s : { ...s, exam: createExam(QUESTIONS, Date.now()) },
          )
        }
      >
        {state.exam ? "Prüfung fortsetzen" : "Prüfung starten"}
      </a>
      {state.results.length > 0 && (
        <>
          <h2>Bisherige Ergebnisse</h2>
          <ul className="list">
            {[...state.results].reverse().map((r) => (
              <li key={r.finishedAt} className="row between">
                <span>{dateText(r.finishedAt)}</span>
                <span className={r.passed ? "ok" : "bad"}>
                  {r.right} von 60, {r.passed ? "bestanden" : "nicht bestanden"}
                </span>
              </li>
            ))}
          </ul>
          {state.lastExam && (
            <a className="button" href="#/pruefung/ergebnis">
              Letzte Prüfung ansehen
            </a>
          )}
        </>
      )}
    </>
  );
}

export function ExamRun({ state, update }: Store) {
  const exam = state.exam;
  const [at, setAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const dialog = useRef<HTMLDialogElement>(null);

  const finish = useCallback(() => {
    update((s) =>
      s.exam
        ? {
            ...s,
            exam: null,
            lastExam: s.exam,
            results: [
              ...s.results,
              gradeExam(
                s.exam,
                Math.min(Date.now(), s.exam.startedAt + EXAM_MINUTES * 60_000),
              ),
            ],
          }
        : s,
    );
    window.location.hash = "#/pruefung/ergebnis";
  }, [update]);

  const left = exam ? remainingMs(exam, now) : 0;
  useEffect(() => {
    if (!exam) return;
    const t = window.setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (remainingMs(exam, time) === 0) finish();
    }, 1000);
    return () => window.clearInterval(t);
  }, [exam, finish]);

  if (!exam)
    return (
      <>
        <Back to="pruefung">Prüfung</Back>
        <p>Es läuft gerade keine Prüfung.</p>
      </>
    );

  const q = QUESTION_BY_ID.get(exam.ids[at])!;
  const open = exam.answers.filter((a) => a === null).length;
  const choose = (option: number) =>
    update((s) =>
      s.exam
        ? {
            ...s,
            exam: {
              ...s.exam,
              answers: s.exam.answers.map((a, i) => (i === at ? option : a)),
            },
          }
        : s,
    );

  return (
    <>
      <div className="row between">
        <Back to="pruefung">Pause</Back>
        <span className="timer" role="timer" aria-label="Verbleibende Zeit">
          {clock(left)}
        </span>
      </div>
      <article className="card">
        <header>
          <span>{AREAS.find((a) => a.id === q.area)!.name}</span>
          <span className="nr">
            {at + 1} von {exam.ids.length}
          </span>
        </header>
        <fieldset className="options">
          <legend>{q.text}</legend>
          {exam.orders[at].map((o) => (
            <label key={o} className="option">
              <input
                type="radio"
                name={q.id}
                checked={exam.answers[at] === o}
                onChange={() => choose(o)}
              />
              <span>{q.options[o]}</span>
            </label>
          ))}
        </fieldset>
      </article>
      <div className="row pair">
        <button
          type="button"
          className="button"
          disabled={at === 0}
          onClick={() => setAt(at - 1)}
        >
          Zurück
        </button>
        <button
          type="button"
          className="button primary"
          disabled={at === exam.ids.length - 1}
          onClick={() => setAt(at + 1)}
        >
          Weiter
        </button>
      </div>
      <nav className="grid60" aria-label="Fragen">
        {exam.ids.map((id, i) => (
          <button
            key={id}
            type="button"
            className={exam.answers[i] === null ? "" : "filled"}
            aria-current={i === at ? "step" : undefined}
            aria-label={`Frage ${i + 1}, ${exam.answers[i] === null ? "offen" : "beantwortet"}`}
            onClick={() => setAt(i)}
          >
            {i + 1}
          </button>
        ))}
      </nav>
      <button
        type="button"
        className="button"
        onClick={() => dialog.current?.showModal()}
      >
        Prüfung abgeben
      </button>
      <p className="muted small">Die Zeit läuft auch in einer Pause weiter.</p>
      <dialog ref={dialog} aria-labelledby="abgabe">
        <h2 id="abgabe">Prüfung abgeben?</h2>
        <p>
          {open === 0
            ? "Du hast alle Fragen beantwortet."
            : `${open} ${open === 1 ? "Frage ist" : "Fragen sind"} noch offen und ${open === 1 ? "zählt" : "zählen"} als falsch.`}
        </p>
        <div className="row pair">
          <button
            type="button"
            className="button"
            onClick={() => dialog.current?.close()}
          >
            Weiterarbeiten
          </button>
          <button type="button" className="button primary" onClick={finish}>
            Abgeben
          </button>
        </div>
      </dialog>
    </>
  );
}

function Wrong({ exam }: { exam: Exam }) {
  const wrong = exam.ids.flatMap((id, i) => {
    const q = QUESTION_BY_ID.get(id)!;
    return exam.answers[i] === q.correct ? [] : [{ q, given: exam.answers[i] }];
  });
  if (wrong.length === 0) return <p>Alle Fragen waren richtig.</p>;
  return (
    <ul className="review">
      {wrong.map(({ q, given }) => (
        <li key={q.id} className="card">
          <header>
            <span>{AREAS.find((a) => a.id === q.area)!.name}</span>
            <span className="nr">{labelOf(q.id)}</span>
          </header>
          <h3>{q.text}</h3>
          <p>
            <b className="bad">Deine Antwort:</b>{" "}
            {given === null ? "keine" : q.options[given]}
          </p>
          <p>
            <b className="ok">Richtig:</b> {q.options[q.correct]}
          </p>
          {q.note && <p className="muted">{q.note}</p>}
        </li>
      ))}
    </ul>
  );
}

export function ExamResultView({ state }: Store) {
  const result: ExamResult | undefined = state.results.at(-1);
  if (!result || !state.lastExam)
    return (
      <>
        <Back to="pruefung">Prüfung</Back>
        <p>Es gibt noch kein Ergebnis.</p>
      </>
    );
  return (
    <>
      <Back to="pruefung">Prüfung</Back>
      <h1 className={result.passed ? "ok" : "bad"}>
        {result.passed ? "Bestanden" : "Nicht bestanden"}
      </h1>
      <p className="rightwrong">
        <span className="big">{Math.round((result.right / 60) * 100)} %</span>
        <span>
          {result.right} von 60 richtig, nötig sind {PASS_TOTAL}
        </span>
      </p>
      <UnverifiedNote />
      <table>
        <thead>
          <tr>
            <th scope="col">Sachgebiet</th>
            <th scope="col">Richtig</th>
          </tr>
        </thead>
        <tbody>
          {AREAS.map((a) => (
            <tr key={a.id}>
              <th scope="row">{a.name}</th>
              <td
                className={result.areas[a.id] >= PASS_PER_AREA ? "ok" : "bad"}
              >
                {result.areas[a.id]} von {PER_AREA}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Falsch beantwortet</h2>
      <Wrong exam={state.lastExam} />
    </>
  );
}
