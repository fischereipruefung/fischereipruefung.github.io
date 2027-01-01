import { PAGES, renderPage, renderSitemap } from "../../vite/pages";
import { MAX_POINTS, PASS_POINTS } from "./rods";
import { CATALOGS } from "./catalog";
import { TEST_PASS, TEST_SIZE } from "@/core/species";

const read = (id: (typeof CATALOGS)[number]["id"]) =>
  new DOMParser().parseFromString(renderPage(id, "/x.css"), "text/html");

describe.each(CATALOGS)("Seite für $name", (c) => {
  const page = read(c.id);

  it("führt in die App und zu den anderen Bundesländern", () => {
    const links = [...page.querySelectorAll("a")].map((a) =>
      a.getAttribute("href"),
    );
    expect(links).toContain(`/#/bundesland/${c.slug}`);
    for (const o of CATALOGS)
      expect(links.includes(`/${o.slug}/`), o.name).toBe(o.id !== c.id);
  });

  it("zeigt Fragen ohne Bild mit der richtigen Lösung", () => {
    const cards = [...page.querySelectorAll(".sample")];
    const questions = PAGES[c.id].samples.map((id) => c.questionById.get(id)!);
    expect(new Set(questions.map((q) => q.area)).size).toBe(questions.length);
    questions.forEach((q, i) => {
      expect(q.image ?? q.drawing, q.id).toBeUndefined();
      expect(cards[i].querySelector("h3")!.textContent).toBe(q.text);
      expect(cards[i].querySelector("details b")!.textContent).toBe(
        q.options[q.correct],
      );
    });
  });

  it("nennt Herkunft, Regeln und die eigene Adresse", () => {
    for (const text of c.about) expect(page.body.textContent).toContain(text);
    expect(page.title).toContain(`${c.questions.length} Fragen`);
    expect(
      page.querySelector("link[rel=canonical]")!.getAttribute("href"),
    ).toBe(`https://fischereipruefung.github.io/${c.slug}/`);
    expect(page.querySelector("script")).toBeNull();
  });
});

it("nennt für NRW dieselben Grenzen wie die App", () => {
  expect(PAGES.nw.extra).toContain(`${TEST_PASS} von ${TEST_SIZE} Fischarten`);
  expect(PAGES.nw.extra).toContain(`${PASS_POINTS} von ${MAX_POINTS} Punkten`);
});

it("nennt in Sachsen-Anhalt keine Mindestzahl je Sachgebiet", () => {
  expect(read("st").body.textContent).not.toContain("davon mindestens");
});

it("führt alle Seiten in der Sitemap auf", () => {
  const urls = [...renderSitemap().matchAll(/<loc>(.+?)<\/loc>/g)];
  expect(urls.map((m) => m[1])).toEqual([
    "https://fischereipruefung.github.io/",
    ...CATALOGS.map((c) => `https://fischereipruefung.github.io/${c.slug}/`),
  ]);
});
