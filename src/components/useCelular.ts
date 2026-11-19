"use client";

import { useSyncExternalStore } from "react";

/** Mesma largura do CSS do celular (celular.css): telas abaixo de 48rem (768px). */
export const CONSULTA_CELULAR = "(width < 48rem)";

const assinar = (avisar: () => void) => {
  const m = matchMedia(CONSULTA_CELULAR);
  m.addEventListener("change", avisar);
  return () => m.removeEventListener("change", avisar);
};

/** true no celular. No servidor é false: o que depende disso deve já estar certo pelo CSS antes do JS. */
export function useCelular() {
  return useSyncExternalStore(
    assinar,
    () => matchMedia(CONSULTA_CELULAR).matches,
    () => false,
  );
}
