import {
  PLACEHOLDER,
  readContact,
  renderImprint,
  renderPrivacy,
} from "../../vite/legal";
import { renderPage } from "../../vite/pages";
import { CATALOGS } from "./catalog";

const CONTACT = {
  address: ["c/o Büro <Nord>", "Hafenstraße 1", "12345 Musterstadt"],
  email: "post@example.org",
};
const parse = (html: string) =>
  new DOMParser().parseFromString(html, "text/html");
const hrefs = (page: Document) =>
  [...page.querySelectorAll("a")].map((a) => a.getAttribute("href"));

describe("Anschrift aus der Umgebung", () => {
  const env = {
    IMPRESSUM_ANSCHRIFT: "Hafenstraße 1, 12345 Musterstadt",
    IMPRESSUM_EMAIL: " post@example.org ",
  };

  it("trennt die Zeilen an Kommas und Umbrüchen", () => {
    expect(readContact(env)).toEqual({
      address: ["Hafenstraße 1", "12345 Musterstadt"],
      email: "post@example.org",
    });
    expect(
      readContact({
        ...env,
        IMPRESSUM_ANSCHRIFT: "c/o Büro\nHafenstraße 1\n12345 Musterstadt\n",
      })?.address,
    ).toEqual(["c/o Büro", "Hafenstraße 1", "12345 Musterstadt"]);
  });

  it.each([
    ["nichts gesetzt ist", {}],
    ["die Anschrift fehlt", { ...env, IMPRESSUM_ANSCHRIFT: "" }],
    ["die Postleitzahl fehlt", { ...env, IMPRESSUM_ANSCHRIFT: "Weg 1, Ort" }],
    ["die Straße fehlt", { ...env, IMPRESSUM_ANSCHRIFT: "12345 Ort" }],
    ["die E-Mail-Adresse fehlt", { ...env, IMPRESSUM_EMAIL: undefined }],
    ["die E-Mail-Adresse keine ist", { ...env, IMPRESSUM_EMAIL: "post" }],
  ])("lehnt ab, wenn %s", (_, broken) => {
    expect(readContact(broken)).toBeNull();
  });
});

describe.each([
  ["Impressum", renderImprint],
  ["Datenschutzerklärung", renderPrivacy],
])("%s", (title, render) => {
  const page = parse(render(CONTACT, "/x.css"));

  it("nennt Name, Anschrift und E-Mail-Adresse", () => {
    expect(page.querySelector("h1")!.textContent).toBe(title);
    for (const line of ["Dr. Christian Teitzel", ...CONTACT.address])
      expect(page.querySelector("address")!.textContent).toContain(line);
    expect(hrefs(page)).toContain("mailto:post@example.org");
  });

  it("bleibt aus Suchmaschinen heraus und braucht keine Skripte", () => {
    expect(
      page.querySelector("meta[name=robots]")!.getAttribute("content"),
    ).toBe("noindex");
    expect(page.querySelector("script")).toBeNull();
  });

  it("führt zurück in die App", () => {
    expect(hrefs(page)).toContain("/#/mehr");
  });

  it("macht den Platzhalter kenntlich", () => {
    expect(page.querySelector(".notice")).toBeNull();
    expect(
      parse(render(PLACEHOLDER, "/x.css")).querySelector(".notice"),
    ).not.toBeNull();
  });
});

it("verlinkt beides auf jeder Seite der Bundesländer", () => {
  for (const c of CATALOGS)
    expect(hrefs(parse(renderPage(c.id, "/x.css"))), c.name).toEqual(
      expect.arrayContaining(["/impressum/", "/datenschutz/"]),
    );
});
