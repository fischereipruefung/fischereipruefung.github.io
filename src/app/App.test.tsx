import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { loadState } from "@/core/store";
import { QUESTIONS } from "@/data/catalog";
import { PAIR_QUESTIONS } from "@/data/pairs";
import { SPECIES } from "@/data/species";
import { App } from "./App";

const go = (hash: string) => {
  window.history.replaceState(null, "", `/#/${hash}`);
  return render(<App />);
};
const saved = () => loadState(localStorage);
const current = () => {
  const text = screen.getByRole("heading", { level: 1 }).textContent;
  return QUESTIONS.find((q) => q.text === text)!;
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
