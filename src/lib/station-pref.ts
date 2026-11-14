"use client";

import { useSyncExternalStore } from "react";
import type { StationSlug } from "./site";

/** Rádio escolhida pelo ouvinte (São Paulo ou Litoral), lembrada entre visitas. */
const KEY = "cc-station";
const listeners = new Set<() => void>();
let current: StationSlug | null = null;

function read(): StationSlug {
  if (current) return current;
  try {
    const v = localStorage.getItem(KEY);
    current = v === "litoral" ? "litoral" : "sao-paulo";
  } catch {
    current = "sao-paulo";
  }
  return current;
}

export function setStationPref(slug: StationSlug) {
  current = slug;
  try {
    localStorage.setItem(KEY, slug);
  } catch {
    /* navegação privada: vale só nesta visita */
  }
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
