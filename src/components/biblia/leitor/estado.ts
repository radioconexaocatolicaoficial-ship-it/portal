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

/** Marcador automático: livro, capítulo, versículo e se a pessoa estava lendo ou ouvindo. */
export type Modo = "ler" | "ouvir";
export function salvarPosicao(livro: string, cap: number, verso = 1, modo: Modo = "ler") {
  try {
    const bruto = localStorage.getItem(CHAVE_POSICAO);
    if (bruto === JSON.stringify({ livro, cap, verso, modo, quando: JSON.parse(bruto || "{}").quando })) return;
    localStorage.setItem(CHAVE_POSICAO, JSON.stringify({ livro, cap, verso, modo, quando: Date.now() }));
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
    const p = JSON.parse(bruto) as { livro: string; cap: number; verso?: number; modo?: Modo; quando?: number };
    const livro = porSlug.get(p.livro);
    return livro
      ? { livro, cap: Math.min(Math.max(1, p.cap), livro.capitulos), verso: Math.max(1, p.verso ?? 1), modo: p.modo ?? "ler", quando: p.quando ?? 0 }
      : null;
  } catch {
    return null;
  }
}

/* ---------- Marcações: versículos que a pessoa marcou com uma cor (guardadas no aparelho) ---------- */

export type CorMarca = "amarelo" | "verde" | "azul" | "rosa";
export const CORES_MARCA: { id: CorMarca; nome: string }[] = [
  { id: "amarelo", nome: "Amarelo" },
  { id: "verde", nome: "Verde" },
  { id: "azul", nome: "Azul" },
  { id: "rosa", nome: "Rosa" },
];
export type Marca = { id: string; livro: string; cap: number; versos: number[]; cor: CorMarca; texto: string; quando: number };

const CHAVE_MARCAS = "cc-biblia-marcas";
const EVENTO_MARCAS = "cc-biblia-marcas";
const lerMarcasBruto = () => {
  try {
    return localStorage.getItem(CHAVE_MARCAS) ?? "[]";
  } catch {
    return "[]";
  }
};
const gravarMarcas = (m: Marca[]) => {
  try {
    localStorage.setItem(CHAVE_MARCAS, JSON.stringify(m));
    window.dispatchEvent(new Event(EVENTO_MARCAS));
  } catch {
    /* navegação privada */
  }
};
const lerMarcas = (): Marca[] => {
  try {
    return JSON.parse(lerMarcasBruto()) as Marca[];
  } catch {
    return [];
  }
};
const assinarMarcas = (f: () => void) => {
  window.addEventListener("storage", f);
  window.addEventListener(EVENTO_MARCAS, f);
  return () => {
    window.removeEventListener("storage", f);
    window.removeEventListener(EVENTO_MARCAS, f);
  };
};

/** Todas as marcações, as mais novas primeiro. */
export function useMarcas(): Marca[] {
  const bruto = useSyncExternalStore(assinarMarcas, lerMarcasBruto, () => "[]");
  try {
    return (JSON.parse(bruto) as Marca[]).sort((a, b) => b.quando - a.quando);
  } catch {
    return [];
  }
}

/** Marca os versículos com uma cor (tira marcações antigas desses mesmos versículos). */
export function marcarVersos(livro: string, cap: number, versos: number[], cor: CorMarca, texto: string) {
  const lista = versos.slice().sort((a, b) => a - b);
  const outras = lerMarcas()
    .map((m) => (m.livro === livro && m.cap === cap ? { ...m, versos: m.versos.filter((v) => !lista.includes(v)) } : m))
    .filter((m) => m.versos.length);
  gravarMarcas([...outras, { id: Math.random().toString(36).slice(2, 10), livro, cap, versos: lista, cor, texto: texto.slice(0, 280), quando: Date.now() }]);
}

/** Tira a marcação destes versículos. */
export function desmarcarVersos(livro: string, cap: number, versos: number[]) {
  gravarMarcas(
    lerMarcas()
      .map((m) => (m.livro === livro && m.cap === cap ? { ...m, versos: m.versos.filter((v) => !versos.includes(v)) } : m))
      .filter((m) => m.versos.length),
  );
}

export const apagarMarca = (id: string) => gravarMarcas(lerMarcas().filter((m) => m.id !== id));
