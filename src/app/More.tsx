import { useRef, useState } from "react";
import {
  exportBackup,
  importBackup,
  initialState,
  type Backup,
} from "@/core/store";
import { CATALOGS, type CatalogId } from "@/data/catalog";
import { IMAGES } from "@/data/images";
import { Back, LegalLinks } from "./parts";
import { ShareApp } from "./Share";
import type { Store } from "./useStore";

function download(backup: Backup) {
  const now = new Date();
  const url = URL.createObjectURL(
    new Blob([exportBackup(backup, now)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `fischereipruefung-${now.toLocaleDateString("sv-SE")}.json`;
  a.click();
  // Safari braucht die Adresse noch einen Moment
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const names = (backup: Backup) =>
  CATALOGS.filter((c) => backup.states[c.id])
    .map((c) => c.name)
    .join(", ");

export function More({ catalog, update, choose, backup, restore }: Store) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState<Backup | null>(null);
  const replace = useRef<HTMLDialogElement>(null);
  const reset = useRef<HTMLDialogElement>(null);
  return (
    <>
      <h1>Mehr</h1>
      <h2 id="bundesland">Bundesland</h2>
      <div className="field">
        <select
          aria-labelledby="bundesland"
          value={catalog.id}
          onChange={(e) => {
            choose(e.target.value as CatalogId);
            setMessage("");
          }}
        >
          {CATALOGS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <p>
        Fragen, Prüfungsregeln und Lernstand gehören zum gewählten Bundesland.
        Beim Wechsel bleibt dein Lernstand erhalten.
      </p>
      <h2>Auf den Startbildschirm</h2>
      <p>
        <b>iPhone:</b> in Safari auf „Teilen“ und dann „Zum Home-Bildschirm“
        tippen.
      </p>
      <p>
        <b>Android:</b> in Chrome das Menü öffnen und „Zum Startbildschirm
        hinzufügen“ oder „App installieren“ wählen.
      </p>
      <ShareApp />
      <h2>Lernstand</h2>
      <p>
        Dein Lernstand liegt nur auf diesem Gerät. Mit einer Sicherungsdatei
        nimmst du ihn auf ein anderes mit. Sie enthält alle Bundesländer, in
        denen du schon gelernt hast.
      </p>
      <div className="stack">
        <button
          type="button"
          className="button"
          onClick={() => download(backup())}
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
              const loaded = importBackup(await file.text());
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
      <LegalLinks />
      <h2>Über die App</h2>
      {catalog.about.map((text) => (
        <p key={text}>{text}</p>
      ))}
      <p>
        Dies ist kein Angebot einer Behörde oder eines Fischereiverbands. Die
        App kommt ohne Tracking und Cookies aus.
      </p>
      <ul className="list links">
        <li>
          <a href="#/mehr/bilder">Bildnachweise</a>
        </li>
        {catalog.links.map((l) => (
          <li key={l.url}>
            <a href={l.url}>{l.text}</a>
          </li>
        ))}
        <li>
          <a href="https://github.com/fischereipruefung/fischereipruefung.github.io">
            Code unter MIT-Lizenz auf GitHub
          </a>
        </li>
      </ul>
      <p className="muted small">Version {import.meta.env.VITE_APP_VERSION}</p>

      <dialog ref={replace} aria-labelledby="ersetzen">
        <h2 id="ersetzen">Lernstand ersetzen?</h2>
        <p>
          Die Sicherung ersetzt deinen jetzigen Lernstand auf diesem Gerät für:{" "}
          {pending && names(pending)}.
        </p>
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
              if (pending) restore(pending);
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
          Fortschritt, Auswertung und Prüfungsergebnisse für {catalog.name}{" "}
          gehen verloren. Das lässt sich nicht rückgängig machen.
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
              update(() => initialState(catalog));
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

const CREDITS = Object.values(IMAGES)
  .flatMap((i) => i ?? [])
  .sort((a, b) => a.species.localeCompare(b.species, "de"));

export function Credits() {
  return (
    <>
      <Back to="mehr">Mehr</Back>
      <h1>Bildnachweise</h1>
      <p>
        Alle Bilder der Arten stammen von Wikimedia Commons und iNaturalist. Sie
        wurden verkleinert, teils gedreht und zugeschnitten. Die Zeichnungen von
        Insektenlarven, Angelgerät und Knoten sind eigene Arbeiten unter der
        MIT-Lizenz.
      </p>
      <ul className="list credits">
        {CREDITS.map((i) => (
          <li key={i.file}>
            <b>{i.species}:</b> <a href={i.source}>{i.title}</a>, {i.author},{" "}
            {i.licenseUrl ? <a href={i.licenseUrl}>{i.license}</a> : i.license}
          </li>
        ))}
      </ul>
    </>
  );
}
