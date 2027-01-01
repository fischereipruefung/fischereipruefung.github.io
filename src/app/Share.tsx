import { useState } from "react";
import { Share2 } from "lucide-react";

const LINK = "https://fischereipruefung.github.io/";

/** Öffnet das Teilen-Menü des Geräts, sonst kopiert es den Link. */
async function share(): Promise<string> {
  if (navigator.share) {
    try {
      await navigator.share({
        title: "FischereiPrüfung",
        text: "Mit dieser App kannst du kostenlos für die Fischerprüfung üben:",
        url: LINK,
      });
      return "";
    } catch (e) {
      // Menü ohne Auswahl geschlossen
      if (e instanceof Error && e.name === "AbortError") return "";
    }
  }
  try {
    await navigator.clipboard.writeText(LINK);
    return "Link kopiert. Du kannst ihn jetzt in eine Nachricht einfügen.";
  } catch {
    return `Gib diesen Link weiter: ${LINK}`;
  }
}

export function ShareApp() {
  const [message, setMessage] = useState("");
  return (
    <>
      <h2>Weiterempfehlen</h2>
      <p>Kennst du jemanden, der auch für den Angelschein lernt?</p>
      <button
        type="button"
        className="button"
        onClick={async () => setMessage(await share())}
      >
        <Share2 aria-hidden size={20} /> App weiterempfehlen
      </button>
      <p role="status">{message}</p>
    </>
  );
}
