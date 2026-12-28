import { SPECIES_BY_ID } from "./species";

// Merkmale geprüft an:
// - Fischereibehörde Sachsen, „Artenkunde verwechselbare Fischarten“
//   (Rotauge/Rotfeder, Brassen/Güster, Döbel/Aland/Hasel, Karausche/Giebel,
//   Nase/Zährte, Schmerlenarten)
// - Blinker, „40 Fische unterscheiden“ (Flossenfarben, Auge)
// - LANUV NRW, LANUV-Info 10, 2011 (Lachs/Meerforelle)
// - Österreichs Fischerei 16, S. 112-116, und LUNG Mecklenburg-Vorpommern,
//   Steckbriefe Bach- und Meerneunauge (Neunaugen)

export interface PairGroup {
  id: string;
  name: string;
  /** Arten, die nach der Antwort nebeneinander zu sehen sind. */
  species: string[];
}

export const PAIR_GROUPS: PairGroup[] = [
  { id: "rot", name: "Rotauge und Rotfeder", species: ["rotauge", "rotfeder"] },
  { id: "bra", name: "Brassen und Güster", species: ["brasse", "guester"] },
  {
    id: "doe",
    name: "Döbel, Aland und Hasel",
    species: ["doebel", "aland", "hasel"],
  },
  {
    id: "for",
    name: "Bachforelle, Meerforelle und Lachs",
    species: ["bachforelle", "meerforelle", "lachs"],
  },
  { id: "kar", name: "Karausche und Giebel", species: ["karausche", "giebel"] },
  { id: "nas", name: "Nase und Zährte", species: ["nase", "zaehrte"] },
  {
    id: "sch",
    name: "Schmerle, Schlammpeitzger und Steinbeißer",
    species: ["schmerle", "schlammpeitzger", "steinbeisser"],
  },
  // Die Prüfung zeigt nur eine gemeinsame Tafel „Bach-/Flussneunauge“
  { id: "neu", name: "Neunaugen", species: ["neunauge"] },
];

export interface PairQuestion {
  id: string;
  group: string;
  text: string;
  options: string[];
  /** Index der richtigen Antwort in `options`. */
  correct: number;
  note: string;
}

const ROT = ["Rotauge", "Rotfeder"];
const BRA = ["Brassen", "Güster"];
const DOE = ["Döbel", "Aland", "Hasel"];
const SALM = ["Lachs", "Meerforelle"];
const KAR = ["Karausche", "Giebel"];
const NAS = ["Nase", "Zährte"];
const SCH = ["Schmerle", "Schlammpeitzger", "Steinbeißer"];
const NEU = ["Bachneunauge", "Flussneunauge", "Meerneunauge"];

const LIST: [string, string, string[], number, string][] = [
  [
    "rot-rueckenflosse",
    "Bei welchem Fisch beginnt die Rückenflosse senkrecht über dem Ansatz der Bauchflossen?",
    ROT,
    0,
    "Bei der Rotfeder sitzt die Rückenflosse deutlich weiter hinten.",
  ],
  [
    "rot-maul",
    "Welcher Fisch hat ein oberständiges Maul?",
    ROT,
    1,
    "Die Rotfeder nimmt Nahrung gern von oben auf. Das Maul des Rotauges ist endständig.",
  ],
  [
    "rot-auge",
    "Welcher Fisch hat eine rote Iris?",
    ROT,
    0,
    "Das Auge der Rotfeder ist messingfarben bis goldgelb.",
  ],
  [
    "rot-bauch",
    "Bei welchem Fisch ist der Bauch zwischen Bauch- und Afterflosse scharf gekielt?",
    ROT,
    1,
    "Beim Rotauge ist die Bauchlinie dort gerundet.",
  ],
  [
    "bra-auge",
    "Welcher Fisch hat ein auffällig großes Auge, dessen Durchmesser mindestens der Maullänge entspricht?",
    BRA,
    1,
    "Beim Brassen ist das Auge kleiner als die Maullänge.",
  ],
  [
    "bra-farbe",
    "Bei welchem Fisch sind Brust- und Bauchflossen rötlich?",
    BRA,
    1,
    "Beim Brassen sind sie grau bis schwärzlich.",
  ],
  [
    "bra-brustflosse",
    "Bei welchem Fisch reichen die angelegten Brustflossen bis zum Ansatz der Bauchflossen?",
    BRA,
    0,
    "Bei der Güster enden sie vorher.",
  ],
  [
    "doe-afterflosse",
    "Welcher Fisch hat eine nach außen gewölbte Afterflosse?",
    DOE,
    0,
    "Bei Aland und Hasel ist der Rand der Afterflosse nach innen gewölbt.",
  ],
  [
    "doe-netz",
    "Welcher Fisch hat große, dunkel umrandete Schuppen, die wie ein Netz wirken?",
    DOE,
    0,
    "Der Döbel hat nur 44 bis 46 Schuppen entlang der Seitenlinie.",
  ],
  [
    "doe-schuppen",
    "Welcher Fisch hat die kleinsten Schuppen?",
    DOE,
    1,
    "Entlang der Seitenlinie hat der Aland 55 bis 60 Schuppen, der Hasel 48 bis 54, der Döbel 44 bis 46.",
  ],
  [
    "doe-koerper",
    "Welcher Fisch hat den höchsten Körper?",
    DOE,
    1,
    "Der Döbel ist fast drehrund, der Hasel schlank.",
  ],
  [
    "doe-maul",
    "Welcher Fisch hat ein kleines, unterständiges Maul?",
    DOE,
    2,
    "Bei Döbel und Aland ist das Maul endständig, beim Döbel dazu auffällig groß.",
  ],
  [
    "for-maulspalte",
    "Bei welchem Fisch reicht die Maulspalte höchstens bis zum hinteren Rand des Auges?",
    SALM,
    0,
    "Bei der Meerforelle reicht sie über das Auge hinaus.",
  ],
  [
    "for-schwanzflosse",
    "Welcher Fisch hat eine eingekerbte Schwanzflosse?",
    SALM,
    0,
    "Bei der Meerforelle schließt die Schwanzflosse gerade ab.",
  ],
  [
    "for-schwanzstiel",
    "Welcher Fisch hat einen langen, schlanken Schwanzstiel?",
    SALM,
    0,
    "Der Schwanzstiel der Meerforelle ist gedrungen.",
  ],
  [
    "for-flecken",
    "Welcher Fisch hat viele schwarze Flecken auch unterhalb der Seitenlinie?",
    SALM,
    1,
    "Beim Lachs liegen die Flecken vor allem oberhalb der Seitenlinie.",
  ],
  [
    "for-punkte",
    "Für welchen Fisch sind rote Punkte mit hellem Hof das ganze Jahr über typisch?",
    ["Bachforelle", ...SALM],
    0,
    "Lachs und Meerforelle sind sonst silbrig und zeigen rote Flecken nur im Laichkleid.",
  ],
  [
    "kar-rueckenflosse",
    "Bei welchem Fisch ist der Rand der Rückenflosse nach außen gewölbt?",
    KAR,
    0,
    "Beim Giebel ist er leicht nach innen gewölbt.",
  ],
  [
    "kar-farbe",
    "Welcher Fisch ist messingfarben bis bronzebraun?",
    KAR,
    0,
    "Der Giebel ist heller und eher silbrig.",
  ],
  [
    "kar-koerper",
    "Welcher Fisch ist gestreckter und ähnelt in der Form einem Karpfen?",
    KAR,
    1,
    "Die Karausche ist gedrungen und hochrückig. Bartfäden haben beide nicht, anders als der Karpfen.",
  ],
  [
    "nas-lippen",
    "Welcher Fisch hat stark verhornte, scharfkantige Lippen?",
    NAS,
    0,
    "Die Lippen der Zährte sind nicht verhornt. Unterständig ist das Maul bei beiden.",
  ],
  [
    "nas-afterflosse",
    "Welcher Fisch hat die längere Afterflosse?",
    NAS,
    1,
    "Die Zährte hat dort 17 bis 20 geteilte Strahlen, die Nase nur 10 bis 12.",
  ],
  [
    "nas-flossen",
    "Welcher Fisch hat rötliche Flossen und eine graue Rückenflosse?",
    NAS,
    0,
    "Bei der Zährte ist die Afterflosse gelblich. Zur Laichzeit haben die Männchen einen orangefarbenen Bauch.",
  ],
  [
    "sch-zehn",
    "Welcher Fisch hat zehn Bartfäden?",
    SCH,
    1,
    "Sechs sitzen am Oberkiefer und vier am Unterkiefer. Schmerle und Steinbeißer haben nur sechs.",
  ],
  [
    "sch-flecken",
    "Welcher Fisch ist sandfarben mit einer Reihe großer dunkler Flecken an der Seite?",
    SCH,
    2,
    "Schmerle und Schlammpeitzger sind graubraun und dunkel gezeichnet.",
  ],
  [
    "sch-koerper",
    "Bei welchem Fisch sind Kopf und Körper seitlich stark zusammengedrückt?",
    SCH,
    2,
    "Die Schmerle ist walzenförmig mit abgeflachtem Kopf, der Schlammpeitzger vorn drehrund.",
  ],
  [
    "sch-schwanzflosse",
    "Welcher Fisch hat eine leicht nach innen eingebuchtete Schwanzflosse?",
    SCH,
    0,
    "Beim Schlammpeitzger ist sie fast halbrund, beim Steinbeißer leicht nach außen gebogen.",
  ],
  [
    "neu-kiemen",
    "Welches Neunauge hat sieben Kiemenöffnungen auf jeder Seite?",
    ["Nur das Bachneunauge", "Nur das Meerneunauge", "Alle drei Arten"],
    2,
    "Bach-, Fluss- und Meerneunauge haben alle sieben. Daran erkennst du ein Neunauge, aber nicht, welches es ist. Mit Auge und Nasenöffnung ergeben sich die neun „Augen“.",
  ],
  [
    "neu-gross",
    "Welches Neunauge ist dunkel marmoriert und wird bis zu 90 cm lang?",
    NEU,
    2,
    "Das Flussneunauge hat einen einfarbigen Rücken und wird etwa 45 cm lang.",
  ],
  [
    "neu-klein",
    "Welches Neunauge bleibt mit höchstens 18 cm am kleinsten?",
    NEU,
    0,
    "In der Färbung gleicht es weitgehend dem Flussneunauge. In der Prüfung stehen beide auf einer gemeinsamen Bildtafel.",
  ],
];

export const PAIR_QUESTIONS: PairQuestion[] = LIST.map(
  ([id, text, options, correct, note]) => ({
    id,
    group: id.slice(0, 3),
    text,
    options,
    correct,
    note,
  }),
);

export const PAIR_BY_ID = new Map(PAIR_QUESTIONS.map((q) => [q.id, q]));

/** Namen der Arten, die leicht mit dieser verwechselt werden. */
export const lookalikes = (id: string) =>
  PAIR_GROUPS.filter((g) => g.species.includes(id))
    .flatMap((g) => g.species)
    .filter((s) => s !== id)
    .map((s) => SPECIES_BY_ID.get(s)!.name);
