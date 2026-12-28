import { useCallback, useEffect, useRef, useState } from "react";
import {
  CHOICE_KEY,
  collectBackup,
  loadChoice,
  loadState,
  storageKey,
  type AppState,
  type Backup,
} from "@/core/store";
import {
  CATALOGS,
  getCatalog,
  type Catalog,
  type CatalogId,
} from "@/data/catalog";

export type Update = (change: (s: AppState) => AppState) => void;

interface Session {
  /** Gewähltes Bundesland. */
  catalog: Catalog;
  /** Lernstand in diesem Bundesland. */
  state: AppState;
}

export interface Store extends Session {
  update: Update;
  /** Wechselt das Bundesland. Die Lernstände bleiben je Land erhalten. */
  choose: (id: CatalogId) => void;
  backup: () => Backup;
  /** Ersetzt die Lernstände der Länder, die in der Sicherung stehen. */
  restore: (backup: Backup) => void;
}

const open = (catalog: Catalog): Session => ({
  catalog,
  state: loadState(localStorage, catalog),
});

/** Lernstand im localStorage. Andere offene Tabs bekommen Änderungen mit. */
export function useStore() {
  const [session, setSession] = useState<Session | null>(() => {
    const catalog = loadChoice(localStorage);
    return catalog ? open(catalog) : null;
  });
  /** true, wenn der Browser den Lernstand nicht speichern konnte. */
  const [saveFailed, setSaveFailed] = useState(false);
  const latest = useRef(session);

  const show = useCallback((next: Session) => {
    latest.current = next;
    setSession(next);
  }, []);

  const save = useCallback((entries: [key: string, value: string][]) => {
    try {
      for (const [key, value] of entries) localStorage.setItem(key, value);
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }, []);

  const update = useCallback<Update>(
    (change) => {
      if (!latest.current) return;
      const { catalog, state } = latest.current;
      const next = change(state);
      show({ catalog, state: next });
      save([[storageKey(catalog.id), JSON.stringify(next)]]);
    },
    [save, show],
  );

  const choose = useCallback(
    (id: CatalogId) => {
      show(open(getCatalog(id)));
      save([[CHOICE_KEY, id]]);
    },
    [save, show],
  );

  const backup = useCallback(() => {
    const { catalog, state } = latest.current!;
    return collectBackup(localStorage, catalog.id, state);
  }, []);

  const restore = useCallback(
    ({ choice, states }: Backup) => {
      show({ catalog: getCatalog(choice), state: states[choice]! });
      save([
        ...CATALOGS.flatMap(({ id }): [string, string][] =>
          states[id] ? [[storageKey(id), JSON.stringify(states[id])]] : [],
        ),
        [CHOICE_KEY, choice],
      ]);
    },
    [save, show],
  );

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (!latest.current) return;
      const { catalog } = latest.current;
      if (e.key === storageKey(catalog.id) || e.key === null)
        show(open(catalog));
    };
    window.addEventListener("storage", onStorage);
    // Bittet den Browser, den Speicher nicht von selbst zu leeren
    void navigator.storage?.persist?.();
    return () => window.removeEventListener("storage", onStorage);
  }, [show]);

  return { session, saveFailed, update, choose, backup, restore };
}
