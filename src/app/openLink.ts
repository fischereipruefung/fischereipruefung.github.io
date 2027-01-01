import { CHOICE_KEY } from "@/core/store";
import { CATALOGS } from "@/data/catalog";

/**
 * Die Seiten der Bundesländer verweisen mit „#/bundesland/bayern“ auf die App.
 * Wählt das Land aus und öffnet die Lernkarten. Lernstände bleiben erhalten.
 */
export function openLink() {
  const slug = /^#\/bundesland\/(.+)$/.exec(window.location.hash)?.[1];
  if (!slug) return;
  const catalog = CATALOGS.find((c) => c.slug === slug);
  try {
    if (catalog) localStorage.setItem(CHOICE_KEY, catalog.id);
  } catch {
    // Ohne Speicher fragt die App selbst nach dem Bundesland
  }
  window.history.replaceState(null, "", "/#/lernen");
}
