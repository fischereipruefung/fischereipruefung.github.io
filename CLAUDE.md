# FischereiPrüfung

Lern-App für die Fischerprüfung in Bayern, Hessen, Nordrhein-Westfalen, Sachsen-Anhalt und Schleswig-Holstein als PWA. Aufbau nach dem Vorbild von `impfpass/impfpass.github.io`. Oberfläche, Kommentare und Commits auf Deutsch.

## Befehle

`npm run dev`, `lint`, `typecheck`, `test`, `build`, `check-version`, `format`, `icons` (App-Symbole aus `public/icon.svg`). Vor jedem Commit müssen Lint, Typprüfung, Tests und Build grün sein.

## Ordner

- `src/data/`: Bundesländer mit Fragen, Prüfungsregeln und Herkunft (`catalog.ts`, `questions/<land>.json`), Arten, Bildnachweise, Verwechslungspaare (`pairs.ts`), Rutenaufgaben.
- `src/core/`: reine Funktionen ohne React: Kartenstapel, Prüfung, Auswertung, Speicher.
- `src/app/`: Oberfläche. Seiten stehen als Hash in der Adresse (`App.tsx`).
- `scripts/catalog/`: Texte der amtlichen Kataloge (`anlage1.txt` für NRW, `bayern.txt`, `hessen.txt`, `sachsen-anhalt.txt`, `schleswig-holstein.txt`), Lösungen und Erklärungen (`answers.py` für NRW, `answers_sh.py`). `build.py` erzeugt daraus `src/data/questions/*.json`. Die JSON-Dateien nie von Hand ändern. Bei einem neuen amtlichen PDF zuerst `extract_<land>.py` ausführen.
- `scripts/drawings/`: Python-Skripte, die die Zeichnungen in `public/zeichnungen` erzeugen. Änderungen immer dort, nie in den fertigen Dateien. Keine Beschriftung oder Umgebung zeichnen, die die Antwort verrät.
- `vite/pages.ts`: feste Seite je Bundesland für Suchmaschinen (`/bayern/`, `/nrw/` usw.) und `sitemap.xml`, beides entsteht beim Build. Regeln, Zahlen und Herkunft kommen aus `catalog.ts`, nur die Auswahl der Beispielfragen steht dort.
- `scripts/share-image/`: Vorlage für `public/vorschaubild.png`, das Bild zu geteilten Links. Der Befehl steht oben in der Datei.
- `docs/dev-log/`: Entwicklungsnotizen, eine Datei je Thema mit Datum im Namen und einem Abschnitt „Offen“. Nach größeren Änderungen ergänzen.

## Regeln

- Lösungen NRW: Korrekturen in `scripts/catalog/answers.py` eintragen und `python3 scripts/catalog/build.py` ausführen. Der User hat alle 354 am 27.12.2026 mit dem Lösungsschlüssel abgeglichen. Danach nichts mehr ohne Rücksprache ändern.
- Bayern: Fragen und Lösungen amtlich, der Katalog erscheint jedes Jahr neu. Durchgestrichene Fragen stehen in `bayern.txt` mit `[gestrichen]` und fallen weg. Die amtlichen Bilder sind geschützt. Fragen zu Fischarten bekommen freie Bilder (`BAVARIAN_PICTURES` in `build.py`), die zu Insektenlarven, Gerät und Knoten eigene Zeichnungen (`BAVARIAN_DRAWINGS`).
- Lösungen Hessen: amtlich, im PDF fett gedruckt, in `hessen.txt` mit Stern.
- Sachsen-Anhalt: Lösungen amtlich, im Katalog steht die richtige Antwort immer zuerst. Der Wortlaut darf nicht geändert werden (§ 62 UrhG), auch keine Tippfehler. Die Quelle muss genannt bleiben. Ist eine Frage rechtlich überholt, kommt ein als nicht amtlich gekennzeichneter Hinweis in `SAXONY_ANHALT_NOTES` (`build.py`). `passPerArea` fehlt, weil es keine Mindestzahl je Fachgebiet gibt.
- Lösungen Schleswig-Holstein: Der Katalog nennt keine. 382 kommen aus wortgleichen Fragen in Hessen, 167 sind abgeleitet und stehen in `answers_sh.py`. Der User hat am 28.12.2026 die 15 unsicheren davon geprüft, danach nichts mehr ohne Rücksprache ändern. Die App sagt das unter „Mehr“.
- Die Zeichnungen im Katalog von Schleswig-Holstein sind geschützt (Dänekas Grafik) und dürfen nicht in die App. `build.py` lässt Bildfragen weg, solange in `images.json` kein freies Bild der Art steht, und nennt sie. Zahlen im README danach anpassen.
- Ein neues Bundesland braucht einen Eintrag in `catalog.ts` und in `PAGES` (`vite/pages.ts`), seine Fragen über `build.py` und einen Beleg für Prüfungsregeln und Nutzungsrecht. Artentest und Rutenbau gibt es nur mit `practical: true`.
- Wiederholung (Entscheidung des Users): Falsche Karten kommen nach zehn anderen wieder und sind nach zwei richtigen Antworten in Folge erledigt, richtige kommen erst im nächsten Durchgang.
- Prüfungsregeln je Land stehen mit Quelle in `catalog.ts`. NRW nach der Fassung vom 3.7.2026: 60 Fragen, 45 richtig, je Sachgebiet mindestens 6. Rutenbau mindestens 25 von 28 Punkten, Arten 4 von 6.
- Artmerkmale nur mit Fachquelle aufnehmen. Die Quellen der Verwechslungspaare stehen im Kommentar von `pairs.ts`. Verwechselbare Arten bietet die Artenauswahl immer gemeinsam an (`lookalikes`).
- Keine Anfragen an Dritte zur Laufzeit (CSP in `vite/csp.ts`), kein Konto, kein Server.
- Neue Bilder nur mit freier Lizenz und vollständigem Eintrag in `src/data/images.json`. Quellen sind Wikimedia Commons (bremst Abrufe stark) und die offenen Daten von iNaturalist (`inaturalist-open-data` auf S3, nur bestätigte Beobachtungen). Vor dem Einbau jedes Bild ansehen und mit den Artmerkmalen vergleichen.
- Die Schlüssel im localStorage und die Adresse nicht ändern, sonst ist der Lernstand installierter Apps weg. `fischereipruefung` ist NRW, die anderen Länder haben `fischereipruefung-<land>`, die Auswahl steht in `fischereipruefung-land`.
- Die Adressen der Bundesland-Seiten (`slug` in `catalog.ts`) bleiben, sie stehen bei Google und in geteilten Links. Ihr Knopf öffnet die App mit `#/bundesland/<slug>` (`openLink.ts`).
- Die Seiten sollen für sich nützlich sein, keine reinen Weiterleitungen. Solche [Brückenseiten](https://developers.google.com/search/docs/essentials/spam-policies) wertet Google als Spam.
- Impressum und Datenschutzerklärung erzeugt `vite/legal.ts` als feste Seiten `/impressum/` und `/datenschutz/`. Anschrift und E-Mail-Adresse nie ins Repo schreiben, es ist öffentlich. Sie stehen auf GitHub in den Secrets `IMPRESSUM_ANSCHRIFT` (Straße, PLZ Ort) und `IMPRESSUM_EMAIL`, ohne sie bricht der Build dort ab. Lokal steht ein Platzhalter.
- Speichert die App etwas Neues, kommt ein neuer Dienst dazu oder ändert sich das Hosting, die Datenschutzerklärung im selben Commit anpassen, samt „Stand“. Werbung, Affiliate-Links oder Spendenaufrufe nur nach Rücksprache, dann gelten wohl die strengeren Regeln nach § 5 DDG.
- Grundschrift 18 px, Tippflächen mindestens 44 px. Nur `<main>` rollt, die Leiste steht fest darunter.

## Version

Die Nummer steht in `package.json`, die App zeigt sie unter „Mehr“. Weil jeder Push auf `main` sofort online geht, bekommt jede Änderung an der App im selben Commit eine neue Nummer: `npm version X.Y.Z --no-git-tag-version`. Neue Funktionen oder Inhalte erhöhen die zweite Stelle, Korrekturen die dritte. Doku und Tests brauchen keine neue Nummer. `npm run check-version` prüft das, auch auf GitHub: Fehlt die neue Nummer, wird nicht veröffentlicht.

## Veröffentlichen

Jeder Push auf `main` testet, baut und veröffentlicht über `.github/workflows/pages.yml` auf https://fischereipruefung.github.io/. In den Repo-Einstellungen steht Pages auf „GitHub Actions“, das muss so bleiben.

`overrides` in `package.json` hebt `glob` in `workbox-build` auf eine Version ohne Sicherheitshinweise. Der Eintrag kann weg, sobald `workbox-build` das selbst verlangt.
