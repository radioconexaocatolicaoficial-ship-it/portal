import "server-only";
import { XMLParser } from "fast-xml-parser";
import { cacheLife } from "next/cache";

/**
 * Busca de notícias por termo no Bing Notícias (vale para qualquer diocese, cidade ou país).
 * O link já é o da matéria (sem redirecionamento), então a foto original vem da própria página.
 */
export type Achada = { id: string; titulo: string; resumo: string; link: string; fonte: string; data: string };

const parser = new XMLParser({ ignoreAttributes: false, parseTagValue: false, trimValues: true });
const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decodificar = (s: string) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&(\w+);/g, (m, n) => ENTIDADES[n] ?? m);
const semAcento = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
const texto = (v: unknown) => (typeof v === "string" ? v : v && typeof v === "object" && "#text" in v ? String((v as Record<string, unknown>)["#text"]) : "");

function idDe(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return `b${(h >>> 0).toString(36)}`;
}

/**
 * Notícias recentes sobre um termo (até `dias` atrás). `exigir`: palavra que precisa aparecer no título ou no resumo,
 * para não trazer matérias de outro assunto com nome parecido.
 */
export async function buscarNoticias(termo: string, opcoes: { pais?: string; dias?: number; max?: number; exigir?: string } = {}): Promise<Achada[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 1800, expire: 86_400 });
  const { pais = "BR", dias = 120, max = 8, exigir } = opcoes;
  try {
    const url = `https://www.bing.com/news/search?format=rss&setlang=pt-BR&cc=${encodeURIComponent(pais)}&q=${encodeURIComponent(termo)}`;
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; PortalConexaoCatolica/1.0)" }, signal: AbortSignal.timeout(9000) });
    if (!res.ok) return [];
    const itens = [res.ok && parser.parse(await res.text())?.rss?.channel?.item].flat().filter(Boolean) as Record<string, unknown>[];
    const limite = Date.now() - dias * 86_400_000;
    const anoMin = new Date(limite).getFullYear();
    const chave = exigir ? semAcento(exigir) : null;
    const vistos = new Set<string>();
    const lista: Achada[] = [];
    for (const it of itens) {
      const titulo = decodificar(texto(it.title)).trim();
      let link = decodificar(texto(it.link));
      try {
        link = new URL(link).searchParams.get("url") ?? link;
      } catch {
        continue;
      }
      const data = new Date(texto(it.pubDate));
      if (!titulo || !/^https?:\/\//.test(link) || Number.isNaN(data.getTime()) || data.getTime() < limite) continue;
      // O Bing às vezes data de hoje uma matéria antiga: o ano no endereço denuncia.
      const anoUrl = Number(link.match(/\/(20\d{2})\/\d{1,2}\//)?.[1]);
      if (anoUrl && anoUrl < anoMin) continue;
      const resumo = decodificar(texto(it.description)).replace(/\s+/g, " ").trim();
      if (chave && !semAcento(`${titulo} ${resumo}`).includes(chave)) continue;
      const k = semAcento(titulo).replace(/[^a-z0-9]+/g, " ").trim();
      if (vistos.has(k)) continue;
      vistos.add(k);
      lista.push({ id: idDe(link), titulo, resumo, link, fonte: decodificar(texto(it["News:Source"])) || new URL(link).hostname.replace(/^www\./, ""), data: data.toISOString() });
    }
    return lista.sort((a, b) => b.data.localeCompare(a.data)).slice(0, max);
  } catch {
    return [];
  }
}
