# Auffindbarkeit und Teilen (1.1.2027)

Der User möchte die App öffentlich bekannt machen, sie bleibt dauerhaft kostenlos.

## Seiten für Suchmaschinen

- Die App ist für Google nur eine Seite, weil alles nach dem `#` nicht zählt. Deshalb gibt es je Bundesland eine feste Seite ohne Skripte: `/bayern/`, `/hessen/`, `/nrw/`, `/sachsen-anhalt/`, `/schleswig-holstein/`. `vite/pages.ts` erzeugt sie beim Build, zusammen mit `sitemap.xml`.
- Jede Seite nennt Prüfungsregeln, Sachgebiete mit Fragenzahl, Herkunft der Lösungen und eine Beispielfrage je Sachgebiet. Nur die Artenfragen in Schleswig-Holstein fehlen dort, sie brauchen alle ein Bild.
- Google wertet Regionalseiten, die nur weiterleiten, als [Spam](https://developers.google.com/search/docs/essentials/spam-policies). Die Seiten haben deshalb eigenen Inhalt, und die Startseite verweist auf sie.
- „Jetzt für Bayern üben“ öffnet die App mit `#/bundesland/bayern`. Das Land ist dann schon gewählt, andere Lernstände bleiben.
- Titel und Beschreibung der Startseite enthalten jetzt „Fischerprüfung“ und „Angelschein“. Der [Name der Website](https://developers.google.com/search/docs/appearance/site-names) steht als `WebSite` in `index.html`.
- Der Service Worker liefert die App nur noch unter `/`. Vorher hätte er bei Nutzern der App auch `sitemap.xml` durch die App ersetzt.

## Teilen

- Knopf „App weiterempfehlen“ unter „Mehr“: öffnet das Teilen-Menü des Geräts, ohne ein solches kopiert er den Link.
- Vorschaubild 1200 × 630, 77 KB. WhatsApp verlangt [unter 600 KB](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/). Es wird nicht offline gespeichert.

## Offen

- **Impressum und Datenschutz:** Beides muss auch von den Seiten der Bundesländer aus erreichbar sein (Fußzeile in `vite/pages.ts`).
- **Google Search Console:** Nach dem Veröffentlichen Website anmelden und `sitemap.xml` einreichen. Dafür braucht es das Google-Konto des Users.
- Die Vorschau in WhatsApp lässt sich erst mit der veröffentlichten Seite prüfen.
