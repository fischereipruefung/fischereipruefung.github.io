import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { answerCard, deckProgress, nextCard, restart } from "@/core/deck";
import { drawTest, nameChoices, TEST_PASS, TEST_SIZE } from "@/core/species";
import { addAnswer } from "@/core/stats";
import type { AppState } from "@/core/store";
import { PAIR_QUESTIONS } from "@/data/pairs";
import { ROD_TASKS } from "@/data/rods";
import { PICTURED, SPECIES, SPECIES_BY_ID, type Species } from "@/data/species";
import { Back, ChoiceCard, Picture, Waterline } from "./parts";
import type { Store } from "./useStore";

const IDS = PICTURED.map((s) => s.id);

export function PracticeStart({ catalog, state }: Store) {
  const p = deckProgress(state.species, IDS);
  return (
    <>
      <h1>{catalog.practical ? "Praktischer Teil" : "Artenkunde"}</h1>
      <p className="muted">{catalog.name}</p>
      <h2>Fischarten</h2>
      <p>
        {catalog.practical
          ? `In der Prüfung musst du ${TEST_PASS} von ${TEST_SIZE} Bildtafeln erkennen.`
          : "Die Prüfung ist hier nur schriftlich. Mit den Bildern lernst du, die Arten auseinanderzuhalten."}
      </p>
      {PICTURED.length < TEST_SIZE ? (
        <p className="notice">
          Die Bilder der {SPECIES.length} Arten fehlen noch. Bis dahin kannst du
          hier die Merkmale nachlesen.
        </p>
      ) : (
        <>
          <Waterline done={p.done} total={p.total} label="Arten geschafft" />
          <p className="muted small">
            {p.done} von {p.total} Arten geschafft.
            {catalog.practical &&
              " Die Bilder hier sind andere als in der Prüfung."}
          </p>
          {PICTURED.length < SPECIES.length && (
            <p className="notice">
              Noch ohne Bild:{" "}
              {SPECIES.filter((x) => !x.image)
                .map((x) => x.name)
                .join(", ")}
              .
            </p>
          )}
          <div className="stack">
            <a className="button primary" href="#/praxis/arten">
              Arten lernen
            </a>
            {catalog.practical && (
              <a className="button" href="#/praxis/artentest">
                Artentest mit {TEST_SIZE} Bildern
              </a>
            )}
          </div>
          <h3>Verwechslungspaare</h3>
          <p>
            {PAIR_QUESTIONS.length} Fragen zu Merkmalen, die ähnliche Arten
            unterscheiden. Nach der Antwort siehst du die Arten im Vergleich.
          </p>
          <a className="button" href="#/praxis/verwechslung">
            Verwechslungspaare üben
          </a>
        </>
      )}
      <ul className="list links">
        <li>
          <a href="#/praxis/merkmale">
            <span className="grow">Alle Arten und ihre Merkmale</span>
            <ChevronRight aria-hidden />
          </a>
        </li>
      </ul>
      {catalog.practical && <RodTasks />}
    </>
  );
}

function RodTasks() {
  return (
    <>
      <h2>Rutenbau</h2>
      <p>Stelle zu einer der zehn Aufgaben Gerät und Zubehör zusammen.</p>
      <ul className="list links">
        {ROD_TASKS.map((t) => (
          <li key={t.id}>
            <a href={`#/praxis/ruten/${t.id}`}>
              <span className="nr">{t.id.replace("A", "A ")}</span>
              <span className="grow">
                {t.title}
                <span className="muted small block">{t.target}</span>
              </span>
              <ChevronRight aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

export function SpeciesList({ catalog }: Store) {
  return (
    <>
      <Back to="praxis">Praxis</Back>
      <h1>Arten und ihre Merkmale</h1>
      <p>
        {catalog.practical
          ? `Diese ${SPECIES.length} Arten können in der Prüfung vorkommen.`
          : `Diese ${SPECIES.length} Arten gehören zur Prüfung in Nordrhein-Westfalen und dienen hier zur Übung.`}
      </p>
      <ul className="review">
        {SPECIES.map((s) => (
          <li key={s.id} className="card">
            <Picture id={s.id} />
            <SpeciesNote species={s} />
          </li>
        ))}
      </ul>
    </>
  );
}

interface Current {
  species: Species;
  options: string[];
  picked: number | null;
}

const show = (species: Species): Current => ({
  species,
  options: nameChoices(species),
  picked: null,
});

function SpeciesNote({ species }: { species: Species }) {
  return (
    <p>
      <b>{species.name}</b> (<i>{species.latin}</i>): {species.hint}
    </p>
  );
}

const draw = (s: AppState) => {
  const id = nextCard(s.species, IDS);
  return id ? show(SPECIES_BY_ID.get(id)!) : null;
};

const record = (s: AppState, id: string, right: boolean): AppState => ({
  ...s,
  speciesStats: addAnswer(s.speciesStats, id, right),
});

export function SpeciesCards({ state, update }: Store) {
  const [current, setCurrent] = useState(() => draw(state));
  const p = deckProgress(state.species, IDS);
  if (!current)
    return (
      <>
        <Back to="praxis">Praxis</Back>
        <h1>Alle Arten erkannt</h1>
        <p>Im neuen Durchgang kommen alle {IDS.length} Arten wieder.</p>
        <button
          type="button"
          className="button primary"
          onClick={() => {
            const species = restart(state.species, IDS);
            update((s) => ({ ...s, species: restart(s.species, IDS) }));
            setCurrent(draw({ ...state, species }));
          }}
        >
          Neuen Durchgang starten
        </button>
      </>
    );
  const { species, options, picked } = current;
  return (
    <>
      <Back to="praxis">Praxis</Back>
      <Waterline done={p.done} total={p.total} label="Arten geschafft" />
      <p className="muted small">
        {p.done} von {p.total} geschafft
        {p.retry > 0 && `, ${p.retry} zur Wiederholung`}
      </p>
      <ChoiceCard
        topic="Fischarten"
        question="Welche Art ist das?"
        options={options}
        correct={options.indexOf(species.name)}
        picked={picked}
        onPick={(i) => {
          const right = options[i] === species.name;
          setCurrent({ ...current, picked: i });
          update((s) =>
            record(
              { ...s, species: answerCard(s.species, species.id, right) },
              species.id,
              right,
            ),
          );
        }}
        after={<SpeciesNote species={species} />}
      >
        <Picture id={species.id} />
      </ChoiceCard>
      {picked !== null && (
        <button
          type="button"
          className="button primary sticky"
          onClick={() => setCurrent(draw(state))}
        >
          Nächste Art
        </button>
      )}
    </>
  );
}

export function SpeciesTest({ update }: Store) {
  const [cards, setCards] = useState(() => drawTest().map(show));
  const [at, setAt] = useState(0);
  const right = cards.filter(
    (c) => c.picked !== null && c.options[c.picked] === c.species.name,
  ).length;

  if (at >= cards.length)
    return (
      <>
        <Back to="praxis">Praxis</Back>
        <h1 className={right >= TEST_PASS ? "ok" : "bad"}>
          {right >= TEST_PASS ? "Bestanden" : "Nicht bestanden"}
        </h1>
        <p>
          {right} von {cards.length} Arten erkannt, nötig sind {TEST_PASS}.
        </p>
        <ul className="review">
          {cards.map((c) => (
            <li key={c.species.id} className="card">
              <Picture id={c.species.id} />
              <SpeciesNote species={c.species} />
              {c.options[c.picked!] !== c.species.name && (
                <p>
                  <b className="bad">Deine Antwort:</b> {c.options[c.picked!]}
                </p>
              )}
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="button primary"
          onClick={() => {
            setCards(drawTest().map(show));
            setAt(0);
          }}
        >
          Neuer Test
        </button>
      </>
    );

  const c = cards[at];
  return (
    <>
      <Back to="praxis">Praxis</Back>
      <article className="card">
        <header>
          <span>Artentest</span>
          <span className="nr">
            {at + 1} von {cards.length}
          </span>
        </header>
        <h1>Welche Art ist das?</h1>
        <Picture id={c.species.id} />
        <div className="options">
          {c.options.map((o, i) => (
            <button
              key={o}
              type="button"
              className="option"
              onClick={() => {
                setCards(
                  cards.map((x, n) => (n === at ? { ...x, picked: i } : x)),
                );
                update((s) => record(s, c.species.id, o === c.species.name));
                setAt(at + 1);
              }}
            >
              <span>{o}</span>
            </button>
          ))}
        </div>
      </article>
    </>
  );
}
