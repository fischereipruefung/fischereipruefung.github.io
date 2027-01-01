import { esc, htmlPage } from "./html.ts";

/**
 * Impressum (§ 18 Abs. 1 MStV) und Datenschutzerklärung (Art. 13 DSGVO).
 *
 * Anschrift und E-Mail-Adresse stehen nicht im Repo, weil sie sonst für immer
 * im öffentlichen Verlauf blieben. Der Build liest sie aus der Umgebung, auf
 * GitHub kommen sie aus den Secrets IMPRESSUM_ANSCHRIFT und IMPRESSUM_EMAIL.
 */

const NAME = "Dr. Christian Teitzel";

export interface Contact {
  /** Zeilen unter dem Namen, zuletzt Postleitzahl und Ort. */
  address: string[];
  email: string;
}

/** Für Entwicklung und Tests. Auf GitHub bricht der Build stattdessen ab. */
export const PLACEHOLDER: Contact = {
  address: ["Musterweg 1", "12345 Musterstadt"],
  email: "name@example.org",
};

/** `null`, wenn etwas fehlt oder keine vollständige Anschrift ist. */
export function readContact(
  env: Record<string, string | undefined>,
): Contact | null {
  const address = (env.IMPRESSUM_ANSCHRIFT ?? "")
    .split(/[\n,]/)
    .map((line) => line.trim())
    .filter(Boolean);
  const email = (env.IMPRESSUM_EMAIL ?? "").trim();
  const ok =
    address.length >= 2 &&
    /^\d{5} \S/.test(address.at(-1)!) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  return ok ? { address, email } : null;
}

const contactBlock = ({ address, email }: Contact) => `<address>
        ${[NAME, ...address].map(esc).join("<br />\n        ")}<br />
        E-Mail: <a href="mailto:${esc(email)}">${esc(email)}</a>
      </address>`;

function legalPage(title: string, contact: Contact, main: string, css: string) {
  return htmlPage({
    title: `${title} – FischereiPrüfung`,
    head: '<meta name="robots" content="noindex" />',
    css,
    main: `<p><a class="back" href="/#/mehr">Zurück zur App</a></p>
      <h1>${title}</h1>${
        contact === PLACEHOLDER
          ? '\n      <p class="notice">Platzhalter: Die echte Anschrift setzt erst der Build auf GitHub ein.</p>'
          : ""
      }
      ${main}`,
  });
}

export const renderImprint = (contact: Contact, css: string) =>
  legalPage(
    "Impressum",
    contact,
    `<p>Anbieter dieser Website und App nach § 18 Abs. 1 Medienstaatsvertrag:</p>
      ${contactBlock(contact)}
      <p>FischereiPrüfung ist ein privates, kostenloses Angebot ohne Werbung. Es ist kein Angebot einer Behörde oder eines Fischereiverbands.</p>`,
    css,
  );

export const renderPrivacy = (contact: Contact, css: string) =>
  legalPage(
    "Datenschutzerklärung",
    contact,
    `<p>Kurz gesagt: Dein Lernstand bleibt auf deinem Gerät. Es gibt kein Konto, keine Werbung, kein Tracking und keine Cookies. Nur beim Laden der Seite erhält der Hoster GitHub technische Daten wie deine IP-Adresse.</p>
      <h2>Verantwortlich</h2>
      ${contactBlock(contact)}
      <h2>Aufruf der Website</h2>
      <p>Website und App liegen bei GitHub Pages, einem Dienst der GitHub B.V., Prins Bernhardplein 200, 1097 JB Amsterdam, Niederlande, und der GitHub, Inc., USA. Wenn du die Seite öffnest oder die App nach einer neuen Version sucht, erhält GitHub deine IP-Adresse und technische Angaben wie Browser, Uhrzeit und abgerufene Datei. Ohne diese Daten lässt sich die Seite nicht ausliefern.</p>
      <p>GitHub <a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages">speichert die IP-Adresse aus Sicherheitsgründen</a>. Ich habe keinen Zugriff auf diese Protokolle. Wie lange GitHub sie aufbewahrt, gibt GitHub nicht genau an. Mehr dazu steht in der <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">Datenschutzerklärung von GitHub</a>.</p>
      <p>Rechtsgrundlage ist Art. 6 Abs. 1 Buchst. f DSGVO. Das berechtigte Interesse ist, die App sicher und zuverlässig bereitzustellen. Dabei können Daten in die USA gelangen. GitHub ist nach eigenen Angaben nach dem EU-U.S. Data Privacy Framework zertifiziert, für das ein Angemessenheitsbeschluss der EU-Kommission gilt, und nutzt außerdem Standardvertragsklauseln.</p>
      <h2>Speicherung auf deinem Gerät</h2>
      <p>Die App speichert im Browser das gewählte Bundesland, deinen Lernstand und deine Prüfungsergebnisse. Außerdem legt sie ihre eigenen Dateien ab, damit sie ohne Netz funktioniert. Diese Daten werden nicht übertragen, ich kann sie nicht sehen.</p>
      <p>Ohne diese Speicherung könnte die App deinen Fortschritt nicht behalten. Eine Einwilligung ist deshalb nicht nötig (§ 25 Abs. 2 Nr. 2 TDDDG). Den Lernstand löschst du in der App unter „Mehr“, alles zusammen über die Website-Daten deines Browsers.</p>
      <p>Eine Sicherungsdatei entsteht nur, wenn du sie selbst speicherst. Sie bleibt bei dir.</p>
      <h2>Links und Teilen</h2>
      <p>Links führen zu Websites anderer Anbieter, etwa zu Behörden oder Bildquellen. Erst wenn du sie öffnest, erhalten diese Anbieter Daten von dir. „App weiterempfehlen“ öffnet das Teilen-Menü deines Geräts. Ich erfahre nicht, ob und mit wem du teilst.</p>
      <h2>E-Mails an mich</h2>
      <p>Wenn du mir schreibst, nutze ich deine Angaben nur, um dir zu antworten (Art. 6 Abs. 1 Buchst. f DSGVO). Ich lösche sie, sobald dein Anliegen erledigt ist und keine gesetzliche Pflicht zur Aufbewahrung besteht.</p>
      <h2>Deine Rechte</h2>
      <p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit (Art. 15 bis 18 und 20 DSGVO).</p>
      <p><b>Du kannst der Verarbeitung aus Gründen, die sich aus deiner besonderen Situation ergeben, jederzeit widersprechen (Art. 21 DSGVO).</b></p>
      <p>Außerdem kannst du dich bei einer Datenschutzaufsichtsbehörde beschweren (Art. 77 DSGVO), zum Beispiel bei der deines Bundeslands.</p>
      <p>Automatisierte Entscheidungen oder Profilbildung gibt es nicht.</p>
      <p class="muted small">Stand: 1. Januar 2027</p>`,
    css,
  );
