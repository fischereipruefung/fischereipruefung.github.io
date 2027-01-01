# Impressum und Datenschutz (1.1.2027)

Recherche, keine Rechtsberatung.

## Warum

- **Impressum:** [§ 18 Abs. 1 MStV](https://lxgesetze.de/mstv/18) verlangt Name und Anschrift, sobald ein Angebot nicht rein privat ist. Der [Leitfaden der Medienanstalten](https://medienanstalt-mv.de/download/rechtsgrundlagen/impressum) (Stand Oktober 2026) nennt das „einfaches“ Impressum. Ein Postfach reicht nicht, eine c/o-Anschrift nur, wenn dort zugestellt werden kann.
- **§ 5 DDG** mit mehr Pflichtangaben gilt für geschäftsmäßige Dienste. Ohne Werbung, Affiliate-Links und Einnahmen spricht nichts dafür.
- **Datenschutz:** Die App überträgt nichts und setzt keine Cookies (Code, Build und Live-Seite geprüft). [GitHub Pages speichert aber die IP-Adressen der Besucher](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). Der Satz „Die App sendet keine Daten“ ist deshalb ersetzt.
- **Kein Cookie-Banner:** Der Lernstand im Browser ist für die App unbedingt erforderlich ([§ 25 Abs. 2 Nr. 2 TDDDG](https://www.gesetze-im-internet.de/ttdsg/__25.html)).

## Umsetzung

- `vite/legal.ts` erzeugt `/impressum/` und `/datenschutz/` ohne Skripte, `vite/html.ts` ist das gemeinsame Gerüst mit den Seiten der Bundesländer. Beide Seiten stehen auf `noindex` und nicht in der Sitemap, damit die Anschrift nicht über Suchmaschinen auftaucht.
- Links stehen unter „Mehr“, auf der Auswahl des Bundeslands und am Ende jeder festen Seite.
- Anschrift und E-Mail-Adresse kommen aus den Secrets `IMPRESSUM_ANSCHRIFT` und `IMPRESSUM_EMAIL`. Fehlen sie, bricht der Build auf GitHub ab, und die alte Fassung bleibt online.

## Offen

- Ob der Betreiber für GitHubs Protokolle mitverantwortlich ist, ist nicht geklärt. Das [BayLDA](https://www.lda.bayern.de/media/FAQ_Hosting_keine_Auftragsverarbeitung.pdf) sah 2018 im Hosting statischer Seiten keine Auftragsverarbeitung.
- GitHub nennt keine feste Speicherdauer für die IP-Adressen.
- Der Digitale-Medien-Staatsvertrag ist erst ein Entwurf. Tritt er in Kraft, § 18 MStV neu prüfen. Dasselbe gilt für das Data Privacy Framework, gegen das ein Rechtsmittel beim EuGH läuft (C-703/25 P).
