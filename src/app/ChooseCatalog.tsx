import { CATALOGS } from "@/data/catalog";
import type { Store } from "./useStore";

/** Erster Start: Ohne Bundesland gibt es keine Fragen. */
export function ChooseCatalog({ choose }: Pick<Store, "choose">) {
  return (
    <>
      <h1>In welchem Bundesland machst du die Prüfung?</h1>
      <p>
        Jedes Bundesland hat eigene Fragen und Regeln. Du kannst die Auswahl
        später unter „Mehr“ ändern.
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
    </>
  );
}
