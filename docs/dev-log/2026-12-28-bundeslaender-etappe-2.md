# Weitere Bundesländer, Etappe 2 (28.12.2026)

## Sachsen-Anhalt

- 619 Fragen aus dem amtlichen Katalog, Stand 28.04.2022. Die richtige Antwort steht dort immer an erster Stelle, die App mischt die Reihenfolge.
- Der Katalog hat keine Nummern. Die App zählt je Fachgebiet in der Reihenfolge des PDFs (Fk, Gw, Gs, Gr).
- Das Deckblatt erlaubt die Weiterverwendung nach § 5 Abs. 2 UrhG, mit Quellenangabe und ohne Änderungen. Ergänzt sind nur zwei fehlende Leerzeichen und ein Semikolon an der Stelle eines Zeilenwechsels.
- Neun Fragentexte kommen mehrfach vor, jeweils mit anderen Antworten.
- Prüfung: 4 × 15 Fragen, 120 Minuten, 45 richtig, keine Mindestzahl je Fachgebiet (Fischerprüfungsordnung, Bundesportal). Dazu kommt ein mündlicher Teil, den die App nicht abbildet.
- Vergleich mit dem Recht vom Dezember 2026, auf Wunsch des Users: Keine Lösung zu Gesetzeskunde, Schonzeiten, Mindestmaßen und Fanggeräten ist überholt.
  - Der amtliche Katalog ist am 28.12.2026 noch derselbe, der Text stimmt Zeichen für Zeichen überein.
  - Fischereigesetz: zuletzt geändert am 21. März 2026 (GVBl. LSA S. 104). Friedfischfischereischein ab 8, Fischereischein ab 12 Jahren, kein Jugendfischereischein mehr. Danach fragt der Katalog nicht. Text bei [anwalt24](https://www.anwalt24.de/gesetze/fischg).
  - Fischereiordnung: laut [umweltdigital](https://www.umweltdigital.de/ce/fischereiordnung-des-landes-sachsen-anhalt/vo-norm-complex.html) zuletzt geändert am 6. März 2013. Alle Maße und Schonzeiten des Katalogs stimmen mit [schonzeiten.de](https://schonzeiten.de/schonzeiten-fische-sachsen-anhalt-angeln-mindestmasse/) (1.12.2026) überein.
  - Gs56 fragt nach einer „anzeigepflichtigen“ Fischseuche. Seit dem 11. März 2026 heißt es nach der [Tierseuchenmeldeverordnung](https://www.gesetze-im-internet.de/tierseuchmeldv/BJNR03D0B0026.html) „meldepflichtig“, die Lösung IHN bleibt richtig. Die App zeigt dazu einen Hinweis (`SAXONY_ANHALT_NOTES` in `build.py`).
  - Bundesrecht (Tierschutz-Schlachtverordnung, Tierschutztransportverordnung, Fischseuchenverordnung, Artenschutz, Wasser- und Strafrecht) stimmt ebenfalls mit den Lösungen überein.
  - Gs85 nennt Forst- und Feldkulturen, die in § 17 des Fischereigesetzes nicht stehen, auch nicht in der Fassung von 2017. Die Lösung ist amtlich und bleibt.

## Bayern

- Prüfungsfragen 2026, Stand 11.03.2026, mit amtlichen Lösungen. Der Server gibt das PDF nur im Browser heraus, der User hat es geladen.
- Von 998 Textfragen sind 24 im PDF durchgestrichen (5 rot, 19 blau), eine Erklärung dazu fehlt dort. Viele davon betreffen den Jugendfischereischein und Schonbestimmungen. Die App lässt alle weg, es bleiben 974.
- Alle Zeichen der Textfragen stimmen mit dem Text überein, den `pdftotext` liefert, es fehlt keins.
- Die Texte sind laut Landesanstalt frei verfügbar, die Bilder geschützt. Alle 23 gültigen Fragen zu Fischarten haben freie Bilder und zählen zum Gebiet Fischkunde, das ist eine Annahme. Fragen zu Insektenlarven zählen zu Gewässerkunde, die zu Gerät und Knoten zum Gebiet 4, so ordnet sie der Ausbildungsplan ein.
- Auf Wunsch des Users gibt es zu den 29 gültigen Fragen über Insektenlarven, Angelgerät und Knoten eigene Zeichnungen (`scripts/drawings/`). Sie sind nach Merkmalen und Knotenanleitungen gezeichnet, nicht nach den geschützten Bildern. Bei Spinner und Spundwandkescher fehlen Drehpfeil und Umgebung mit Absicht, sie würden die Antwort verraten. Der User hat alle Zeichnungen am 28.12.2026 angesehen, sie passen.
- Prüfung: 5 × 12 Fragen, 60 Minuten, höchstens ein Viertel aller Fragen und höchstens die Hälfte je Gebiet falsch (Art. 48 BayFiG, §§ 4 und 8 AVBayFiG). Die Namen der Gebiete stehen im Ausbildungsplan der Landesanstalt vom März 2022.

## Offen

- **Brandenburg:** vom User am 28.12.2026 zurückgestellt. Der Katalog (Stand 1. Januar 2010, 597 gültige Fragen) ist ausgelesen, das Ministerium verlangt aber für jede Weiterverwendung eine Zustimmung.
- Sachsen-Anhalt: Das amtliche Landesrecht (landesrecht.sachsen-anhalt.de) war nicht abrufbar, der Vergleich stützt sich auf Abdrucke. Ohne Beleg blieb Gs89 (Dienstausweis der Fischereiaufseher).
