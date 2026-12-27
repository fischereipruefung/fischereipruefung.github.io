import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { gradeRod, type RodResult } from "@/core/rods";
import { shuffle } from "@/core/random";
import {
  CHOICES,
  MAX_POINTS,
  ORDER_POINTS,
  PARTS,
  PASS_POINTS,
  ROD_TASKS,
  STEPS,
  type PartId,
  type RodTask,
} from "@/data/rods";
import { Back } from "./parts";
import { scrollTop } from "./useHash";

export function RodView({ id }: { id: string }) {
  const task = ROD_TASKS.find((t) => t.id === id);
  if (!task)
    return (
      <>
        <Back to="praxis">Praktischer Teil</Back>
        <p>Diese Aufgabe gibt es nicht.</p>
      </>
    );
  return <RodBuilder key={id} task={task} />;
}

function RodBuilder({ task }: { task: RodTask }) {
  const [chosen, setChosen] = useState<Partial<Record<PartId, string>>>({});
  const [order, setOrder] = useState<string[]>([]);
  const [steps, setSteps] = useState(() => shuffle(STEPS));
  const [result, setResult] = useState<RodResult | null>(null);
  const missing =
    PARTS.filter((p) => chosen[p.id] === undefined).length +
    (order.length < STEPS.length ? 1 : 0);

  if (result) {
    return (
      <>
        <Back to="praxis">Praktischer Teil</Back>
        <h1 className={result.passed ? "ok" : "bad"}>
          {result.points} von {MAX_POINTS} Punkten
        </h1>
        <p>
          {result.passed ? "Bestanden" : "Nicht bestanden"}, nötig sind{" "}
          {PASS_POINTS} Punkte. Aufgabe {task.id.replace("A", "A ")}:{" "}
          {task.title} für {task.target}.
        </p>
        <ul className="list rods">
          {PARTS.map((p) => (
            <li key={p.id}>
              <div className="row between">
                <b>{p.name}</b>
                <span className={result.parts[p.id] ? "ok" : "bad"}>
                  {result.parts[p.id] ? p.points : 0} von {p.points}
                </span>
              </div>
              {!result.parts[p.id] && (
                <span className="block">Deine Wahl: {chosen[p.id]}</span>
              )}
              <span className="block">
                {result.parts[p.id] ? "" : "Richtig: "}
                {task.accept[p.id].join(" oder ")}
              </span>
            </li>
          ))}
          <li>
            <div className="row between">
              <b>Reihenfolge nach dem Fang</b>
              <span className={result.orderRight ? "ok" : "bad"}>
                {result.orderRight ? ORDER_POINTS : 0} von {ORDER_POINTS}
              </span>
            </div>
            <span className="block">{STEPS.join(", ")}</span>
          </li>
        </ul>
        <button
          type="button"
          className="button primary"
          onClick={() => {
            setChosen({});
            setOrder([]);
            setSteps(shuffle(STEPS));
            setResult(null);
            scrollTop();
          }}
        >
          Noch einmal
        </button>
      </>
    );
  }

  return (
    <>
      <Back to="praxis">Praktischer Teil</Back>
      <h1>
        {task.title} für {task.target}
      </h1>
      <p className="notice">
        Für die Zusammenstellung gibt es keine amtliche Musterlösung. Diese
        folgt zwei Lernhilfen, dein Kurs kann in Einzelheiten abweichen.
      </p>
      {PARTS.map((p) => (
        <label key={p.id} className="field">
          <span className="row between">
            <b>{p.name}</b>
            <span className="muted small">
              {p.points} {p.points === 1 ? "Punkt" : "Punkte"}
            </span>
          </span>
          <select
            value={chosen[p.id] ?? ""}
            onChange={(e) => setChosen({ ...chosen, [p.id]: e.target.value })}
          >
            <option value="" disabled>
              Bitte wählen
            </option>
            {CHOICES[p.id].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      ))}
      <h2>Reihenfolge nach dem Fang</h2>
      <p>Tippe die Schritte in der richtigen Reihenfolge an.</p>
      <div className="chips">
        {steps.map((s) => (
          <button
            key={s}
            type="button"
            disabled={order.includes(s)}
            onClick={() => setOrder([...order, s])}
          >
            {s}
          </button>
        ))}
      </div>
      {order.length > 0 && (
        <p className="order" aria-live="polite">
          {order.map((s, i) => (
            <span key={s}>
              {i > 0 && <ArrowRight aria-hidden size={16} />}
              {s}
            </span>
          ))}
          <button type="button" className="link" onClick={() => setOrder([])}>
            Neu ordnen
          </button>
        </p>
      )}
      <button
        type="button"
        className="button primary"
        disabled={missing > 0}
        onClick={() => {
          setResult(gradeRod(task, chosen, order));
          scrollTop();
        }}
      >
        {missing > 0 ? `Noch ${missing} offen` : "Auswerten"}
      </button>
    </>
  );
}
