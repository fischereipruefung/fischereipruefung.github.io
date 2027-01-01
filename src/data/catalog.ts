import by from "./questions/by.json" with { type: "json" };
import he from "./questions/he.json" with { type: "json" };
import nw from "./questions/nw.json" with { type: "json" };
import sh from "./questions/sh.json" with { type: "json" };
import st from "./questions/st.json" with { type: "json" };

export interface Area {
  id: string;
  name: string;
}

export interface Question {
  /** Sachgebiet und Nummer wie im amtlichen Katalog, etwa "A12" oder "1.12". */
  id: string;
  area: string;
  text: string;
  /** Antworten in der Reihenfolge a, b, c des Katalogs. */
  options: string[];
  /** Index der richtigen Antwort in `options`. */
  correct: number;
  /** Bild zur Frage, Schlüssel in `images.json`. */
  image?: string;
  /** Eigene Zeichnung zur Frage, Datei in `public/zeichnungen`. */
  drawing?: string;
  note?: string;
}

/** Regeln der schriftlichen Prüfung. */
export interface ExamRules {
  perArea: number;
  minutes: number;
  passTotal: number;
  /** Fehlt, wenn es je Sachgebiet keine Mindestzahl gibt. */
  passPerArea?: number;
}

interface Source {
  id: string;
  name: string;
  /** Adresse der Seite über die Prüfung, etwa /bayern/ (`vite/pages.ts`). */
  slug: string;
  areas: Area[];
  questions: Question[];
  exam: ExamRules;
  /** Gibt es einen praktischen Prüfungsteil mit Bildtafeln und Rutenbau? */
  practical: boolean;
  /** Herkunft der Fragen und Lösungen, erscheint unter „Mehr“. */
  about: string[];
  links: { text: string; url: string }[];
}

/** Fragen und Prüfungsregeln eines Bundeslands. */
export interface Catalog extends Source {
  id: CatalogId;
  questionById: ReadonlyMap<string, Question>;
}

const SOURCES = [
  {
    id: "by",
    name: "Bayern",
    slug: "bayern",
    areas: [
      { id: "1", name: "Fischkunde" },
      { id: "2", name: "Gewässerkunde" },
      { id: "3", name: "Schutz und Pflege der Fischgewässer, Fischhege" },
      {
        id: "4",
        name: "Fanggeräte, fischereiliche Praxis, Behandlung gefangener Fische",
      },
      { id: "5", name: "Rechtsvorschriften" },
    ],
    questions: by,
    // Art. 48 BayFiG, § 4 Abs. 4 und § 8 Abs. 1 AVBayFiG (Fassung ab 1.6.2025):
    // höchstens ein Viertel aller und die Hälfte je Prüfungsgebiet falsch
    exam: { perArea: 12, minutes: 60, passTotal: 45, passPerArea: 6 },
    practical: false,
    about: [
      `Die ${by.length} Fragen und ihre Lösungen stammen aus den Prüfungsfragen 2026 der Staatlichen Fischerprüfung in Bayern (Bayerische Landesanstalt für Landwirtschaft, Stand 11. März 2026). Im Katalog durchgestrichene Fragen sind nicht dabei.`,
      `Die amtlichen Bilder sind geschützt, die App zeigt deshalb andere als die Prüfung: freie Bilder der Fischarten und eigene Zeichnungen von Insektenlarven, Angelgerät und Knoten. Sieh dir die Originale vor der Prüfung im amtlichen Katalog an.`,
    ],
    links: [
      {
        text: "Prüfungsfragen 2026 (Download-Seite)",
        url: "https://fischerpruefung-online.bayern.de/fprApp/verwaltung/Downloads",
      },
      {
        text: "Verordnung zur Ausführung des Bayerischen Fischereigesetzes",
        url: "https://www.gesetze-bayern.de/Content/Document/BayAVFiG/true",
      },
    ],
  },
  {
    id: "he",
    name: "Hessen",
    slug: "hessen",
    areas: [
      { id: "1", name: "Allgemeine Fischkunde" },
      { id: "2", name: "Gewässerökologie" },
      { id: "3", name: "Rechtskunde" },
      { id: "4", name: "Gerätekunde" },
      { id: "5", name: "Spezielle Fischkunde" },
    ],
    questions: he,
    // § 23 und § 24 der Hessischen Fischereiverordnung vom 14.4.2023, für 2026
    // bestätigt im Amtsblatt 4/2026 des Main-Taunus-Kreises
    exam: { perArea: 12, minutes: 120, passTotal: 45, passPerArea: 9 },
    practical: false,
    about: [
      `Die ${he.length} Fragen und ihre Lösungen stammen aus dem Fragenkatalog des Landes Hessen. Er besteht aus dem bundeseinheitlichen Teil (Stand Oktober 2023) und den landesspezifischen Fragen (Stand April 2024).`,
    ],
    links: [
      {
        text: "Fragenkatalog des Landes Hessen (PDF)",
        url: "https://landwirtschaft.hessen.de/sites/landwirtschaft.hessen.de/files/2025-06/fischerpruefungsfragen_und-antworten_hessen_mit_loesungen.pdf",
      },
      {
        text: "Hessische Fischereiverordnung (PDF)",
        url: "https://rp-kassel.hessen.de/sites/rp-kassel.hessen.de/files/2023-04/HFischV_14.04.2023.pdf",
      },
    ],
  },
  {
    id: "nw",
    name: "Nordrhein-Westfalen",
    slug: "nrw",
    areas: [
      { id: "A", name: "Allgemeine Fischkunde" },
      { id: "B", name: "Spezielle Fischkunde" },
      { id: "C", name: "Gewässerkunde und Fischhege" },
      { id: "D", name: "Natur- und Tierschutz" },
      { id: "E", name: "Gerätekunde" },
      { id: "F", name: "Gesetzeskunde" },
    ],
    questions: nw,
    // § 5 und § 6 der Fischerprüfungsordnung, Fassung vom 3.7.2026
    exam: { perArea: 10, minutes: 60, passTotal: 45, passPerArea: 6 },
    practical: true,
    about: [
      `Die ${nw.length} Fragen stammen aus Anlage 1 der Verordnung über die Fischerprüfung in Nordrhein-Westfalen. Die Fragen F 4, 13, 44, 47 und 52 fehlen, weil sie seit dem 1. Juli 2026 gestrichen sind.`,
      "Der Katalog enthält keine Lösungen. Die Lösungen hier sind mit dem Lösungsschlüssel abgeglichen, die Erklärungen sind nicht amtlich.",
    ],
    links: [
      {
        text: "Verordnung über die Fischerprüfung",
        url: "https://recht.nrw.de/lrgv/rechtsverordnung/03072026-verordnung-ueber-die-fischerpruefung/",
      },
    ],
  },
  {
    id: "st",
    name: "Sachsen-Anhalt",
    slug: "sachsen-anhalt",
    areas: [
      { id: "Fk", name: "Fischkunde" },
      { id: "Gw", name: "Gewässerkunde" },
      { id: "Gs", name: "Gesetzeskunde" },
      { id: "Gr", name: "Gerätekunde" },
    ],
    questions: st,
    // §§ 7, 8 und 11 der Fischerprüfungsordnung, 15 je Fachgebiet laut
    // Leistungsbeschreibung im Bundesportal
    exam: { perArea: 15, minutes: 120, passTotal: 45 },
    practical: false,
    about: [
      `Die ${st.length} Fragen und ihre Lösungen stammen aus dem Fragenkatalog zur Fischerprüfung des Landes Sachsen-Anhalt (Ministerium für Wirtschaft, Tourismus, Landwirtschaft und Forsten, Stand 28. April 2022). Der Wortlaut ist unverändert, die Nummern gibt es nur in dieser App.`,
      "Zur Prüfung gehört auch ein mündlicher Teil, den die App nicht abbildet.",
    ],
    links: [
      {
        text: "Fischerprüfung in Sachsen-Anhalt",
        url: "https://fischerpruefung.sachsen-anhalt.de/",
      },
      {
        text: "Fischerprüfungsordnung",
        url: "https://lexaris.de/book/version/documentflat/head/1313828",
      },
    ],
  },
  {
    id: "sh",
    name: "Schleswig-Holstein",
    slug: "schleswig-holstein",
    areas: [
      { id: "AFk", name: "Allgemeine Fischkunde" },
      { id: "SFk", name: "Spezielle Fischkunde" },
      { id: "GeÖ", name: "Gewässerökologie" },
      { id: "Rk", name: "Rechtskunde" },
      { id: "Gk", name: "Gerätekunde" },
      { id: "LsF", name: "Landesspezifische Fragen" },
    ],
    questions: sh,
    // Übereinstimmend bei drei Kursanbietern (Dezember 2026). LFischG und
    // LFischG-DVO nennen keine Zahlen.
    exam: { perArea: 10, minutes: 90, passTotal: 45, passPerArea: 6 },
    practical: false,
    about: [
      `Die ${sh.length} Fragen stammen aus dem Fragenkatalog des Landes Schleswig-Holstein. Er besteht aus dem bundeseinheitlichen Teil (Stand Oktober 2023) und den landesspezifischen Fragen (Stand Januar 2026).`,
      `Der Katalog enthält keine Lösungen. 382 Fragen stehen wortgleich im Katalog des Landes Hessen, ihre Lösungen sind von dort übernommen. Die übrigen ${sh.length - 382} Lösungen und alle Erklärungen sind nicht amtlich, sondern aus Gesetzestexten, den amtlichen Zeichnungen und Fachwissen abgeleitet.`,
      "Die amtlichen Zeichnungen der Fische sind geschützt. Die App zeigt deshalb zu den 65 Bildfragen andere Bilder als die Prüfung. Sieh dir die Zeichnungen vor der Prüfung im amtlichen Katalog an.",
      "Zeit und Bestehensgrenze der Simulation folgen den Angaben mehrerer Kursanbieter, eine amtliche Quelle dazu fehlt. Seit dem 1. Oktober 2025 musst du vor der Prüfung an einem Praxistag teilnehmen.",
    ],
    links: [
      {
        text: "Fischereischeinprüfung in Schleswig-Holstein",
        url: "https://www.schleswig-holstein.de/DE/fachinhalte/F/fischerei/Startseite_Box_Recht_Infos",
      },
      {
        text: "Fragenkatalog des Landes Schleswig-Holstein (PDF)",
        url: "https://www.schleswig-holstein.de/DE/fachinhalte/F/fischerei/Downloads/pruefungsfragen_fischereischein_neu_ab_2023.pdf?__blob=publicationFile&v=1",
      },
    ],
  },
] as const satisfies Source[];

export type CatalogId = (typeof SOURCES)[number]["id"];

/** Alle Bundesländer, nach Namen sortiert. */
export const CATALOGS: readonly Catalog[] = SOURCES.map((s: Source) => ({
  ...s,
  id: s.id as CatalogId,
  questionById: new Map(s.questions.map((q) => [q.id, q])),
}));

export const findCatalog = (id: unknown) => CATALOGS.find((c) => c.id === id);

export const getCatalog = (id: CatalogId) => findCatalog(id)!;

export const areaIds = (c: Catalog) => c.areas.map((a) => a.id);

export const areaName = (c: Catalog, id: string) =>
  c.areas.find((a) => a.id === id)!.name;

/** Kartennummern der gewählten Sachgebiete, ohne Auswahl alle. */
export const questionIds = (c: Catalog, areas = areaIds(c)) =>
  c.questions.filter((q) => areas.includes(q.area)).map((q) => q.id);

/** Aus "A12" wird "A 12", "1.12" bleibt. */
export const labelOf = (id: string) => id.replace(/^(\D+)/, "$1 ");
