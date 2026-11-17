import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { decodeEntities } from "./text";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";

/**
 * O Google Notícias entrega links de redirecionamento (news.google.com/rss/articles/...).
 * Este passo pede ao próprio Google o endereço real da matéria.
 * Só o SUCESSO fica guardado (30 dias): se der erro, a função lança exceção, nada é
 * guardado e a próxima atualização tenta de novo.
 */
/** Sucesso fica guardado 30 dias; falha só 5 minutos (para tentar de novo logo). */
const KEEP_LONG = { stale: 86400, revalidate: 86400 * 30, expire: 86400 * 60 };
const KEEP_SHORT = { stale: 60, revalidate: 300, expire: 900 };

type Resolved = { url: string | null; limited: boolean };

async function resolveGoogleNewsUrlCached(id: string): Promise<Resolved> {
  "use cache";
  cacheTag("page-meta");
  try {
    const url = await resolveGoogleNewsUrlRaw(id);
    cacheLife(KEEP_LONG);
    return { url, limited: false };
  } catch (e) {
    cacheLife(KEEP_SHORT);
    return { url: null, limited: e instanceof RateLimited };
  }
}

async function resolveGoogleNewsUrlRaw(id: string): Promise<string> {
  const page = await fetch(`https://news.google.com/articles/${id}`, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(6000) });
  if (page.status === 429) throw new RateLimited();
  const html = await page.text();
  const sg = html.match(/data-n-a-sg="([^"]+)"/)?.[1];
  const ts = html.match(/data-n-a-ts="([^"]+)"/)?.[1];
  if (!sg || !ts) throw new Error("sem assinatura");
  const inner = JSON.stringify([
    "garturlreq",
    [["X", "X", ["X", "X"], null, null, 1, 1, "US:en", null, 1, null, null, null, null, null, 0, 1], "X", "X", 1, [1, 1, 1], 1, 1, null, 0, 0, null, 0],
    id,
    Number(ts),
    sg,
  ]);
  const res = await fetch("https://news.google.com/_/DotsSplashUi/data/batchexecute", {
    method: "POST",
    headers: { "User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
    body: "f.req=" + encodeURIComponent(JSON.stringify([[["Fbv4je", inner]]])),
    signal: AbortSignal.timeout(6000),
  });
  if (res.status === 429) throw new RateLimited();
  const payload = JSON.parse((await res.text()).split("\n\n")[1]);
  const url = JSON.parse(payload[0][2])[1] as string;
  if (!url?.startsWith("http")) throw new Error("sem endereço");
  return url;
}

class RateLimited extends Error {}

/** Freio: se o Google responder "muitas requisições", para de consultá-lo por 15 minutos. */
let googleBlockedUntil = 0;

export async function resolveGoogleNewsUrl(link: string): Promise<string | null> {
  const id = link.split("/articles/")[1]?.split("?")[0];
  if (!id || Date.now() < googleBlockedUntil) return null;
  const r = await resolveGoogleNewsUrlCached(id);
  if (r.limited) googleBlockedUntil = Date.now() + 15 * 60_000;
  return r.url;
}

export type PageMeta = { image: string | null; description: string | null; imageAlt?: string | null };

function metaContent(html: string, names: string[]): string | null {
  for (const name of names) {
    const a = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${name}["'][^>]+content=["']([^"']+)["']`, "i"));
    const b = html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${name}["']`, "i"));
    const v = a?.[1] ?? b?.[1];
    if (v) return decodeEntities(v).trim();
  }
  return null;
}

/**
 * Imagem oficial (og:image / twitter:image) e resumo da matéria, lidos do site de origem.
 * Guardado por 7 dias por endereço. Erros de rede ou do site não são guardados.
 */
async function getPageMetaCached(url: string): Promise<PageMeta> {
  "use cache";
  cacheTag("page-meta");
  try {
    const meta = await readPageMeta(url);
    cacheLife({ stale: 86400, revalidate: 86400 * 7, expire: 86400 * 30 });
    return meta;
  } catch {
    cacheLife(KEEP_SHORT);
    return { image: null, description: null };
  }
}

/**
 * No máximo 2 páginas abertas ao mesmo tempo por site. Sites com Cloudflare (ex.: Diocese de Santos)
 * recusam rajadas de acessos vindas do servidor e a foto da matéria não chega.
 */
const porSite = new Map<string, { ativos: number; fila: (() => void)[] }>();
async function naVez<T>(url: string, fn: () => Promise<T>): Promise<T> {
  const host = new URL(url).hostname;
  const s = porSite.get(host) ?? { ativos: 0, fila: [] };
  porSite.set(host, s);
  if (s.ativos >= 2) await new Promise<void>((ok) => s.fila.push(ok));
  s.ativos++;
  try {
    return await fn();
  } finally {
    s.ativos--;
    s.fila.shift()?.();
  }
}

async function buscarPagina(url: string): Promise<Response> {
  const pedir = () => fetch(url, { headers: { "User-Agent": UA, Accept: "text/html", "Accept-Language": "pt-BR,pt;q=0.9" }, signal: AbortSignal.timeout(8000), redirect: "follow" });
  return naVez(url, async () => {
    let res = await pedir();
    // Recusa momentânea (limite de acessos): espera um pouco e tenta mais uma vez.
    if (res.status === 429 || res.status === 403 || res.status === 503) {
      await new Promise((ok) => setTimeout(ok, 1500));
      res = await pedir();
    }
    return res;
  });
}

async function readPageMeta(url: string): Promise<PageMeta> {
  const res = await buscarPagina(url);
  if (res.status === 404 || res.status === 410) return { image: null, description: null };
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
  // As metatags ficam no <head>: lê só o começo da página.
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let html = "";
  let fim = false;
  while (html.length < 250_000) {
    const { done, value } = await reader.read();
    if (done) {
      fim = true;
      break;
    }
    html += decoder.decode(value, { stream: true });
    if (html.includes("</head>")) break;
  }
  let image = metaContent(html, ["og:image:secure_url", "og:image", "twitter:image", "twitter:image:src"]);
  if (image && !/^https?:/.test(image)) image = new URL(image, url).toString();
  // Ignora logos e imagens genéricas usadas quando a matéria não tem foto própria.
  if (image && GENERICA.test(image)) image = null;
  // Sem imagem de prévia: lê o corpo da matéria e usa a primeira foto real dela.
  if (!image) {
    while (!fim && html.length < 600_000) {
      const { done, value } = await reader.read();
      if (done) break;
      html += decoder.decode(value, { stream: true });
    }
    image = imagemDoConteudo(html, url);
  }
  reader.cancel().catch(() => {});
  const description = metaContent(html, ["og:description", "description", "twitter:description"]);
  const imageAlt = image ? metaContent(html, ["og:image:alt", "twitter:image:alt"]) : null;
  return { image, description, imageAlt };
}

const GENERICA = /logo|default|placeholder|favicon|sem-imagem|Destaque-Home|avatar|gravatar|icon|emoji|sprite|spinner|loading|pixel|blank|banner-topo|\.svg(\?|$)/i;

function absoluta(src: string, base: string): string | null {
  const v = decodeEntities(src).trim();
  if (!v || v.startsWith("data:")) return null;
  try {
    const u = new URL(v, base);
    return /^https?:$/.test(u.protocol) ? u.toString() : null;
  } catch {
    return null;
  }
}

/** Foto real da matéria quando a página não declara imagem de prévia. */
function imagemDoConteudo(html: string, base: string): string | null {
  // 1) Miniatura declarada nos dados estruturados (JSON-LD) da matéria.
  const thumb = html.match(/"thumbnailUrl"\s*:\s*"([^"]+)"/)?.[1] ?? html.match(/"primaryImageOfPage"[^}]*?"url"\s*:\s*"([^"]+)"/)?.[1];
  const t = thumb && absoluta(thumb.replaceAll("\\/", "/"), base);
  if (t && !GENERICA.test(t)) return t;
  // 2) Primeira foto do corpo do texto (depois do <article> ou do conteúdo do post).
  const corpo = html.search(/<article[\s>]|class=["'][^"']*(entry-content|post-content|article-body|content-body|materia)/i);
  const trecho = corpo >= 0 ? html.slice(corpo) : html.slice(Math.max(0, html.indexOf("</head>")));
  for (const m of trecho.matchAll(/<img[^>]*>/gi)) {
    const tag = m[0];
    const src = tag.match(/\s(?:data-lazy-src|data-src|data-original|src)=["']([^"']+)["']/i)?.[1];
    const largura = Number(tag.match(/\swidth=["']?(\d+)/i)?.[1] ?? 0);
    if (!src || (largura && largura < 200)) continue;
    const a = absoluta(src, base);
    if (a && !GENERICA.test(a) && /\.(jpe?g|png|webp|avif)(\?|$)/i.test(a)) return a;
  }
  // 3) Foto do autor do artigo (colunas e artigos de opinião).
  const autor = html.match(/"@type"\s*:\s*"Person"[^}]*?"image"\s*:\s*\{[^}]*?"url"\s*:\s*"([^"]+)"/)?.[1];
  const au = autor && absoluta(autor.replaceAll("\\/", "/"), base);
  return au && !/gravatar|avatar/i.test(au) ? au : null;
}

export function getPageMeta(url: string): Promise<PageMeta> {
  return getPageMetaCached(url);
}

/** Miniaturas (imagem + título) de uma página de listagem WordPress. Atualizado a cada hora. */
export async function getListingThumbs(url: string): Promise<{ image: string; title: string }[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  cacheTag("page-meta");
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return [];
    const html = await res.text();
    const out: { image: string; title: string }[] = [];
    for (const m of html.matchAll(/<img[^>]+>/gi)) {
      const tag = m[0];
      if (!/wp-post-image/.test(tag)) continue;
      const src = tag.match(/\ssrc="([^"]+)"/)?.[1];
      const alt = tag.match(/\salt="([^"]*)"/)?.[1];
      if (src && alt) out.push({ image: src, title: decodeEntities(alt) });
    }
    return out;
  } catch {
    return [];
  }
}
