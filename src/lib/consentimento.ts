"use client";

import { useSyncExternalStore } from "react";

/**
 * Escolha de privacidade (LGPD): o que é necessário funciona sempre; conteúdos de terceiros que gravam cookies próprios
 * (YouTube e Google Maps) só carregam sozinhos depois do "Aceitar tudo". Sem escolha = sem consentimento.
 */
export type Escolha = { v: 1; terceiros: boolean; em: string };

const CHAVE = "cc-privacidade";
const MUDOU = "cc-privacidade-mudou";
export const ABRIR_PREFERENCIAS = "cc-privacidade-abrir";

export function lerEscolha(): Escolha | null {
  try {
    const e = JSON.parse(localStorage.getItem(CHAVE) ?? "null") as Escolha | null;
    return e?.v === 1 ? e : null;
  } catch {
    return null;
  }
}

export function salvarEscolha(terceiros: boolean) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ v: 1, terceiros, em: new Date().toISOString() } satisfies Escolha));
  } catch {}
  window.dispatchEvent(new Event(MUDOU));
}

export function abrirPreferencias() {
  window.dispatchEvent(new Event(ABRIR_PREFERENCIAS));
}

function assinar(avisar: () => void) {
  window.addEventListener(MUDOU, avisar);
  window.addEventListener("storage", avisar);
  return () => {
    window.removeEventListener(MUDOU, avisar);
    window.removeEventListener("storage", avisar);
  };
}

/** true só depois do "Aceitar tudo"; no servidor e antes da escolha é false. */
export function useTerceiros(): boolean {
  return useSyncExternalStore(assinar, () => lerEscolha()?.terceiros === true, () => false);
}

/** null no servidor; depois, a escolha salva (ou null se a pessoa ainda não escolheu). */
export function useEscolha(): Escolha | null | undefined {
  const bruto = useSyncExternalStore(assinar, () => localStorage.getItem(CHAVE) ?? "", () => undefined);
  if (bruto === undefined) return undefined;
  return bruto ? lerEscolha() : null;
}
