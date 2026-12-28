import {
  ChartNoAxesColumn,
  ClipboardCheck,
  Ellipsis,
  Fish,
  Layers,
} from "lucide-react";
import { ChooseCatalog } from "./ChooseCatalog";
import { ExamResultView, ExamRun, ExamStart } from "./ExamView";
import { LearnCards, LearnStart } from "./Learn";
import { Credits, More } from "./More";
import {
  PracticeStart,
  SpeciesCards,
  SpeciesList,
  SpeciesTest,
} from "./Practice";
import { PairCards } from "./Pairs";
import { RodView } from "./Rods";
import { StatsView } from "./StatsView";
import { useHash } from "./useHash";
import { useStore, type Store } from "./useStore";

const TABS = [
  { id: "lernen", name: "Lernen", Icon: Layers },
  { id: "pruefung", name: "Prüfung", Icon: ClipboardCheck },
  { id: "praxis", name: "Praxis", Icon: Fish },
  { id: "auswertung", name: "Auswertung", Icon: ChartNoAxesColumn },
  { id: "mehr", name: "Mehr", Icon: Ellipsis },
];

function Page({ route, store }: { route: string; store: Store }) {
  if (store.catalog.practical) {
    if (route.startsWith("praxis/ruten/"))
      return <RodView id={route.slice("praxis/ruten/".length)} />;
    if (route === "praxis/artentest") return <SpeciesTest {...store} />;
  }
  switch (route) {
    case "lernen/karten":
      return <LearnCards {...store} />;
    case "pruefung":
      return <ExamStart {...store} />;
    case "pruefung/laeuft":
      return <ExamRun {...store} />;
    case "pruefung/ergebnis":
      return <ExamResultView {...store} />;
    case "praxis":
    case "praxis/artentest":
      return <PracticeStart {...store} />;
    case "praxis/merkmale":
      return <SpeciesList {...store} />;
    case "praxis/arten":
      return <SpeciesCards {...store} />;
    case "praxis/verwechslung":
      return <PairCards {...store} />;
    case "auswertung":
      return <StatsView {...store} />;
    case "mehr":
      return <More {...store} />;
    case "mehr/bilder":
      return <Credits />;
    default:
      return <LearnStart {...store} />;
  }
}

export function App() {
  const { session, saveFailed, ...actions } = useStore();
  const route = useHash();
  const known = TABS.some((t) => t.id === route.split("/")[0]);
  const tab = known ? route.split("/")[0] : "lernen";
  return (
    <>
      <main>
        {saveFailed && (
          <p className="notice" role="alert">
            Dein Lernstand lässt sich gerade nicht speichern. Vielleicht ist der
            Speicher voll oder du bist im privaten Modus.
          </p>
        )}
        {session ? (
          <Page route={route} store={{ ...session, ...actions }} />
        ) : (
          <ChooseCatalog choose={actions.choose} />
        )}
      </main>
      {session && (
        <nav className="tabs" aria-label="Hauptmenü">
          {TABS.map(({ id, name, Icon }) => (
            <a
              key={id}
              href={`#/${id}`}
              aria-current={id === tab ? "page" : undefined}
            >
              <Icon aria-hidden size={24} />
              {name}
            </a>
          ))}
        </nav>
      )}
    </>
  );
}
