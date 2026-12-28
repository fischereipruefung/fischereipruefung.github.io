# FischereiPrüfung

Web-App zum Lernen für die Fischerprüfung in Nordrhein-Westfalen. Sie läuft im Browser von iPhone und Android, lässt sich auf den Startbildschirm legen und funktioniert danach ohne Netz: https://fischereipruefung.github.io/

- **Lernkarten:** 354 Fragen in zufälliger Reihenfolge, einzelne Sachgebiete wählbar. Falsch beantwortete Fragen kommen nach zehn anderen wieder, bis sie zweimal in Folge stimmen. Richtig beantwortete kommen erst im nächsten Durchgang.
- **Prüfungssimulation:** 60 Fragen in 60 Minuten mit den Regeln der Verordnung.
- **Praktischer Teil:** Fischarten am Bild erkennen, Verwechslungspaare üben, Gerät für die zehn Rutenbau-Aufgaben zusammenstellen.
- **Auswertung:** richtig, falsch und Prozent, insgesamt und je Sachgebiet.

Der Lernstand bleibt auf dem Gerät. Die App sendet keine Daten.

> Der amtliche Katalog enthält keine Lösungen. Die Lösungen in dieser App sind mit dem Lösungsschlüssel abgeglichen (Stand 27.12.2026), Erklärungen und Rutenbau-Zusammenstellungen sind nicht amtlich. Die App ist kein Angebot einer Behörde oder eines Fischereiverbands.

## Entwicklung

Nötig ist Node 22.

```sh
npm ci
npm run dev
npm run lint && npm run typecheck && npm test && npm run build
```

## Quellen und Lizenz

Die Fragen stammen aus Anlage 1 der [Verordnung über die Fischerprüfung](https://recht.nrw.de/lrgv/rechtsverordnung/03072026-verordnung-ueber-die-fischerpruefung/), ohne die seit dem 1. Juli 2026 gestrichenen Fragen F 4, 13, 44, 47 und 52. Der Code steht unter der [MIT-Lizenz](LICENSE). Die Bilder der Arten stammen von Wikimedia Commons und haben eigene Lizenzen, siehe `src/data/images.json` und „Bildnachweise“ in der App.

## English

A German-language study app for the fishing licence exam in North Rhine-Westphalia: flashcards, exam simulation, species recognition and rod assembly. It is an offline-capable web app and stores all progress on the device. The answers have been checked against the official key; explanations and rod assemblies are unofficial.
