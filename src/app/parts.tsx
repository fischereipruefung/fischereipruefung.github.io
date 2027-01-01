import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, Check, X } from "lucide-react";
import { percent, type Tally } from "@/core/stats";
import type { Question } from "@/data/catalog";
import { IMAGES } from "@/data/images";

export function Back({ to, children }: { to: string; children: ReactNode }) {
  return (
    <a className="back" href={`#/${to}`}>
      <ArrowLeft aria-hidden size={20} /> {children}
    </a>
  );
}

/** Feste Seiten neben der App, `vite/legal.ts` erzeugt sie. */
export function LegalLinks() {
  return (
    <>
      <h2>Impressum und Datenschutz</h2>
      <ul className="list links">
        <li>
          <a href="/impressum/">Impressum</a>
        </li>
        <li>
          <a href="/datenschutz/">Datenschutzerklärung</a>
        </li>
      </ul>
    </>
  );
}

/** Bild einer Art. Der Alternativtext verrät die Lösung nicht. */
export function Picture({ id }: { id: string }) {
  const image = IMAGES[id];
  return (
    image && (
      <img
        // Sonst bliebe das vorige Bild stehen, bis das neue geladen ist
        key={id}
        className="fish"
        src={`/arten/${image.file}`}
        alt="Abbildung der gesuchten Art"
        width={960}
        height={600}
        loading="lazy"
      />
    )
  );
}

/** Bild zu einer Prüfungsfrage: eigene Zeichnung oder Bild einer Art. */
export function QuestionPicture({ question: q }: { question: Question }) {
  if (q.drawing)
    return (
      <img
        key={q.drawing}
        className="fish drawing"
        src={`/zeichnungen/${q.drawing}`}
        alt="Zeichnung zur Frage"
        width={960}
        height={600}
        loading="lazy"
      />
    );
  return q.image && <Picture id={q.image} />;
}

/** Fortschritt als Pose auf der Wasserlinie. */
export function Waterline({
  done,
  total,
  label,
}: {
  done: number;
  total: number;
  label: string;
}) {
  const share = total === 0 ? 0 : (done / total) * 100;
  return (
    <div
      className="waterline"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
    >
      <span className="water" style={{ width: `${share}%` }} />
      <span className="float" style={{ left: `${share}%` }} />
    </div>
  );
}

export function RightWrong({ tally }: { tally: Tally }) {
  const p = percent(tally);
  if (p === null) return <p className="muted">Noch keine Antworten</p>;
  return (
    <div className="rightwrong">
      <span className="big">{p} %</span>
      <span>
        <b className="ok">{tally.right} richtig</b>
        <b className="bad">{tally.wrong} falsch</b>
      </span>
    </div>
  );
}

export interface ChoiceCardProps {
  /** Kopfzeile der Karteikarte. */
  topic: string;
  label?: string;
  question: string;
  children?: ReactNode;
  options: string[];
  /** Position der richtigen Antwort in `options`. */
  correct: number;
  picked: number | null;
  onPick: (index: number) => void;
  /** Erscheint nach der Antwort unter den Möglichkeiten. */
  after?: ReactNode;
}

/** Karteikarte mit Antworten zum Antippen und sofortiger Rückmeldung. */
export function ChoiceCard({
  topic,
  label,
  question,
  children,
  options,
  correct,
  picked,
  onPick,
  after,
}: ChoiceCardProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const answered = picked !== null;
  const feedback = useRef<HTMLDivElement>(null);
  // Nach der Antwort rückt die Rückmeldung ins Bild, bei der nächsten Karte
  // springt der Fokus auf die neue Frage
  useEffect(() => {
    if (first.current) first.current = false;
    else if (answered) feedback.current?.scrollIntoView?.({ block: "nearest" });
    else heading.current?.focus();
  }, [answered]);
  return (
    <article className="card">
      <header>
        <span>{topic}</span>
        {label && <span className="nr">{label}</span>}
      </header>
      <h1 ref={heading} tabIndex={-1} lang="de">
        {question}
      </h1>
      {children}
      <div className="options">
        {options.map((o, i) => {
          const mark = !answered
            ? ""
            : i === correct
              ? "is-right"
              : i === picked
                ? "is-wrong"
                : "is-rest";
          return (
            <button
              key={o}
              type="button"
              className={`option ${mark}`}
              disabled={answered}
              onClick={() => onPick(i)}
            >
              <span>{o}</span>
              {mark === "is-right" && <Check aria-label="Richtige Antwort" />}
              {mark === "is-wrong" && <X aria-label="Deine Antwort, falsch" />}
            </button>
          );
        })}
      </div>
      <div role="status" className="feedback" ref={feedback}>
        {answered && (
          <p className={picked === correct ? "verdict ok" : "verdict bad"}>
            {picked === correct ? "Richtig" : "Falsch"}
          </p>
        )}
        {answered && after}
      </div>
    </article>
  );
}
