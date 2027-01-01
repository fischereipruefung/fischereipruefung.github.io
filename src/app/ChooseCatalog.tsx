import { CATALOGS } from "@/data/catalog";
import { LegalLinks } from "./parts";
import type { Store } from "./useStore";

/** Erster Start: Ohne Bundesland gibt es keine Fragen. */
export function ChooseCatalog({ choose }: Pick<Store, "choose">) {
  return (
    <>
      <h1>In welchem Bundesland machst du die Fischerprüfung?</h1>
      <p>
        Hier übst du kostenlos für den Angelschein, mit Karteikarten und
        Prüfungssimulation, ohne Konto und ohne Werbung. Jedes Bundesland hat
        eigene Fragen und Regeln. Du kannst die Auswahl später unter „Mehr“
        ändern.
      </p>
      <div className="stack">
        {CATALOGS.map((c) => (
          <button
            key={c.id}
            type="button"
            className="button"
            onClick={() => choose(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>
      <p className="muted small">
        Dein Bundesland fehlt? Dann gibt es hier noch keine Fragen dafür.
      </p>
      <h2>Regeln und Beispielfragen</h2>
      <ul className="list links">
        {CATALOGS.map((c) => (
          <li key={c.id}>
            <a href={`/${c.slug}/`}>Fischerprüfung in {c.name}</a>
          </li>
        ))}
      </ul>
      <LegalLinks />
    </>
  );
}
