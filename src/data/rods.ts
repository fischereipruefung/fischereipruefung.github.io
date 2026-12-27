// Aufgaben und Punkte nach Anlage 2 der Fischerprüfungsordnung. Die Anlage
// nennt keine Lösungen. Die Zusammenstellungen folgen zwei veröffentlichten
// Lernhilfen (anglerboard.de, Thema 364501, und
// hansguckindienatur.wordpress.com, Juli 2021) und sind nicht amtlich. Wo die
// beiden voneinander abweichen, gelten mehrere Antworten als richtig.

export const PARTS = [
  { id: "rod", name: "Rute", points: 3 },
  { id: "reel", name: "Rolle", points: 3 },
  { id: "line", name: "Schnur", points: 3 },
  { id: "indicator", name: "Bissanzeiger", points: 1 },
  { id: "weight", name: "Beschwerung", points: 1 },
  { id: "leader", name: "Vorfach", points: 3 },
  { id: "swivel", name: "Wirbel", points: 1 },
  { id: "hook", name: "Haken", points: 1 },
  { id: "bait", name: "Köder", points: 1 },
  { id: "landing", name: "Landehilfe", points: 1 },
  { id: "measure", name: "Messen", points: 2 },
  { id: "stun", name: "Betäuben", points: 2 },
  { id: "kill", name: "Töten", points: 2 },
  { id: "gag", name: "Rachensperre", points: 1 },
  { id: "unhook", name: "Haken entfernen", points: 1 },
] as const;

export type PartId = (typeof PARTS)[number]["id"];

export const ORDER_POINTS = 2;
export const MAX_POINTS =
  PARTS.reduce((sum, p) => sum + p.points, 0) + ORDER_POINTS;
export const PASS_POINTS = 25;

/** Richtige Reihenfolge nach dem Bewertungsbogen. */
export const STEPS = [
  "Landen",
  "Messen",
  "Betäuben",
  "Töten",
  "Haken entfernen",
];

const NONE = "Entfällt";
const ON_BAIT = "Entfällt, Haken sitzt am Köder";

export const CHOICES: Record<PartId, string[]> = {
  rod: [
    "Leichte beringte Rute, 4 bis 7 m, Wurfgewicht bis 20 g",
    "Feederrute, etwa 3 m",
    "Beringte Rute, 3,3 bis 3,9 m, Wurfgewicht 20 bis 60 g",
    "Grundrute, 2 bis 2,7 m, Wurfgewicht 40 bis 80 g",
    "Spinnrute, 2,4 bis 3 m, Wurfgewicht 40 bis 80 g",
    "Spinnrute, bis 2,1 m, Wurfgewicht 10 bis 30 g",
    "Fliegenrute, 2,4 bis 2,7 m",
    "Pilkrute, 2 bis 3 m, Wurfgewicht 100 bis 200 g",
    "Brandungsrute, 3,6 bis 5 m, Wurfgewicht 100 bis 250 g",
  ],
  reel: [
    "Kleine Stationärrolle",
    "Mittlere Stationärrolle",
    "Große Stationärrolle",
    "Fliegenrolle",
    "Multirolle",
  ],
  line: [
    "Tragkraft 2 bis 6 kg",
    "Tragkraft 5 bis 6 kg",
    "Tragkraft 9 bis 17 kg",
    "Tragkraft 19 bis 21 kg",
    "Tragkraft 6 bis 14 kg mit Schlagschnur",
    "Schwimmende Fliegenschnur",
    "Sinkende Fliegenschnur",
  ],
  indicator: [
    "Feststellpose, 1 bis 3,5 g",
    "Laufpose, 5 bis 12 g, mit Stopper",
    "Rutenspitze (Wechselspitze)",
    "Glocke",
    NONE,
  ],
  weight: [
    "Bleischrot zum Austarieren",
    "Futterkorb mit Gummiperle",
    "Laufblei mit Gummiperle",
    "Brandungsblei",
    NONE,
  ],
  leader: [
    "Vorfach mit kleinem Haken, schwächer als die Hauptschnur",
    "Vorfach mit großem Haken, schwächer als die Hauptschnur",
    "Stahlvorfach, mindestens 40 cm, etwa 11 kg",
    "Stahlvorfach, mindestens 40 cm, etwa 5 kg",
    "Fliegenvorfach, schwimmend",
    "Fliegenvorfach, sinkend",
    "Brandungsvorfach",
    NONE,
  ],
  swivel: [
    "Kleiner Wirbel",
    "Mittlerer Wirbel",
    "Großer Wirbel",
    "Meereswirbel",
    NONE,
  ],
  hook: [
    "Größe 10 oder kleiner",
    "Größe 6 oder größer",
    "Größe 1/0 oder größer",
    ON_BAIT,
  ],
  bait: [
    "Maden",
    "Mais",
    "Tauwurm",
    "Großer Kunstköder (Blinker, Wobbler)",
    "Kleiner Spinner",
    "Trockenfliege",
    "Nassfliege",
    "Pilker",
    "Wattwurm",
  ],
  landing: ["Unterfangkescher", "Watkescher", "Gaff", NONE],
  measure: ["Maßband", "Augenmaß", "Fischwaage"],
  stun: ["Schlagholz", "Messer", "Stein"],
  kill: ["Messer (Herzstich)", "Schlagholz", "An der Luft liegen lassen"],
  gag: ["Rachensperre", NONE],
  unhook: ["Stabhakenlöser", "Lösezange", "Löseschere"],
};

export interface RodTask {
  id: string;
  title: string;
  target: string;
  /** Je Teil die richtigen Antworten, die erste ist die übliche. */
  accept: Record<PartId, string[]>;
}

const c = (part: PartId, ...index: number[]) =>
  index.map((i) => CHOICES[part][i]);

function task(
  id: string,
  title: string,
  target: string,
  p: Record<Exclude<PartId, "measure" | "stun" | "kill">, number[]>,
): RodTask {
  const accept = {
    measure: c("measure", 0),
    stun: c("stun", 0),
    kill: c("kill", 0),
  } as Record<PartId, string[]>;
  for (const [part, index] of Object.entries(p) as [PartId, number[]][]) {
    accept[part] = c(part, ...index);
  }
  return { id, title, target, accept };
}

export const ROD_TASKS: RodTask[] = [
  task("A1", "Leichte beringte Rute", "Rotauge, Rotfeder, Brassen", {
    rod: [0],
    reel: [0],
    line: [0],
    indicator: [0],
    weight: [0],
    leader: [0],
    swivel: [0],
    hook: [0],
    bait: [0],
    landing: [0],
    gag: [1],
    unhook: [0],
  }),
  task("A2", "Feederrute", "Rotauge, Rotfeder, Brassen", {
    rod: [1],
    reel: [0],
    line: [0],
    indicator: [2],
    weight: [1],
    leader: [0],
    swivel: [0],
    hook: [0],
    bait: [0],
    landing: [0],
    gag: [1],
    unhook: [0],
  }),
  task("A3", "Beringte Rute", "Karpfen", {
    rod: [2],
    reel: [2],
    line: [2],
    indicator: [1],
    weight: [0],
    leader: [1],
    swivel: [2, 1],
    hook: [1],
    bait: [1],
    landing: [0],
    gag: [1],
    unhook: [0],
  }),
  task("A4", "Grundrute", "Aal", {
    rod: [3],
    reel: [2],
    line: [2],
    indicator: [4, 3],
    weight: [2],
    leader: [1],
    swivel: [2, 1],
    hook: [1],
    bait: [2],
    landing: [0],
    gag: [1],
    unhook: [0],
  }),
  task("A5", "Spinnrute", "Hecht", {
    rod: [4],
    reel: [2],
    line: [2],
    indicator: [4],
    weight: [4],
    leader: [2],
    swivel: [2],
    hook: [3],
    bait: [3],
    landing: [0],
    gag: [0],
    unhook: [1],
  }),
  task("A6", "Spinnrute", "Barsch", {
    rod: [5],
    reel: [1],
    line: [1],
    indicator: [4],
    weight: [4],
    leader: [3],
    swivel: [1],
    hook: [3],
    bait: [4],
    landing: [0],
    gag: [0, 1],
    unhook: [1],
  }),
  task("A7", "Fliegenrute, Trockenfliegenfischen", "Forelle", {
    rod: [6],
    reel: [3],
    line: [5],
    indicator: [4],
    weight: [4],
    leader: [4],
    swivel: [4],
    hook: [3],
    bait: [5],
    landing: [1],
    gag: [1],
    unhook: [2],
  }),
  task("A8", "Fliegenrute, Nassfliegenfischen", "Forelle", {
    rod: [6],
    reel: [3],
    line: [6],
    indicator: [4],
    weight: [4],
    leader: [5],
    swivel: [4],
    hook: [3],
    bait: [6],
    landing: [1],
    gag: [1],
    unhook: [2],
  }),
  task("A9", "Pilkrute", "Dorsch", {
    rod: [7],
    reel: [4],
    line: [3],
    indicator: [4],
    weight: [4],
    leader: [7],
    swivel: [3],
    hook: [3, 2],
    bait: [7],
    landing: [2],
    gag: [1, 0],
    unhook: [1],
  }),
  task("A10", "Brandungsrute", "Plattfische", {
    rod: [8],
    reel: [2],
    line: [4],
    indicator: [4, 2],
    weight: [3],
    leader: [6],
    swivel: [3],
    hook: [2],
    bait: [8],
    landing: [3, 0],
    gag: [1],
    unhook: [1],
  }),
];
