# Verwechslungspaare und Wartung (28.12.2026)

## Veröffentlichung

Anfangs veröffentlichte GitHub neben dem eigenen Ablauf auch den rohen Quellcode. Kam der zuletzt an, startete die App nicht. Der User hat Pages auf „GitHub Actions“ gestellt, seitdem läuft nur noch `pages.yml`.

## Erläuterung zu B 14

Auf Wunsch des Users ergänzt (af4141c). Schleie und Nase sind ebenfalls Karpfenartige, falsch sind die Antworten b und c nur wegen Zander und Quappe.

## Verwechslungspaare

30 Fragen zu acht Gruppen in `src/data/pairs.ts` (f221ff1, 25876b4), mit Bildvergleich nach jeder Antwort und eigener Auswertung. Beim Artenlernen und im Artentest stehen verwechselbare Arten jetzt gemeinsam zur Auswahl.

Die Merkmale kamen als Tipps aus einer Websuche und wurden an den Quellen geprüft, die in `pairs.ts` stehen. Abweichungen:

- Alle drei Neunaugen haben sieben Kiemenöffnungen je Seite. Gefragt wird deshalb nach Größe und Färbung. Zur Form der Rückenflossen fand sich kein Beleg.
- Beim Lachs reicht die Maulspalte bis zum hinteren Augenrand, nicht nur bis unter das Auge.

## Fehler und Warnungen

- Lint, Typprüfung, Tests und Build waren ohne Fehler und Warnungen.
- `npm ci` meldete ein veraltetes `glob` 11 und vier mittlere Sicherheitshinweise. Beides kam über `vite-plugin-pwa` und `workbox-build`, also nur aus dem Bauwerkzeug. Ein Eintrag unter `overrides` in `package.json` hebt `glob` auf Version 15. Die Liste der Offline-Dateien ist danach unverändert.

## Versionsnummer

Dem User fiel auf, dass die App immer 0.1.0 anzeigte. Seitdem gilt die Regel aus CLAUDE.md, und `scripts/check-version.mjs` bricht den Lauf auf GitHub ab, wenn die App geändert wurde, die Nummer aber nicht. Rückwirkend entspricht der Stand vom 27.12. mit allen Bildern der 1.0.0 und die ersten Verwechslungspaare der 1.1.0. Angezeigt wird erstmals 1.2.0, mit allen acht Gruppen.

## Offen

- `actions/deploy-pages@v5` meldet im Protokoll eine Node-Warnung zu `punycode`. Sie steckt in der Aktion von GitHub und lässt sich hier nicht beheben.
- `actions/checkout` gibt einen Git-Hinweis zum Namen des Standardzweigs aus. Er hat keine Folgen.
- Der Eintrag unter `overrides` kann weg, sobald `workbox-build` selbst ein neueres `glob` verlangt.
