"use client";

import { useCallback, useSyncExternalStore } from "react";

const snapshotCache = new Map<string, { raw: string | null; value: unknown }>();
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  const onStorage = () => callback();
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

export function usePersistentState<T>(
  key: string,
  fallback: T,
): [T, (updater: T | ((prev: T) => T)) => void] {
  const getSnapshot = useCallback((): T => {
    if (typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      const cached = snapshotCache.get(key);
      if (cached && cached.raw === raw) {
        return cached.value as T;
      }
      if (raw === null) {
        snapshotCache.set(key, { raw: null, value: fallback });
        return fallback;
      }
      const parsed = JSON.parse(raw) as T;
      snapshotCache.set(key, { raw, value: parsed });
      return parsed;
    } catch {
      return fallback;
    }
  }, [key, fallback]);

  const value = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => fallback,
  );

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      const current = getSnapshot();
      const next =
        typeof updater === "function"
          ? (updater as (prev: T) => T)(current)
          : updater;
      try {
        const raw = JSON.stringify(next);
        window.localStorage.setItem(key, raw);
        snapshotCache.set(key, { raw, value: next });
      } catch {
        // Ignore storage write errors
      }
      notifyListeners();
    },
    [key, getSnapshot],
  );

  return [value, setValue];
}
