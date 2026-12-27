import { useRef, useState } from "react";
import { exportState, importState, initialState } from "@/core/store";
import type { AppState } from "@/core/store";
import { ANSWERS_VERIFIED } from "@/data/catalog";
import { PICTURED } from "@/data/species";
import { Back } from "./parts";
import type { Store } from "./useStore";

function download(state: AppState) {
  const now = new Date();
  const url = URL.createObjectURL(
    new Blob([exportState(state, now)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `fischereipruefung-${now.toLocaleDateString("sv-SE")}.json`;
  a.click();
  // Safari braucht die Adresse noch einen Moment
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function More({ state, update }: Store) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState<AppState | null>(null);
  const replace = useRef<HTMLDialogElement>(null);
  const reset = useRef<HTMLDialogElement>(null);
  return (
    <>
      <h1>Mehr</h1>
      <h2>Auf den Startbildschirm</h2>
      <p>
        <b>iPhone:</b> in Safari auf „Teilen“ und dann „Zum Home-Bildschirm“
        tippen.
      </p>
      <p>
        <b>Android:</b> in Chrome das Menü öffnen und „Zum Startbildschirm
        hinzufügen“ oder „App installieren“ wählen.
      </p>
      <h2>Lernstand</h2>
      <p>
        Dein Lernstand liegt nur auf diesem Gerät. Mit einer Sicherungsdatei
        nimmst du ihn auf ein anderes mit.
      </p>
      <div className="stack">
        <button
          type="button"
          className="button"
          onClick={() => download(state)}
        >
          Sicherung speichern
        </button>
        <label className="button">
          Sicherung laden
          <input
            type="file"
            accept=".json,application/json"
            className="visually-hidden"
            onChange={async (e) => {
              const input = e.target;
              const file = input.files?.[0];
              if (!file) return;
              const loaded = importState(await file.text());
              input.value = "";
              if (loaded) {
                setMessage("");
                setPending(loaded);
                replace.current?.showModal();
              } else {
                setMessage(
                  "Diese Datei ist keine Sicherung aus FischereiPrüfung.",
                );
              }
            }}
          />
        </label>
        <button
          type="button"
          className="button danger"
          onClick={() => reset.current?.showModal()}
        >
          Lernstand löschen
        </button>
      </div>
      <p role="status">{message}</p>
      <h2>Über die App</h2>
      <p>
        Die 354 Fragen stammen aus Anlage 1 der Verordnung über die
        Fischerprüfung in Nordrhein-Westfalen. Die Fragen F 4, 13, 44, 47 und 52
        fehlen, weil sie seit dem 1. Juli 2026 gestrichen sind.
      </p>
      <p>
        {ANSWERS_VERIFIED
          ? "Die Lösungen sind mit dem Lösungsschlüssel abgeglichen."
          : "Der Katalog enthält keine Lösungen. Die Lösungen und Erklärungen hier sind nicht amtlich und noch nicht mit dem Lösungsschlüssel abgeglichen."}
      </p>
      <p>
        Dies ist kein Angebot einer Behörde oder eines Fischereiverbands. Die
        App sendet keine Daten.
      </p>
      <ul className="list links">
        {PICTURED.length > 0 && (
          <li>
            <a href="#/mehr/bilder">Bildnachweise</a>
          </li>
        )}
        <li>
          <a href="https://recht.nrw.de/lrgv/rechtsverordnung/03072026-verordnung-ueber-die-fischerpruefung/">
            Verordnung über die Fischerprüfung
          </a>
        </li>
      </ul>
      <p className="muted small">Version {import.meta.env.VITE_APP_VERSION}</p>

      <dialog ref={replace} aria-labelledby="ersetzen">
        <h2 id="ersetzen">Lernstand ersetzen?</h2>
        <p>Die Sicherung ersetzt deinen jetzigen Lernstand auf diesem Gerät.</p>
        <div className="row pair">
          <button
            type="button"
            className="button"
            onClick={() => replace.current?.close()}
          >
            Abbrechen
          </button>
          <button
            type="button"
            className="button primary"
            onClick={() => {
              if (pending) update(() => pending);
              replace.current?.close();
              setMessage("Sicherung geladen.");
            }}
          >
            Ersetzen
          </button>
        </div>
      </dialog>
      <dialog ref={reset} aria-labelledby="loeschen">
        <h2 id="loeschen">Lernstand löschen?</h2>
        <p>
          Fortschritt, Auswertung und Prüfungsergebnisse gehen verloren. Das
          lässt sich nicht rückgängig machen.
        </p>
        <div className="row pair">
          <button
            type="button"
            className="button"
            onClick={() => reset.current?.close()}
          >
            Behalten
          </button>
          <button
            type="button"
            className="button danger"
            onClick={() => {
              update(initialState);
              reset.current?.close();
              setMessage("Lernstand gelöscht.");
            }}
          >
            Löschen
          </button>
        </div>
      </dialog>
    </>
  );
}

export function Credits() {
  return (
    <>
      <Back to="mehr">Mehr</Back>
      <h1>Bildnachweise</h1>
      <p>
        Alle Bilder stammen von Wikimedia Commons. Sie wurden verkleinert und
        teils zugeschnitten.
      </p>
      <ul className="list credits">
        {PICTURED.map((s) => (
          <li key={s.id}>
            <b>{s.name}:</b> <a href={s.image!.source}>{s.image!.title}</a>,{" "}
            {s.image!.author},{" "}
            {s.image!.licenseUrl ? (
              <a href={s.image!.licenseUrl}>{s.image!.license}</a>
            ) : (
              s.image!.license
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
