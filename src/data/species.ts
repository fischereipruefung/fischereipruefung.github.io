import images from "./images.json";

/** Gruppen für ähnliche Namen in der Auswahl. */
type Group =
  | "forellen"
  | "karpfen"
  | "weissfische"
  | "klein"
  | "raub"
  | "meer"
  | "krebse"
  | "lang";

export interface SpeciesImage {
  file: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
}

export interface Species {
  id: string;
  name: string;
  latin: string;
  group: Group;
  /** Woran man die Art erkennt. */
  hint: string;
  image?: SpeciesImage;
}

const IMAGES = images as Record<string, SpeciesImage>;

// Die 49 Arten aus Anlage 3 der Fischerprüfungsordnung
const LIST: [string, string, string, Group, string][] = [
  [
    "bachforelle",
    "Bachforelle",
    "Salmo trutta fario",
    "forellen",
    "Rote Punkte mit hellem Hof, dazu dunkle Punkte. Fettflosse.",
  ],
  [
    "bitterling",
    "Bitterling",
    "Rhodeus sericeus",
    "klein",
    "Klein und hochrückig, blaugrüner Längsstreifen in der hinteren Körperhälfte.",
  ],
  [
    "meerforelle",
    "Meerforelle",
    "Salmo trutta trutta",
    "forellen",
    "Silbrig, viele dunkle Flecken auch unter der Seitenlinie. Kräftiger Schwanzstiel.",
  ],
  [
    "karausche",
    "Karausche",
    "Carassius carassius",
    "karpfen",
    "Hochrückig, ohne Bartfäden, lange, nach außen gewölbte Rückenflosse, goldbraun.",
  ],
  [
    "lachs",
    "Lachs",
    "Salmo salar",
    "forellen",
    "Schlanker Schwanzstiel, wenige dunkle Flecken, kaum welche unter der Seitenlinie.",
  ],
  [
    "giebel",
    "Giebel",
    "Carassius gibelio",
    "karpfen",
    "Ohne Bartfäden wie die Karausche, aber silbrig, mit gerader bis eingebuchteter Rückenflosse.",
  ],
  [
    "regenbogenforelle",
    "Regenbogenforelle",
    "Oncorhynchus mykiss",
    "forellen",
    "Rosa Längsband, viele schwarze Punkte auch auf der Schwanzflosse.",
  ],
  [
    "wildkarpfen",
    "Wildkarpfen",
    "Cyprinus carpio",
    "karpfen",
    "Vier Bartfäden, lang gestreckt, vollständig beschuppt, lange Rückenflosse.",
  ],
  [
    "bachsaibling",
    "Bachsaibling",
    "Salvelinus fontinalis",
    "forellen",
    "Helle, wurmartige Zeichnung auf dem Rücken. Brust-, Bauch- und Afterflosse mit weißem und schwarzem Rand.",
  ],
  [
    "schmerle",
    "Schmerle",
    "Barbatula barbatula",
    "klein",
    "Sechs Bartfäden an der Oberlippe, walzenförmig, braun marmoriert.",
  ],
  [
    "aesche",
    "Äsche",
    "Thymallus thymallus",
    "forellen",
    "Große, fahnenartige Rückenflosse, kleines Maul, Fettflosse.",
  ],
  [
    "schlammpeitzger",
    "Schlammpeitzger",
    "Misgurnus fossilis",
    "lang",
    "Zehn Bartfäden, aalartig lang, helle und dunkle Längsstreifen.",
  ],
  [
    "hecht",
    "Hecht",
    "Esox lucius",
    "raub",
    "Entenschnabelartiges Maul, Rückenflosse weit hinten.",
  ],
  [
    "steinbeisser",
    "Steinbeißer",
    "Cobitis taenia",
    "klein",
    "Reihe dunkler Flecken an der Seite, seitlich abgeflacht, sechs kurze Bartfäden.",
  ],
  [
    "aal",
    "Aal",
    "Anguilla anguilla",
    "lang",
    "Schlangenförmig, durchgehender Flossensaum, keine Bauchflossen.",
  ],
  [
    "wels",
    "Wels",
    "Silurus glanis",
    "raub",
    "Zwei lange und vier kurze Bartfäden, sehr lange Afterflosse, winzige Rückenflosse.",
  ],
  [
    "zaehrte",
    "Zährte",
    "Vimba vimba",
    "weissfische",
    "Vorspringende Nase, unterständiges Maul, lange Afterflosse.",
  ],
  [
    "kessler-grundel",
    "Kessler-Grundel",
    "Ponticola kessleri",
    "klein",
    "Breiter Kopf, Bauchflossen zu einer Haftscheibe verwachsen, zwei Rückenflossen.",
  ],
  [
    "rotauge",
    "Rotauge",
    "Rutilus rutilus",
    "weissfische",
    "Rotes Auge, Rückenflosse beginnt über dem Ansatz der Bauchflossen.",
  ],
  [
    "quappe",
    "Quappe",
    "Lota lota",
    "lang",
    "Ein Bartfaden am Kinn, marmoriert, lange zweite Rückenflosse.",
  ],
  [
    "moderlieschen",
    "Moderlieschen",
    "Leucaspius delineatus",
    "klein",
    "Klein und silbrig, oberständiges Maul, sehr kurze Seitenlinie.",
  ],
  [
    "flussbarsch",
    "Flussbarsch",
    "Perca fluviatilis",
    "raub",
    "Dunkle Querstreifen, schwarzer Fleck am Ende der ersten Rückenflosse, rötliche Bauchflossen.",
  ],
  [
    "hasel",
    "Hasel",
    "Leuciscus leuciscus",
    "weissfische",
    "Schlank, kleines unterständiges Maul, eingebuchteter Rand der Afterflosse.",
  ],
  [
    "zander",
    "Zander",
    "Sander lucioperca",
    "raub",
    "Zwei Rückenflossen, lang gestreckt, Fangzähne, glasige Augen.",
  ],
  [
    "doebel",
    "Döbel",
    "Leuciscus cephalus",
    "weissfische",
    "Breiter Kopf, großes Maul, dunkel gerandete Schuppen, nach außen gewölbte Afterflosse.",
  ],
  [
    "kaulbarsch",
    "Kaulbarsch",
    "Gymnocephalus cernuus",
    "raub",
    "Beide Rückenflossen verwachsen, klein, dunkle Punkte, Dorn am Kiemendeckel.",
  ],
  [
    "aland",
    "Aland",
    "Leuciscus idus",
    "weissfische",
    "Etwas hochrückiger als der Döbel, kleineres Maul, kleinere Schuppen, eingebuchtete Afterflosse.",
  ],
  [
    "muehlkoppe",
    "Mühlkoppe (Groppe)",
    "Cottus gobio",
    "klein",
    "Breiter Kopf, keulenförmig, ohne Schuppen, getrennte Bauchflossen.",
  ],
  [
    "schneider",
    "Schneider",
    "Alburnoides bipunctatus",
    "klein",
    "Seitenlinie oben und unten dunkel eingefasst, wie eine Naht.",
  ],
  [
    "dreistachliger-stichling",
    "Dreistachliger Stichling",
    "Gasterosteus aculeatus",
    "klein",
    "Drei freie Stacheln auf dem Rücken. Männchen zur Laichzeit mit rotem Bauch.",
  ],
  [
    "elritze",
    "Elritze",
    "Phoxinus phoxinus",
    "klein",
    "Klein und rund, dunkle Flecken an den Seiten, sehr kleine Schuppen.",
  ],
  [
    "zwergstichling",
    "Zwergstichling",
    "Pungitius pungitius",
    "klein",
    "Sieben bis zwölf kleine Stacheln auf dem Rücken.",
  ],
  [
    "rotfeder",
    "Rotfeder",
    "Scardinius erythrophthalmus",
    "weissfische",
    "Rote Flossen, oberständiges Maul, Rückenflosse beginnt hinter dem Ansatz der Bauchflossen.",
  ],
  [
    "neunauge",
    "Bach-/Flussneunauge",
    "Lampetra spec.",
    "lang",
    "Aalförmig, sieben runde Kiemenöffnungen, Saugmaul, keine paarigen Flossen.",
  ],
  [
    "schleie",
    "Schleie",
    "Tinca tinca",
    "karpfen",
    "Zwei kurze Bartfäden, olivgrün, sehr kleine Schuppen, abgerundete Flossen.",
  ],
  [
    "rapfen",
    "Rapfen",
    "Aspius aspius",
    "weissfische",
    "Raubfisch unter den Karpfenartigen: großes oberständiges Maul, schlank, tief gegabelte Schwanzflosse.",
  ],
  [
    "nase",
    "Nase",
    "Chondrostoma nasus",
    "weissfische",
    "Vorspringende Schnauze, quer gestelltes unterständiges Maul mit scharfer Lippe.",
  ],
  [
    "makrele",
    "Makrele",
    "Scomber scombrus",
    "meer",
    "Dunkle Wellenlinien auf blaugrünem Rücken, kleine Flössel vor der Schwanzflosse.",
  ],
  [
    "gruendling",
    "Gründling",
    "Gobio gobio",
    "klein",
    "Zwei Bartfäden, dunkle Fleckenreihe an der Seite, unterständiges Maul.",
  ],
  [
    "flunder",
    "Flunder",
    "Platichthys flesus",
    "meer",
    "Plattfisch mit rauen Hautwarzen entlang der Seitenlinie und am Ansatz von Rücken- und Afterflosse.",
  ],
  [
    "barbe",
    "Barbe",
    "Barbus barbus",
    "karpfen",
    "Vier Bartfäden an der Oberlippe, unterständiges Maul, lang gestreckt.",
  ],
  [
    "kabeljau",
    "Kabeljau (Dorsch)",
    "Gadus morhua",
    "meer",
    "Ein Bartfaden am Kinn, drei Rücken- und zwei Afterflossen, helle Seitenlinie.",
  ],
  [
    "ukelei",
    "Ukelei",
    "Alburnus alburnus",
    "weissfische",
    "Schlank, oberständiges Maul, stark silbern, lange Afterflosse.",
  ],
  [
    "nordseeschnaepel",
    "Nordseeschnäpel",
    "Coregonus oxyrinchus",
    "forellen",
    "Nasenartig verlängerte, dunkle Schnauze, Fettflosse, silbrig.",
  ],
  [
    "guester",
    "Güster",
    "Blicca bjoerkna",
    "weissfische",
    "Wie eine kleine Brasse, aber mit großem Auge und rötlichem Ansatz der paarigen Flossen.",
  ],
  [
    "edelkrebs",
    "Edelkrebs",
    "Astacus astacus",
    "krebse",
    "Breite Scheren, Unterseite der Scheren rot, roter Fleck am Scherengelenk.",
  ],
  [
    "brasse",
    "Brasse",
    "Abramis brama",
    "weissfische",
    "Sehr hochrückig, seitlich abgeflacht, lange Afterflosse, vorstülpbares Maul, dunkle Flossen.",
  ],
  [
    "amerikanischer-krebs",
    "Amerikanischer Krebs",
    "Orconectes limosus",
    "krebse",
    "Kamberkrebs: braunrote Querbinden auf dem Hinterleib, Dornen vor der Nackenfurche.",
  ],
  [
    "maifisch",
    "Maifisch",
    "Alosa alosa",
    "meer",
    "Heringsartig, dunkler Fleck hinter dem Kiemendeckel, keine Seitenlinie.",
  ],
];

export const SPECIES: Species[] = LIST.map(
  ([id, name, latin, group, hint]) => ({
    id,
    name,
    latin,
    group,
    hint,
    image: IMAGES[id],
  }),
);

export const SPECIES_BY_ID = new Map(SPECIES.map((s) => [s.id, s]));

/** Arten mit Bild, nur sie kommen in Karten und Test vor. */
export const PICTURED = SPECIES.filter((s) => s.image);
