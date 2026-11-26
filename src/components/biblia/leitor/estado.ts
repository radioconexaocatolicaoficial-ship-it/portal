import { useSyncExternalStore } from "react";
import { porSlug } from "./livros";

/** O que o leitor deve abrir: sem capítulo, mostra a escolha de capítulos do livro. */
export type Abertura = { id: number; livro: string; cap: number | null; verso: number | null };

let aberta: Abertura | null = null;
let contador = 0;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());
const assinar = (f: () => void) => {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
};

export function abrirBiblia(livro: string, cap: number | null = null, verso: number | null = null) {
  aberta = { id: ++contador, livro, cap, verso };
  avisar();
}

export function fecharBiblia() {
  aberta = null;
  avisar();
}

export const useAbertura = () =>
  useSyncExternalStore(
    assinar,
    () => aberta,
    () => null,
  );

/** Última leitura: a mesma chave da página /biblia, para as duas continuarem de onde a pessoa parou. */
const CHAVE_POSICAO = "cc-biblia-pos";
const EVENTO = "cc-biblia-pos";

export function salvarPosicao(livro: string, cap: number) {
  try {
    localStorage.setItem(CHAVE_POSICAO, JSON.stringify({ livro, cap }));
    window.dispatchEvent(new Event(EVENTO));
  } catch {
    /* navegação privada */
  }
}

const assinarPosicao = (f: () => void) => {
  window.addEventListener("storage", f);
  window.addEventListener(EVENTO, f);
  return () => {
    window.removeEventListener("storage", f);
    window.removeEventListener(EVENTO, f);
  };
};
const lerPosicao = () => {
  try {
    return localStorage.getItem(CHAVE_POSICAO);
  } catch {
    return null;
  }
};

export function useUltimaLeitura() {
  const bruto = useSyncExternalStore(assinarPosicao, lerPosicao, () => null);
  if (!bruto) return null;
  try {
    const p = JSON.parse(bruto) as { livro: string; cap: number };
    const livro = porSlug.get(p.livro);
    return livro ? { livro, cap: Math.min(Math.max(1, p.cap), livro.capitulos) } : null;
  } catch {
    return null;
  }
}
