# FischereiPrüfung

Lern-App für die Fischerprüfung NRW als PWA. Aufbau nach dem Vorbild von `impfpass/impfpass.github.io`. Oberfläche, Kommentare und Commits auf Deutsch.

## Befehle

`npm run dev`, `lint`, `typecheck`, `test`, `build`, `format`, `icons` (App-Symbole aus `public/icon.svg`). Vor jedem Commit müssen Lint, Typprüfung, Tests und Build grün sein.

## Ordner

- `src/data/`: Fragen, Arten, Bildnachweise, Rutenaufgaben.
- `src/core/`: reine Funktionen ohne React: Kartenstapel, Prüfung, Auswertung, Speicher.
- `src/app/`: Oberfläche. Seiten stehen als Hash in der Adresse (`App.tsx`).
- `scripts/catalog/`: `anlage1.txt` (Text des amtlichen PDF), `answers.py` (Lösungen, Erklärungen, unsichere Fragen), `build.py` erzeugt daraus `src/data/questions.json`. Die JSON-Datei nie von Hand ändern.

## Regeln

- Lösungen: Korrekturen in `scripts/catalog/answers.py` eintragen und `python3 scripts/catalog/build.py` ausführen. `ANSWERS_VERIFIED` in `src/data/catalog.ts` erst auf `true` stellen, wenn der User alle Lösungen mit dem Lösungsschlüssel abgeglichen hat.
- Wiederholung (Entscheidung des Users): Falsche Karten kommen nach zehn anderen wieder und sind nach zwei richtigen Antworten in Folge erledigt, richtige kommen erst im nächsten Durchgang.
- Prüfungsregeln nach der Fassung vom 3.7.2026: 60 Fragen, 45 richtig, je Sachgebiet mindestens 6. Rutenbau mindestens 25 von 28 Punkten, Arten 4 von 6.
- Keine Anfragen an Dritte zur Laufzeit (CSP in `vite/csp.ts`), kein Konto, kein Server.
- Neue Bilder nur mit freier Lizenz und vollständigem Eintrag in `src/data/images.json`.
- Den Schlüssel im localStorage und die Adresse nicht ändern, sonst ist der Lernstand installierter Apps weg.
- Grundschrift 18 px, Tippflächen mindestens 44 px. Nur `<main>` rollt, die Leiste steht fest darunter.

## Veröffentlichen

Jeder Push auf `main` testet, baut und veröffentlicht über `.github/workflows/pages.yml` auf https://fischereipruefung.github.io/. In den Repo-Einstellungen steht Pages auf „GitHub Actions“.
