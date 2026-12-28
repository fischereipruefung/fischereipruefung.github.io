import { lookalikes } from "@/data/pairs";
import { PICTURED, SPECIES, type Species } from "@/data/species";
import { shuffle, type Random } from "./random";

// § 6 der Fischerprüfungsordnung: mindestens vier von sechs Bildtafeln
export const TEST_SIZE = 6;
export const TEST_PASS = 4;

const EXTRA_CRABS = ["Signalkrebs", "Steinkrebs", "Wollhandkrabbe"];

/**
 * Vier Namen zur Auswahl. Leicht verwechselbare Arten sind immer dabei, die
 * übrigen falschen stammen möglichst aus derselben Gruppe.
 */
export function nameChoices(s: Species, random: Random = Math.random) {
  const others = SPECIES.filter((o) => o.id !== s.id);
  const near = others.filter((o) => o.group === s.group).map((o) => o.name);
  if (s.group === "krebse") near.push(...EXTRA_CRABS);
  const far = others.filter((o) => o.group !== s.group).map((o) => o.name);
  const wrong = [
    ...new Set([
      ...lookalikes(s.id),
      ...shuffle(near, random),
      ...shuffle(far, random),
    ]),
  ].slice(0, 3);
  return shuffle([s.name, ...wrong], random);
}

export const drawTest = (random: Random = Math.random) =>
  shuffle(PICTURED, random).slice(0, TEST_SIZE);
