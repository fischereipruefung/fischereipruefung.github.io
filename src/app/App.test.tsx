import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { answerCard, emptyDeck } from "@/core/deck";
import { CHOICE_KEY, initialState, loadState, storageKey } from "@/core/store";
import { getCatalog } from "@/data/catalog";
import { IMAGES } from "@/data/images";
import { PAIR_QUESTIONS } from "@/data/pairs";
import { SPECIES } from "@/data/species";
import { App } from "./App";
import { openLink } from "./openLink";
import { QuestionPicture } from "./parts";

const NW = getCatalog("nw");
const HE = getCatalog("he");
const SH = getCatalog("sh");
const BY = getCatalog("by");

beforeEach(() => localStorage.setItem(CHOICE_KEY, "nw"));

const go = (hash: string) => {
  window.history.replaceState(null, "", `/#/${hash}`);
  return render(<App />);
};
const saved = (catalog = NW) => loadState(localStorage, catalog);
const current = (catalog = NW) => {
  const text = screen.getByRole("heading", { level: 1 }).textContent;
  return catalog.questions.find((q) => q.text === text)!;
};

it("beantwortet eine Karte, gibt Rückmeldung und speichert", async () => {
  const user = userEvent.setup();
  go("lernen/karten");
  const q = current();
  await user.click(screen.getByRole("button", { name: q.options[q.correct] }));
  expect(screen.getByText("Richtig")).toBeInstanceOf(HTMLElement);
  expect(saved().questionStats[q.id]).toEqual({ right: 1, wrong: 0 });
  await user.click(screen.getByRole("button", { name: "Nächste Frage" }));
  const next = current();
  expect(next.id).not.toBe(q.id);
  await user.click(
    screen.getByRole("button", { name: next.options[(next.correct + 1) % 3] }),
  );
  expect(screen.getByText("Falsch")).toBeInstanceOf(HTMLElement);
  expect(saved().questions.cards[next.id]).toEqual({ due: 12, streak: 0 });
});

it("fragt nur aus den gewählten Sachgebieten", async () => {
  const user = userEvent.setup();
  const view = go("lernen");
  await user.click(screen.getByRole("button", { name: "Keins auswählen" }));
  expect(screen.queryByText("Lernen starten")).toBeNull();
  await user.click(screen.getByRole("checkbox", { name: /Gerätekunde/ }));
  view.unmount();
  go("lernen/karten");
  expect(current().area).toBe("E");
});

it("führt durch die Prüfung bis zum Ergebnis", async () => {
  const user = userEvent.setup();
  go("pruefung");
  await user.click(screen.getByRole("link", { name: "Prüfung starten" }));
  const radio = (await screen.findAllByRole("radio"))[0];
  await user.click(radio);
  expect(saved().exam?.answers[0]).not.toBeNull();
  await user.click(screen.getByRole("button", { name: "Prüfung abgeben" }));
  const dialog = screen.getByRole("dialog");
  expect(dialog.textContent).toContain("59 Fragen sind noch offen");
  await user.click(within(dialog).getByRole("button", { name: "Abgeben" }));
  await screen.findByRole("heading", { name: "Nicht bestanden" });
  expect(saved()).toMatchObject({ exam: null, results: [{ passed: false }] });
});

it("gibt die Prüfung nach 60 Minuten von selbst ab", () => {
  vi.useFakeTimers();
  try {
    const view = go("pruefung");
    act(() => screen.getByRole("link", { name: "Prüfung starten" }).click());
    view.unmount();
    go("pruefung/laeuft");
    act(() => void vi.advanceTimersByTime(59 * 60_000));
    expect(saved().exam).not.toBeNull();
    act(() => void vi.advanceTimersByTime(61_000));
    expect(saved().exam).toBeNull();
    expect(saved().results).toHaveLength(1);
  } finally {
    vi.useRealTimers();
  }
});

it("wertet den Artentest mit sechs Bildern aus", async () => {
  const user = userEvent.setup();
  go("praxis/artentest");
  for (let i = 0; i < 6; i++) {
    const file = screen.getByRole("img").getAttribute("src");
    const s = SPECIES.find((x) => `/arten/${x.image?.file}` === file)!;
    await user.click(screen.getByRole("button", { name: s.name }));
  }
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "Bestanden",
  );
  expect(Object.keys(saved().speciesStats)).toHaveLength(6);
});

it("übt Verwechslungspaare und zeigt danach den Vergleich", async () => {
  const user = userEvent.setup();
  go("praxis/verwechslung");
  const text = screen.getByRole("heading", { level: 1 }).textContent;
  const q = PAIR_QUESTIONS.find((x) => x.text === text)!;
  expect(document.querySelector("figure")).toBeNull();
  await user.click(screen.getByRole("button", { name: q.options[q.correct] }));
  expect(screen.getByText(q.note)).toBeInstanceOf(HTMLElement);
  expect(document.querySelector("figure")).not.toBeNull();
  expect(saved().pairStats[q.id]).toEqual({ right: 1, wrong: 0 });
});

it("nennt unter „Mehr“ die Lizenz des Codes mit Link zu GitHub", () => {
  go("mehr");
  const link = screen.getByRole("link", {
    name: "Code unter MIT-Lizenz auf GitHub",
  });
  expect(link.getAttribute("href")).toBe(
    "https://github.com/fischereipruefung/fischereipruefung.github.io",
  );
});

describe("Impressum und Datenschutz", () => {
  const check = () => {
    for (const [name, href] of [
      ["Impressum", "/impressum/"],
      ["Datenschutzerklärung", "/datenschutz/"],
    ])
      expect(screen.getByRole("link", { name }).getAttribute("href")).toBe(
        href,
      );
  };

  it("stehen unter „Mehr“", () => {
    go("mehr");
    check();
  });

  it("stehen schon vor der Wahl des Bundeslands bereit", () => {
    localStorage.clear();
    render(<App />);
    check();
  });
});

describe("App weiterempfehlen", () => {
  const LINK = "https://fischereipruefung.github.io/";
  const press = async (user: ReturnType<typeof userEvent.setup>) => {
    go("mehr");
    await user.click(
      screen.getByRole("button", { name: "App weiterempfehlen" }),
    );
  };
  afterEach(() => Reflect.deleteProperty(navigator, "share"));

  it("öffnet das Teilen-Menü des Geräts", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", {
      value: share,
      configurable: true,
    });
    await press(userEvent.setup());
    expect(share).toHaveBeenCalledWith(expect.objectContaining({ url: LINK }));
    expect(screen.queryByText(/Link/)).toBeNull();
  });

  it("kopiert den Link, wenn es kein Teilen-Menü gibt", async () => {
    await press(userEvent.setup());
    expect(await screen.findByText(/^Link kopiert/)).toBeInstanceOf(
      HTMLElement,
    );
    expect(await navigator.clipboard.readText()).toBe(LINK);
  });
});

describe("Bundesland", () => {
  it("öffnet über einen Link gleich das richtige Land", () => {
    localStorage.clear();
    window.history.replaceState(null, "", "/#/bundesland/bayern");
    openLink();
    render(<App />);
    expect(screen.getByText("Bayern, 1026 Fragen")).toBeInstanceOf(HTMLElement);
    expect(window.location.hash).toBe("#/lernen");
  });

  it("lässt bei einem unbekannten Link die Auswahl stehen", () => {
    window.history.replaceState(null, "", "/#/bundesland/berlin");
    openLink();
    expect(localStorage.getItem(CHOICE_KEY)).toBe("nw");
  });

  it("fragt beim ersten Start danach und merkt sich die Wahl", async () => {
    localStorage.clear();
    const user = userEvent.setup();
    const view = go("lernen");
    expect(screen.queryByRole("navigation")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Hessen" }));
    expect(screen.getByText("Hessen, 563 Fragen")).toBeInstanceOf(HTMLElement);
    view.unmount();
    go("pruefung");
    expect(screen.getByText(/60 Fragen in 120 Minuten/).textContent).toContain(
      "mindestens 9 je Sachgebiet",
    );
  });

  it("nennt in Sachsen-Anhalt keine Mindestzahl je Sachgebiet", () => {
    localStorage.setItem(CHOICE_KEY, "st");
    go("pruefung");
    const rules = screen.getByText(/60 Fragen in 120 Minuten/).textContent;
    expect(rules).toContain("ab 45 richtigen Antworten.");
    expect(rules).not.toContain("mindestens");
  });

  it("zeigt in Bayern zu Geräten und Knoten eine Zeichnung", () => {
    render(<QuestionPicture question={BY.questionById.get("B4.7")!} />);
    const image = screen.getByRole("img");
    expect(image.getAttribute("src")).toBe("/zeichnungen/clinchknoten.webp");
    expect(image.getAttribute("alt")).toBe("Zeichnung zur Frage");
  });

  it("zeigt in Schleswig-Holstein zu Artenfragen das Bild", () => {
    localStorage.setItem(CHOICE_KEY, "sh");
    localStorage.setItem(
      storageKey("sh"),
      JSON.stringify({ ...initialState(SH), areas: ["SFk"] }),
    );
    go("lernen/karten");
    // Alle Artenfragen haben denselben Text, die Nummer unterscheidet sie
    const label = screen.getByText(/^SFk \d+$/).textContent!;
    const q = SH.questionById.get(label.replace(" ", ""))!;
    const image = screen.getByRole("img");
    expect(image.getAttribute("src")).toBe(`/arten/${IMAGES[q.image!]!.file}`);
    // Der Alternativtext darf die Lösung nicht verraten
    expect(image.getAttribute("alt")).toBe("Abbildung der gesuchten Art");
  });

  it("übernimmt den Lernstand aus der Zeit vor der Auswahl als NRW", () => {
    localStorage.clear();
    const old = {
      ...initialState(NW),
      questions: answerCard(emptyDeck(), "A1", true),
    };
    localStorage.setItem("fischereipruefung", JSON.stringify(old));
    go("lernen");
    expect(screen.getByText("Nordrhein-Westfalen, 354 Fragen")).toBeInstanceOf(
      HTMLElement,
    );
    expect(screen.getByText("1/53")).toBeInstanceOf(HTMLElement);
  });

  it("behält beim Wechsel beide Lernstände", async () => {
    const user = userEvent.setup();
    const answer = async (catalog: typeof NW) => {
      const view = go("lernen/karten");
      const q = current(catalog);
      await user.click(
        screen.getByRole("button", { name: q.options[q.correct] }),
      );
      view.unmount();
      return q.id;
    };
    const inNw = await answer(NW);
    const more = go("mehr");
    const select = screen.getByRole("combobox", { name: "Bundesland" });
    await user.selectOptions(select, "Hessen");
    expect(
      screen.getByText(/aus dem Fragenkatalog des Landes Hessen/),
    ).toBeInstanceOf(HTMLElement);
    more.unmount();
    const inHe = await answer(HE);
    expect(Object.keys(saved(NW).questionStats)).toEqual([inNw]);
    expect(Object.keys(saved(HE).questionStats)).toEqual([inHe]);
  });

  it("zeigt Rutenbau und Artentest nur mit praktischer Prüfung", () => {
    localStorage.setItem(CHOICE_KEY, "he");
    const view = go("praxis/artentest");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Artenkunde",
    );
    expect(screen.queryByText("Rutenbau")).toBeNull();
    expect(screen.queryByText(/Artentest/)).toBeNull();
    view.unmount();
    localStorage.setItem(CHOICE_KEY, "nw");
    go("praxis");
    expect(screen.getByText("Rutenbau")).toBeInstanceOf(HTMLElement);
  });

  it("lädt eine alte Sicherung als NRW und lässt Hessen stehen", async () => {
    const user = userEvent.setup();
    localStorage.setItem(CHOICE_KEY, "he");
    const he = {
      ...initialState(HE),
      questions: answerCard(emptyDeck(), "1.1", true),
    };
    localStorage.setItem(storageKey("he"), JSON.stringify(he));
    go("mehr");
    const file = JSON.stringify({
      app: "fischereipruefung",
      version: 1,
      state: { questionStats: { B2: { right: 3, wrong: 1 } } },
    });
    await user.upload(
      screen.getByLabelText("Sicherung laden"),
      new File([file], "alt.json", { type: "application/json" }),
    );
    const dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toContain("für: Nordrhein-Westfalen.");
    await user.click(within(dialog).getByRole("button", { name: "Ersetzen" }));
    expect(saved(NW).questionStats).toEqual({ B2: { right: 3, wrong: 1 } });
    expect(saved(HE)).toEqual(he);
    expect(localStorage.getItem(CHOICE_KEY)).toBe("nw");
  });
});
