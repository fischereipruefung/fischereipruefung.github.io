# Weitere Bundesländer, Etappe 1 (28.12.2026)

## Anlass

Der User wollte die App möglichst für alle Bundesländer, mit Auswahl unter „Mehr“. Frei verwendbare Fragen mit klaren Regeln gibt es nur für einen Teil der Länder. Der User hat fünf in zwei Etappen gewählt: zuerst Hessen und Schleswig-Holstein, danach Bayern, Sachsen-Anhalt und Brandenburg.

## Umbau

- Fragen, Sachgebiete, Prüfungsregeln und Herkunft stehen je Land in `src/data/catalog.ts`. Prüfung, Auswertung und Speicher bekommen das Land übergeben.
- Jedes Land hat seinen eigenen Lernstand. Der bisherige Eintrag im localStorage bleibt NRW. Wer die App schon benutzt hat, wird nicht nach dem Land gefragt.
- Sicherungsdateien haben Version 2 und enthalten alle Länder. Dateien der Version 1 werden als NRW geladen.
- Artentest und Rutenbau erscheinen nur bei NRW. Arten und Verwechslungspaare stehen allen offen.
- Die Fragen liegen je Land in einer eigenen Datei des Builds, sonst warnt Vite vor zu großen Dateien.

## Hessen

- 563 Fragen, Lösungen im amtlichen PDF fett gedruckt.
- Prüfung: 5 × 12 Fragen, 120 Minuten, 45 richtig, je Sachgebiet 9.

## Schleswig-Holstein

- 549 Fragen, davon 78 landesspezifisch. Der Katalog nennt keine Lösungen.
- 382 Fragen stehen wortgleich mit denselben Antworten im hessischen Katalog, ihre Lösungen sind übernommen. Die übrigen 167 hat Claude abgeleitet: 65 aus den Zeichnungen, die landesspezifischen soweit möglich aus LFischG, LFischG-DVO, BiFVO und KüFVO, den Rest aus Fachwissen.
- Das Land gibt die Fragen zur freien Verwendung frei, im PDF steht bei den Zeichnungen aber ein Urhebervermerk von Dänekas Grafik. Die App zeigt deshalb freie Bilder derselben Arten. Weil Wikimedia Commons die Abrufe stark gebremst hat, kommen die meisten neuen aus den offenen Daten von iNaturalist, nur Beobachtungen mit bestätigter Bestimmung. Jedes Bild ist einzeln mit den Merkmalen der Art verglichen.
- Zweite Prüfung der 167 abgeleiteten Lösungen, alle bis auf SFk 49 bestätigt:
  - 57 stimmen mit der Lösung einer inhaltsgleichen oder sehr ähnlichen Frage aus Hessen, NRW, Sachsen-Anhalt oder Brandenburg überein.
  - 31 folgen aus Gesetz oder Verordnung oder einer Fachquelle.
  - Die 65 Zeichnungen wurden ein zweites Mal bestimmt. SFk 49 ist die Zope, nicht der Zobel: Die Seitenlinie zeigt rund 69 Schuppen, das Maul ist endständig. Zur Kontrolle hat die Zeichnung des Döbels (SFk 11) rund 45, wie es zur Art passt.
  - 14 blieben ohne Beleg: LsF 10, 13, 24, 26, 30, 32, 33, 34, 36, 49, 57, 62, 65 und 72. Der User hat sie und SFk 49 geprüft und nur LsF 49 wegen der Literangaben beanstandet.
  - LsF 49 (Gefäß für Wasserproben) bleibt bei c. Niedersachsen nennt [Flaschen aus Polyethylen oder Glas mit mindestens 1 Liter](https://www.laves.niedersachsen.de/download/139334/Anlage_M.pdf), Bayern [mindestens 1 Liter, ersatzweise saubere Mineralwasserflaschen aus Glas oder PET](https://www.lfu.bayern.de/analytik_stoffe/umweltschadensfaelle/fischsterben/probenahme/doc/hb_tgewa_2024_anlage4.pdf). Die Mengen sind nicht einheitlich, ein [zweites Blatt aus Niedersachsen](https://www.laves.niedersachsen.de/download/139332/Informationsblatt_Fischsterben.pdf) verlangt 2 Liter je Probe. Eine Quelle aus Schleswig-Holstein fand sich nicht.
- Prüfung: 6 × 10 Fragen, 90 Minuten, 45 richtig, je Sachgebiet 6. Drei Kursanbieter nennen diese Zahlen übereinstimmend, Gesetz und Verordnung nennen keine.

## Offen

- Eine amtliche Quelle für die Prüfungsregeln in Schleswig-Holstein suchen.
- Etappe 2: Bayern, Sachsen-Anhalt und Brandenburg, siehe `2026-12-28-bundeslaender-etappe-2.md`.
- Sachsen, Baden-Württemberg, Mecklenburg-Vorpommern und Saarland erst nach Rückfrage bei den Herausgebern. Für die übrigen Länder ist kein aktueller Katalog frei zugänglich.
