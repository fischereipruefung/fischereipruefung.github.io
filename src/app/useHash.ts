import { useEffect, useState } from "react";

/** Nur <main> rollt, nie das Fenster. */
export const scrollTop = () => document.querySelector("main")?.scrollTo?.(0, 0);

const read = () => window.location.hash.replace(/^#\/?/, "") || "lernen";

/** Aktuelle Seite aus der Adresse, etwa "praxis/ruten/A5". */
export function useHash(): string {
  const [hash, setHash] = useState(read);
  useEffect(() => {
    const onChange = () => {
      setHash(read());
      scrollTop();
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return hash;
}
