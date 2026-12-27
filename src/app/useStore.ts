import { useCallback, useEffect, useRef, useState } from "react";
import { loadState, STORAGE_KEY, type AppState } from "@/core/store";

export type Update = (change: (s: AppState) => AppState) => void;

export interface Store {
  state: AppState;
  update: Update;
  /** true, wenn der Browser den Lernstand nicht speichern konnte. */
  saveFailed: boolean;
}

/** Lernstand im localStorage. Andere offene Tabs bekommen Änderungen mit. */
export function useStore(): Store {
  const [state, setState] = useState(() => loadState(localStorage));
  const [saveFailed, setSaveFailed] = useState(false);
  const latest = useRef(state);

  const update = useCallback<Update>((change) => {
    latest.current = change(latest.current);
    setState(latest.current);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(latest.current));
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY && e.key !== null) return;
      latest.current = loadState(localStorage);
      setState(latest.current);
    };
    window.addEventListener("storage", onStorage);
    // Bittet den Browser, den Speicher nicht von selbst zu leeren
    void navigator.storage?.persist?.();
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return { state, update, saveFailed };
}
