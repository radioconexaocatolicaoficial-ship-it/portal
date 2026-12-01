"use client";

import { useSyncExternalStore } from "react";
import type { StationSlug } from "./site";

/** Rádio escolhida pelo ouvinte (São Paulo ou Litoral), lembrada entre visitas. */
const listeners = new Set<() => void>();
let current: StationSlug | null = null;

function read(): StationSlug {
  // O portal passou a ter uma só rádio (a Web Rádio de São Paulo); escolhas antigas do Litoral são ignoradas.
  current ??= "sao-paulo";
  return current;
}

export function setStationPref(slug: StationSlug) {
  current = slug;
  listeners.forEach((l) => l());
}

export function useStationPref(): StationSlug {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => "sao-paulo",
  );
}
