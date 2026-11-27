"use client";

import { useSyncExternalStore } from "react";
import { EVENTO_PROGRAMACAO, versaoProgramacao } from "@/lib/programacao";

/**
 * Relógio para a tela: devolve o instante atual, atualizado a cada `passo` ms.
 * Também redesenha na hora quando chega uma programação nova da rádio (salva no painel).
 * No servidor (e no 1º render) devolve null, para não haver diferença de hidratação.
 */
export function useRelogio(passo = 30_000): Date | null {
  const t = useSyncExternalStore(
    (avisar) => {
      const id = setInterval(avisar, passo);
      window.addEventListener(EVENTO_PROGRAMACAO, avisar);
      return () => {
        clearInterval(id);
        window.removeEventListener(EVENTO_PROGRAMACAO, avisar);
      };
    },
    () => `${Math.floor(Date.now() / passo)}:${versaoProgramacao()}`,
    () => "",
  );
  return t ? new Date(Number(t.split(":")[0]) * passo) : null;
}
