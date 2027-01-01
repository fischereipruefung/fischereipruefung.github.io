# FischereiPrüfung

Web-App zum Lernen für die Fischerprüfung in Bayern, Hessen, Nordrhein-Westfalen, Sachsen-Anhalt und Schleswig-Holstein. Sie läuft im Browser von iPhone und Android, lässt sich auf den Startbildschirm legen und funktioniert danach ohne Netz: https://fischereipruefung.github.io/

- **Bundesland:** beim ersten Start wählen, später unter „Mehr“ wechseln. Jedes Land hat eigene Fragen, Prüfungsregeln und einen eigenen Lernstand.
- **Lernkarten:** alle Fragen des Landes in zufälliger Reihenfolge (Bayern 1026, Hessen 563, Nordrhein-Westfalen 354, Sachsen-Anhalt 619, Schleswig-Holstein 549), einzelne Sachgebiete wählbar. Falsch beantwortete Fragen kommen nach zehn anderen wieder, bis sie zweimal in Folge stimmen. Richtig beantwortete kommen erst im nächsten Durchgang.
- **Prüfungssimulation:** 60 Fragen mit den Regeln und der Zeit des Landes.
- **Artenkunde:** 49 Arten am Bild erkennen, ähnliche Arten mit 30 Fragen zu acht Verwechslungsgruppen unterscheiden. Für Nordrhein-Westfalen kommen Artentest und die zehn Rutenbau-Aufgaben der praktischen Prüfung dazu.
- **Seiten je Bundesland:** Regeln, Sachgebiete und Beispielfragen, etwa https://fischereipruefung.github.io/bayern/
- **Auswertung:** richtig, falsch und Prozent, insgesamt, je Sachgebiet und für den praktischen Teil.

Der Lernstand bleibt auf dem Gerät und lässt sich als Datei sichern und wieder einlesen. Es gibt kein Konto, kein Tracking und keine Cookies. Beim Laden erhält GitHub als Hoster die IP-Adresse, siehe [Datenschutzerklärung](https://fischereipruefung.github.io/datenschutz/).

> Lösungen:
>
> - **Bayern:** aus dem amtlichen Katalog.
> - **Hessen:** aus dem amtlichen Katalog.
> - **Nordrhein-Westfalen:** Der Katalog nennt keine, die Lösungen hier sind mit dem Lösungsschlüssel abgeglichen (Stand 27.12.2026).
> - **Sachsen-Anhalt:** aus dem amtlichen Katalog.
> - **Schleswig-Holstein:** Der Katalog nennt keine. 382 stammen aus wortgleichen Fragen in Hessen, die übrigen 167 sind abgeleitet und nicht amtlich.
>
> Erklärungen und Rutenbau-Zusammenstellungen sind nicht amtlich. Die App ist kein Angebot einer Behörde oder eines Fischereiverbands.

## Entwicklung

Nötig ist Node 22.

```sh
npm ci
npm run dev
npm run lint && npm run typecheck && npm test && npm run build
```

Jeder Push auf `main` wird getestet und veröffentlicht. Aufbau und Regeln stehen in [CLAUDE.md](CLAUDE.md), der Verlauf in den [Entwicklungsnotizen](docs/dev-log/).

## Quellen und Lizenz

- **Bayern:** [Prüfungsfragen 2026](https://fischerpruefung-online.bayern.de/fprApp/verwaltung/Downloads) der Bayerischen Landesanstalt für Landwirtschaft, Stand 11. März 2026, ohne die 24 durchgestrichenen Textfragen. Die Texte sind laut [Landesanstalt](https://www.lfl.bayern.de/ifi/fischerpruefung/125173/index.php) frei verfügbar, die Bilder geschützt. Die App zeigt zu den Bildfragen freie Bilder der Fischarten und 29 eigene Zeichnungen von Insektenlarven, Angelgerät und Knoten.
- **Hessen:** [Fragenkatalog des Landes](https://landwirtschaft.hessen.de/sites/landwirtschaft.hessen.de/files/2025-06/fischerpruefungsfragen_und-antworten_hessen_mit_loesungen.pdf), bundeseinheitlicher Teil Stand Oktober 2023, Landesteil Stand April 2024.
- **Nordrhein-Westfalen:** Anlage 1 der [Verordnung über die Fischerprüfung](https://recht.nrw.de/lrgv/rechtsverordnung/03072026-verordnung-ueber-die-fischerpruefung/), ohne die seit dem 1. Juli 2026 gestrichenen Fragen F 4, 13, 44, 47 und 52.
- **Sachsen-Anhalt:** [Fragenkatalog des Landes](https://fischerpruefung.sachsen-anhalt.de/) (Ministerium für Wirtschaft, Tourismus, Landwirtschaft und Forsten), Stand 28. April 2022. Weiterverwendung nach § 5 Abs. 2 UrhG mit Quellenangabe und ohne Änderungen am Wortlaut.
- **Schleswig-Holstein:** [Fragenkatalog des Landes](https://www.schleswig-holstein.de/DE/fachinhalte/F/fischerei/Downloads/pruefungsfragen_fischereischein_neu_ab_2023.pdf?__blob=publicationFile&v=1), bundeseinheitlicher Teil Stand Oktober 2023, Landesteil Stand Januar 2026. Die amtlichen Zeichnungen sind geschützt, die App zeigt freie Bilder.

Der Code steht unter der [MIT-Lizenz](LICENSE). Das gilt auch für die Zeichnungen in `public/zeichnungen`. Die Bilder der Arten stammen von Wikimedia Commons und iNaturalist und haben eigene Lizenzen, siehe `src/data/images.json` und „Bildnachweise“ in der App.

## English

A German-language study app for the fishing licence exams of five German states (Bavaria, Hesse, North Rhine-Westphalia, Saxony-Anhalt, Schleswig-Holstein): flashcards, exam simulation, species recognition, look-alike species and, for North Rhine-Westphalia, rod assembly. It is an offline-capable web app and stores all progress on the device. The answers for Bavaria, Hesse and Saxony-Anhalt are official and those for North Rhine-Westphalia have been checked against the official key. For Schleswig-Holstein, 167 of 549 answers are derived and unofficial, as are all explanations and rod assemblies.
