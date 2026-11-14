import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";

/**
 * Repertório "Músicas para Missa" (importado com autorização por scripts/importar-musicas.mjs para public/musicas/).
 * O calendário e as celebrações são lidos no servidor; letra e cifra de cada música são baixadas pelo app no navegador.
 */
export type DiaCalendario = { data: string; iso: string; t: string; s: string; d: boolean };
export type Secao = { n: string; texto?: string; musicas: [string, string][] };
export type Celebracao = { t: string; data: string; secoes: Secao[] };

const PASTA = path.join(process.cwd(), "public", "musicas");

/** "15/11/2026" -> "2026-11-15" */
export const isoDe = (data: string) => {
  const [d, m, a] = data.split("/");
  return `${a}-${m}-${d}`;
};

export async function getCalendario(): Promise<DiaCalendario[]> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 86400, expire: 86400 * 7 });
  try {
    const bruto = JSON.parse(await readFile(path.join(PASTA, "calendario.json"), "utf8")) as Record<string, { t: string; s: string; d: number }>;
    return Object.entries(bruto)
      .map(([data, v]) => ({ data, iso: isoDe(data), t: v.t, s: v.s, d: Boolean(v.d) }))
      .sort((a, b) => a.iso.localeCompare(b.iso));
  } catch {
    return [];
  }
}

export async function getCelebracao(slug: string): Promise<Celebracao | null> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 86400, expire: 86400 * 7 });
  if (!/^[\w-]+$/.test(slug)) return null;
  try {
    return JSON.parse(await readFile(path.join(PASTA, "dias", `${slug}.json`), "utf8")) as Celebracao;
  } catch {
    return null;
  }
}

/** "a-mesa-santa-que-preparamos" -> "A mesa santa que preparamos" (para o título da página antes de a música carregar). */
export const tituloDoSlug = (slug: string) => {
  const t = slug.replace(/-/g, " ").replace(/\s+\d+$/, "");
  return t.charAt(0).toUpperCase() + t.slice(1);
};
