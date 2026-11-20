"use client";

import { useSyncExternalStore } from "react";

/**
 * Relógio para a tela: devolve o instante atual, atualizado a cada `passo` ms.
 * No servidor (e no 1º render) devolve null, para não haver diferença de hidratação.
 */
export function useRelogio(passo = 30_000): Date | null {
  const t = useSyncExternalStore(
    (avisar) => {
      const id = setInterval(avisar, passo);
      return () => clearInterval(id);
    },
    () => Math.floor(Date.now() / passo),
    () => 0,
  );
  return t ? new Date(t * passo) : null;
}
