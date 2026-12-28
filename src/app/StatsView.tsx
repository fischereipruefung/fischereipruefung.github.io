import { hardest, percent, sumTallies } from "@/core/stats";
import { AREAS, labelOf, QUESTIONS, QUESTION_BY_ID } from "@/data/catalog";
import { PAIR_QUESTIONS } from "@/data/pairs";
import { SPECIES } from "@/data/species";
import { RightWrong } from "./parts";
import type { Store } from "./useStore";

const ALL = QUESTIONS.map((q) => q.id);

export function StatsView({ state }: Store) {
  const stats = state.questionStats;
  const hard = hardest(stats, ALL, 5);
  const passed = state.results.filter((r) => r.passed).length;
  return (
    <>
      <h1>Auswertung</h1>
      <h2>Fragen</h2>
      <RightWrong tally={sumTallies(stats, ALL)} />
      <p className="muted small">
        Gezählt wird jede Antwort auf den Lernkarten, auch Wiederholungen.
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">Sachgebiet</th>
            <th scope="col">Richtig</th>
            <th scope="col">Falsch</th>
            <th scope="col">Quote</th>
          </tr>
        </thead>
        <tbody>
          {AREAS.map((a) => {
            const t = sumTallies(
              stats,
              QUESTIONS.filter((q) => q.area === a.id).map((q) => q.id),
            );
            const p = percent(t);
            return (
              <tr key={a.id}>
                <th scope="row">{a.name}</th>
                <td>{t.right}</td>
                <td>{t.wrong}</td>
                <td>{p === null ? "–" : `${p} %`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {hard.length > 0 && (
        <>
          <h2>Deine schwierigsten Fragen</h2>
          <ul className="list">
            {hard.map((id) => (
              <li key={id}>
                <span className="muted small block">
                  {labelOf(id)}, {stats[id].wrong} mal falsch
                </span>
                {QUESTION_BY_ID.get(id)!.text}
              </li>
            ))}
          </ul>
        </>
      )}
      <h2>Prüfungssimulation</h2>
      <p>
        {state.results.length === 0
          ? "Noch keine Prüfung abgegeben"
          : `${passed} von ${state.results.length} bestanden`}
      </p>
      <h2>Fischarten</h2>
      <RightWrong
        tally={sumTallies(
          state.speciesStats,
          SPECIES.map((s) => s.id),
        )}
      />
      <h2>Verwechslungspaare</h2>
      <RightWrong
        tally={sumTallies(
          state.pairStats,
          PAIR_QUESTIONS.map((q) => q.id),
        )}
      />
    </>
  );
}
