# FischereiPrüfung

Web-App zum Lernen für die Fischerprüfung in Nordrhein-Westfalen. Sie läuft im Browser von iPhone und Android, lässt sich auf den Startbildschirm legen und funktioniert danach ohne Netz: https://fischereipruefung.github.io/

- **Lernkarten:** 354 Fragen in zufälliger Reihenfolge, einzelne Sachgebiete wählbar. Falsch beantwortete Fragen kommen nach zehn anderen wieder, bis sie zweimal in Folge stimmen. Richtig beantwortete kommen erst im nächsten Durchgang.
- **Prüfungssimulation:** 60 Fragen in 60 Minuten mit den Regeln der Verordnung.
- **Praktischer Teil:** 49 Arten am Bild erkennen, ähnliche Arten mit 30 Fragen zu acht Verwechslungsgruppen unterscheiden, Gerät für die zehn Rutenbau-Aufgaben zusammenstellen.
- **Auswertung:** richtig, falsch und Prozent, insgesamt, je Sachgebiet und für den praktischen Teil.

Der Lernstand bleibt auf dem Gerät und lässt sich als Datei sichern und wieder einlesen. Die App sendet keine Daten.

> Der amtliche Katalog enthält keine Lösungen. Die Lösungen in dieser App sind mit dem Lösungsschlüssel abgeglichen (Stand 27.12.2026), Erklärungen und Rutenbau-Zusammenstellungen sind nicht amtlich. Die App ist kein Angebot einer Behörde oder eines Fischereiverbands.

## Entwicklung

Nötig ist Node 22.

```sh
npm ci
npm run dev
npm run lint && npm run typecheck && npm test && npm run build
```

Jeder Push auf `main` wird getestet und veröffentlicht. Aufbau und Regeln stehen in [CLAUDE.md](CLAUDE.md), der Verlauf in den [Entwicklungsnotizen](docs/dev-log/).

## Quellen und Lizenz

Die Fragen stammen aus Anlage 1 der [Verordnung über die Fischerprüfung](https://recht.nrw.de/lrgv/rechtsverordnung/03072026-verordnung-ueber-die-fischerpruefung/), ohne die seit dem 1. Juli 2026 gestrichenen Fragen F 4, 13, 44, 47 und 52. Der Code steht unter der [MIT-Lizenz](LICENSE). Die Bilder der Arten stammen von Wikimedia Commons und haben eigene Lizenzen, siehe `src/data/images.json` und „Bildnachweise“ in der App.

## English

A German-language study app for the fishing licence exam in North Rhine-Westphalia: flashcards, exam simulation, species recognition, look-alike species and rod assembly. It is an offline-capable web app and stores all progress on the device. The answers have been checked against the official key; explanations and rod assemblies are unofficial.
