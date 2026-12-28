# FischereiPrüfung

Lern-App für die Fischerprüfung NRW als PWA. Aufbau nach dem Vorbild von `impfpass/impfpass.github.io`. Oberfläche, Kommentare und Commits auf Deutsch.

## Befehle

`npm run dev`, `lint`, `typecheck`, `test`, `build`, `check-version`, `format`, `icons` (App-Symbole aus `public/icon.svg`). Vor jedem Commit müssen Lint, Typprüfung, Tests und Build grün sein.

## Ordner

- `src/data/`: Fragen, Arten, Bildnachweise, Verwechslungspaare (`pairs.ts`), Rutenaufgaben.
- `src/core/`: reine Funktionen ohne React: Kartenstapel, Prüfung, Auswertung, Speicher.
- `src/app/`: Oberfläche. Seiten stehen als Hash in der Adresse (`App.tsx`).
- `scripts/catalog/`: `anlage1.txt` (Text des amtlichen PDF), `answers.py` (Lösungen, Erklärungen), `build.py` erzeugt daraus `src/data/questions.json`. Die JSON-Datei nie von Hand ändern.
- `docs/dev-log/`: Entwicklungsnotizen, eine Datei je Thema mit Datum im Namen und einem Abschnitt „Offen“. Nach größeren Änderungen ergänzen.

## Regeln

- Lösungen: Korrekturen in `scripts/catalog/answers.py` eintragen und `python3 scripts/catalog/build.py` ausführen. Der User hat alle 354 am 27.12.2026 mit dem Lösungsschlüssel abgeglichen. Danach nichts mehr ohne Rücksprache ändern.
- Wiederholung (Entscheidung des Users): Falsche Karten kommen nach zehn anderen wieder und sind nach zwei richtigen Antworten in Folge erledigt, richtige kommen erst im nächsten Durchgang.
- Prüfungsregeln nach der Fassung vom 3.7.2026: 60 Fragen, 45 richtig, je Sachgebiet mindestens 6. Rutenbau mindestens 25 von 28 Punkten, Arten 4 von 6.
- Artmerkmale nur mit Fachquelle aufnehmen. Die Quellen der Verwechslungspaare stehen im Kommentar von `pairs.ts`. Verwechselbare Arten bietet die Artenauswahl immer gemeinsam an (`lookalikes`).
- Keine Anfragen an Dritte zur Laufzeit (CSP in `vite/csp.ts`), kein Konto, kein Server.
- Neue Bilder nur mit freier Lizenz und vollständigem Eintrag in `src/data/images.json`.
- Den Schlüssel im localStorage und die Adresse nicht ändern, sonst ist der Lernstand installierter Apps weg.
- Grundschrift 18 px, Tippflächen mindestens 44 px. Nur `<main>` rollt, die Leiste steht fest darunter.

## Version

Die Nummer steht in `package.json`, die App zeigt sie unter „Mehr“. Weil jeder Push auf `main` sofort online geht, bekommt jede Änderung an der App im selben Commit eine neue Nummer: `npm version X.Y.Z --no-git-tag-version`. Neue Funktionen oder Inhalte erhöhen die zweite Stelle, Korrekturen die dritte. Doku und Tests brauchen keine neue Nummer. `npm run check-version` prüft das, auch auf GitHub: Fehlt die neue Nummer, wird nicht veröffentlicht.

## Veröffentlichen

Jeder Push auf `main` testet, baut und veröffentlicht über `.github/workflows/pages.yml` auf https://fischereipruefung.github.io/. In den Repo-Einstellungen steht Pages auf „GitHub Actions“, das muss so bleiben.

`overrides` in `package.json` hebt `glob` in `workbox-build` auf eine Version ohne Sicherheitshinweise. Der Eintrag kann weg, sobald `workbox-build` das selbst verlangt.
