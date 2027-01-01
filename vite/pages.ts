import type { Plugin } from "vite";
import {
  CATALOGS,
  getCatalog,
  type Catalog,
  type CatalogId,
} from "../src/data/catalog.ts";
import { CSP } from "./csp.ts";

/**
 * Je Bundesland eine feste Seite ohne Skripte, etwa /bayern/. Suchmaschinen
 * sehen die App sonst nur als eine einzige Seite. Regeln, Zahlen und Fragen
 * kommen aus `catalog.ts`, damit beides nie auseinanderläuft.
 */

export const SITE = "https://fischereipruefung.github.io";

interface PageText {
  /** Bundesland, wie man danach sucht. */
  land: string;
  /** Name der Prüfung in diesem Land. */
  exam: string;
  /** Beispielfragen ohne Bild, höchstens eine je Sachgebiet. */
  samples: string[];
  /** Weitere Prüfungsteile, soweit sie nicht schon in `about` stehen. */
  extra?: string;
}

export const PAGES: Record<CatalogId, PageText> = {
  by: {
    land: "Bayern",
    exam: "Fischerprüfung",
    samples: ["1.035", "2.042", "3.089", "4.038", "5.102"],
  },
  he: {
    land: "Hessen",
    exam: "Fischerprüfung",
    samples: ["1.18", "2.119", "3.63", "4.30", "5.1"],
  },
  nw: {
    land: "NRW",
    exam: "Fischerprüfung",
    samples: ["A19", "B45", "C2", "D27", "E20", "F50"],
    extra:
      "Dazu kommt der praktische Teil: mindestens 4 von 6 Fischarten am Bild erkennen und eine Angelrute zusammenstellen, mit mindestens 25 von 28 Punkten. Beides kannst du in der App üben.",
  },
  st: {
    land: "Sachsen-Anhalt",
    exam: "Fischerprüfung",
    samples: ["Fk79", "Gw42", "Gs101", "Gr91"],
  },
  sh: {
    land: "Schleswig-Holstein",
    exam: "Fischereischeinprüfung",
    samples: ["AFk61", "GeÖ32", "Rk28", "Gk25", "LsF20"],
  },
};

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
};
const esc = (text: string) => text.replace(/[&<>"]/g, (c) => ENTITIES[c]);

const urlOf = (c: Catalog) => `${SITE}/${c.slug}/`;

function sample(c: Catalog, id: string) {
  const q = c.questionById.get(id)!;
  const area = c.areas.find((a) => a.id === q.area)!;
  // Nach dem Alphabet, weil die richtige Antwort im Katalog von Sachsen-Anhalt
  // immer zuerst steht
  const options = [...q.options].sort((a, b) => a.localeCompare(b, "de"));
  return `
      <article class="card sample">
        <header><span>${esc(area.name)}</span></header>
        <h3>${esc(q.text)}</h3>
        <ul class="bullets">
          ${options.map((o) => `<li>${esc(o)}</li>`).join("\n          ")}
        </ul>
        <details>
          <summary>Lösung zeigen</summary>
          <p><b>${esc(q.options[q.correct])}</b></p>${q.note ? `\n          <p>${esc(q.note)}</p>` : ""}
        </details>
      </article>`;
}

/** Fertige Seite eines Bundeslands. `css` ist die Adresse der Formatvorlage. */
export function renderPage(id: CatalogId, css: string): string {
  const c = getCatalog(id);
  const { land, exam, samples, extra } = PAGES[id];
  const { perArea, minutes, passTotal, passPerArea } = c.exam;
  const size = perArea * c.areas.length;
  const count = c.questions.length;
  const title = `${exam} ${land}: ${count} Fragen kostenlos üben`;
  const description = `Für den Angelschein in ${c.name} lernen: ${count} Fragen als Karteikarten, Prüfungssimulation mit ${size} Fragen in ${minutes} Minuten. Ohne Konto und ohne Werbung.`;
  const start = `<a class="button primary" href="/#/bundesland/${c.slug}">Jetzt für ${esc(land)} üben</a>`;
  return `<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy" content="${CSP}" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${urlOf(c)}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="de_DE" />
    <meta property="og:site_name" content="FischereiPrüfung" />
    <meta property="og:title" content="${esc(`${exam} ${land} kostenlos üben`)}" />
    <meta property="og:description" content="${count} Fragen und Prüfungssimulation, ohne Konto und ohne Werbung." />
    <meta property="og:url" content="${urlOf(c)}" />
    <meta property="og:image" content="${SITE}/vorschaubild.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Karteikarte mit einer Prüfungsfrage, daneben eine Pose auf dem Wasser" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="theme-color" content="#e4edef" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#0c1d23" media="(prefers-color-scheme: dark)" />
    <meta name="apple-mobile-web-app-title" content="FischereiPrüfung" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="icon" href="/favicon.ico" sizes="48x48" />
    <link rel="icon" href="/icon.svg" sizes="any" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="/apple-touch-icon-180x180.png" />
    <link rel="stylesheet" href="${css}" />
  </head>
  <body>
    <main>
      <a class="brand" href="/"><img src="/icon.svg" alt="" width="32" height="32" />FischereiPrüfung</a>
      <h1>${esc(`${exam} ${land} kostenlos üben`)}</h1>
      <p>Lerne mit ${count} Fragen für den Angelschein in ${esc(c.name)}. Die App läuft im Browser von iPhone, Android und Computer, ohne Konto und ohne Werbung. Einmal geladen, funktioniert sie auch am Wasser ohne Netz.</p>
      ${start}
      <h2>So läuft die schriftliche Prüfung</h2>
      <ul class="bullets">
        <li>${size} Fragen in ${minutes} Minuten, ${perArea} aus jedem Sachgebiet</li>
        <li>drei Antworten zur Auswahl, eine davon ist richtig</li>
        <li>bestanden ab ${passTotal} richtigen Antworten${passPerArea ? `, davon mindestens ${passPerArea} je Sachgebiet` : ""}</li>
      </ul>${extra ? `\n      <p>${esc(extra)}</p>` : ""}
      <h2>Sachgebiete</h2>
      <table>
        <thead>
          <tr><th scope="col">Sachgebiet</th><th scope="col">Fragen</th></tr>
        </thead>
        <tbody>
          ${c.areas
            .map(
              (a) =>
                `<tr><th scope="row">${esc(a.name)}</th><td>${c.questions.filter((q) => q.area === a.id).length}</td></tr>`,
            )
            .join("\n          ")}
        </tbody>
      </table>
      <h2>Woher Fragen und Lösungen stammen</h2>
      ${c.about.map((text) => `<p>${esc(text)}</p>`).join("\n      ")}
      <ul class="list links">
        ${c.links.map((l) => `<li><a href="${esc(l.url)}">${esc(l.text)}</a></li>`).join("\n        ")}
      </ul>
      <h2>Beispielfragen</h2>${samples.map((s) => sample(c, s)).join("")}
      <h2>So lernst du mit der App</h2>
      <ul class="bullets">
        <li><b>Karteikarten:</b> Falsch beantwortete Fragen kommen bald wieder, bis sie zweimal in Folge stimmen.</li>
        <li><b>Prüfungssimulation:</b> mit den Regeln und der Zeit für ${esc(c.name)}.</li>
        <li><b>Artenkunde:</b> Fischarten am Bild erkennen und ähnliche Arten unterscheiden.</li>
        <li><b>Auswertung:</b> Du siehst je Sachgebiet, wie viel schon sitzt. Dein Lernstand bleibt auf deinem Gerät.</li>
      </ul>
      ${start}
      <h2>Andere Bundesländer</h2>
      <ul class="list links">
        ${CATALOGS.filter((o) => o.id !== id)
          .map(
            (o) =>
              `<li><a href="/${o.slug}/">${PAGES[o.id].exam} in ${esc(o.name)}</a></li>`,
          )
          .join("\n        ")}
      </ul>
      <p class="muted small">Dies ist kein Angebot einer Behörde oder eines Fischereiverbands.</p>
    </main>
  </body>
</html>
`;
}

export const renderSitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[`${SITE}/`, ...CATALOGS.map(urlOf)].map((url) => `  <url><loc>${url}</loc></url>`).join("\n")}
</urlset>
`;

/** Legt die Seiten und sitemap.xml beim Build an, der Dev-Server zeigt sie auch. */
export function pagesPlugin(): Plugin {
  return {
    name: "fischereipruefung-pages",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const c = CATALOGS.find((c) => req.url === `/${c.slug}/`);
        if (!c) return next();
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(renderPage(c.id, "/src/index.css"));
      });
    },
    generateBundle(_, bundle) {
      const css = Object.keys(bundle).find((f) => f.endsWith(".css"));
      if (!css) this.error("Keine Formatvorlage für die Seiten gefunden");
      for (const c of CATALOGS)
        this.emitFile({
          type: "asset",
          fileName: `${c.slug}/index.html`,
          source: renderPage(c.id, `/${css}`),
        });
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: renderSitemap(),
      });
    },
  };
}
