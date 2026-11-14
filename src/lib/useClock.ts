"use client";

import { useSyncExternalStore } from "react";

/**
 * Relógio compartilhado: um único timer para o portal inteiro.
 * No servidor (e na hidratação) devolve null, então o HTML não depende da hora de geração.
 */
let now = 0;
let timer: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      listeners.forEach((l) => l());
    }, 30000);
  }
  return () => {
    listeners.delete(cb);
    if (!listeners.size && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

export function useClock(): Date | null {
  const t = useSyncExternalStore(
    subscribe,
    () => now || (now = Date.now()),
    () => 0,
  );
  return t ? new Date(t) : null;
}
