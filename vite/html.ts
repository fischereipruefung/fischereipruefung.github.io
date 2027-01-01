import { CSP } from "./csp.ts";

/** Gerüst der festen Seiten neben der App. Sie kommen ohne Skripte aus. */

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
};
export const esc = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ENTITIES[c]);

interface HtmlPage {
  title: string;
  /** Weitere Zeilen für `<head>`, schon maskiert. */
  head: string;
  /** Inhalt von `<main>`, schon maskiert. */
  main: string;
  /** Adresse der Formatvorlage. */
  css: string;
}

export const htmlPage = ({
  title,
  head,
  main,
  css,
}: HtmlPage) => `<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy" content="${CSP}" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>${esc(title)}</title>
    ${head}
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
      ${main}
      <footer>
        <ul class="list links">
          <li><a href="/impressum/">Impressum</a></li>
          <li><a href="/datenschutz/">Datenschutzerklärung</a></li>
        </ul>
      </footer>
    </main>
  </body>
</html>
`;
