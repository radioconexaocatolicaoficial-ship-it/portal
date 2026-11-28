import "server-only";
import { XMLParser } from "fast-xml-parser";
import { cacheLife } from "next/cache";
import { buscarNoticias } from "./busca-noticias";
import type { Diocese } from "./dioceses";
import { decodeEntities } from "./text";

/**
 * Site oficial de uma diocese e as notícias publicadas nele, lidas direto da fonte.
 * O site vem da lista (Wikidata) e é conferido na internet; fora do ar, procura o endereço novo.
 */
export type NoticiaSite = { id: string; titulo: string; resumo: string; link: string; foto: string | null; data: string | null };

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";
const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_", parseTagValue: false, trimValues: true });
const semAcento = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
const semTags = (s: string) => decodeEntities(s.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const texto = (v: unknown): string => (typeof v === "string" ? v : v && typeof v === "object" && "#text" in v ? String((v as Record<string, unknown>)["#text"]) : "");
const absoluta = (u: string | undefined | null, base: string) => {
  if (!u) return null;
  try {
    const x = new URL(decodeEntities(u).trim(), base);
    return /^https?:$/.test(x.protocol) ? x.toString() : null;
  } catch {
    return null;
  }
};
function idDe(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return `s${(h >>> 0).toString(36)}`;
}

async function pegar(url: string, ms = 8000): Promise<{ url: string; texto: string; tipo: string } | null> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml,application/xml,application/json;q=0.9,*/*;q=0.8", "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.6" }, redirect: "follow", signal: AbortSignal.timeout(ms) });
    if (!res.ok) return null;
    const t = await res.text();
    return { url: res.url || url, texto: t.slice(0, 1_500_000), tipo: res.headers.get("content-type") ?? "" };
  } catch {
    return null;
  }
}

/** A página é mesmo da diocese: fala da cidade-sede (ou do nome) e não é página de domínio à venda. */
function eDaDiocese(html: string, d: Diocese) {
  const t = semAcento(html.slice(0, 400_000));
  if (/domain (is )?for sale|dominio a venda|este dominio|parked|hostgator|registro\.br/.test(t.slice(0, 20_000)) && !t.includes("diocese")) return false;
  const chave = semAcento(d.sede ?? d.nome.replace(/^(arqui)?diocese (de |do |da |dos |das )?/i, ""));
  return t.includes(chave) || t.includes(semAcento(d.nome));
}

const PALAVRA_DIOCESE = /dioce|arqui|diocesi|archdioc|archidioc|bistum|eveche|dioz|eparch|curia|mitra/i;

function candidatos(d: Diocese, hostsDasNoticias: string[]): string[] {
  const lista: string[] = [];
  if (d.site) {
    const u = absoluta(d.site.startsWith("http") ? d.site : `http://${d.site}`, "http://x");
    if (u) {
      const o = new URL(u);
      lista.push(u, `https://${o.host}/`);
      // Muitas dioceses trocaram .com.br por .org.br (ou o contrário) e mantiveram o nome.
      const troca = o.host.endsWith(".com.br") ? o.host.replace(/\.com\.br$/, ".org.br") : o.host.endsWith(".org.br") ? o.host.replace(/\.org\.br$/, ".com.br") : null;
      if (troca) lista.push(`https://${troca}/`);
      if (!o.host.startsWith("www.")) lista.push(`https://www.${o.host}/`);
    }
  }
  lista.push(...hostsDasNoticias.map((h) => `https://${h}/`));
  if (d.iso === "BR" && d.sede) {
    const slug = semAcento(d.sede).replace(/[^a-z0-9]+/g, "");
    const tipo = d.arquidiocese ? "arquidiocese" : "diocese";
    lista.push(`https://${tipo}de${slug}.org.br/`, `https://${tipo}${slug}.org.br/`, `https://www.${tipo}de${slug}.com.br/`);
  }
  return [...new Set(lista)].slice(0, 9);
}

/** Site oficial da diocese, conferido na internet (guardado por uma semana; se não achar, tenta de novo em 6 horas). */
export async function siteDaDiocese(d: Diocese): Promise<string | null> {
  "use cache";
  // Domínios que aparecem nas notícias da diocese e têm "diocese" no nome são, quase sempre, o site dela.
  const noticias = await buscarNoticias(d.nome, { pais: d.iso || "BR", max: 20, dias: 365 });
  const hosts = [...new Set(noticias.map((n) => new URL(n.link).host).filter((h) => PALAVRA_DIOCESE.test(h)))];
  const lista = candidatos(d, hosts);
  const paginas = await Promise.all(lista.map((c) => pegar(c)));
  for (const p of paginas) {
    if (p && /html/i.test(p.tipo) && eDaDiocese(p.texto, d)) {
      cacheLife({ stale: 86_400, revalidate: 7 * 86_400, expire: 30 * 86_400 });
      return p.url;
    }
  }
  cacheLife({ stale: 600, revalidate: 6 * 3600, expire: 86_400 });
  return null;
}

/** WordPress: a API pública traz título, data, resumo e a foto de destaque de cada post. */
async function doWordPress(origem: string): Promise<NoticiaSite[]> {
  const r = await pegar(`${origem}/wp-json/wp/v2/posts?per_page=12&_embed=wp:featuredmedia`);
  if (!r || !/json/i.test(r.tipo)) return [];
  try {
    const posts = JSON.parse(r.texto) as { link: string; date_gmt?: string; date?: string; title?: { rendered?: string }; excerpt?: { rendered?: string }; _embedded?: { "wp:featuredmedia"?: { source_url?: string; media_details?: { sizes?: Record<string, { source_url: string }> } }[] } }[];
    if (!Array.isArray(posts)) return [];
    return posts.map((p) => {
      const m = p._embedded?.["wp:featuredmedia"]?.[0];
      const foto = m?.media_details?.sizes?.large?.source_url ?? m?.media_details?.sizes?.medium_large?.source_url ?? m?.source_url ?? null;
      const data = p.date_gmt ? `${p.date_gmt}Z` : (p.date ?? null);
      return { id: idDe(p.link), titulo: semTags(p.title?.rendered ?? ""), resumo: semTags(p.excerpt?.rendered ?? "").slice(0, 240), link: p.link, foto, data: data && !Number.isNaN(Date.parse(data)) ? new Date(data).toISOString() : null };
    });
  } catch {
    return [];
  }
}

function imagemDoItem(it: Record<string, unknown>, base: string): string | null {
  const media = [it["media:content"], it["media:thumbnail"], it.enclosure].flat().filter(Boolean) as Record<string, string>[];
  for (const m of media) if (m["@_url"] && (!m["@_type"] || /image/.test(m["@_type"]))) return absoluta(m["@_url"], base);
  const html = texto(it["content:encoded"]) || texto(it.description) || texto(it.content) || texto(it.summary);
  return absoluta(html.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1], base);
}

/** RSS ou Atom (WordPress, Joomla, Blogger e outros). */
function doFeed(xml: string, base: string): NoticiaSite[] {
  try {
    const doc = parser.parse(xml);
    const itens = [doc?.rss?.channel?.item ?? doc?.feed?.entry ?? doc?.["rdf:RDF"]?.item].flat().filter(Boolean) as Record<string, unknown>[];
    return itens.map((it) => {
      const linkAtom = [it.link].flat().find((l) => l && typeof l === "object" && (!(l as Record<string, string>)["@_rel"] || (l as Record<string, string>)["@_rel"] === "alternate")) as Record<string, string> | undefined;
      const link = absoluta(linkAtom?.["@_href"] ?? texto(it.link), base) ?? "";
      const quando = texto(it.pubDate) || texto(it.published) || texto(it.updated) || texto(it["dc:date"]);
      const resumo = semTags(texto(it.description) || texto(it.summary) || texto(it.content)).slice(0, 240);
      return { id: idDe(link), titulo: semTags(texto(it.title)), resumo, link, foto: imagemDoItem(it, base), data: quando && !Number.isNaN(Date.parse(quando)) ? new Date(quando).toISOString() : null };
    });
  } catch {
    return [];
  }
}

/** Sem feed: os links de matérias da página de notícias (ou da inicial), com a foto ao lado quando houver. */
function daPagina(html: string, base: string): NoticiaSite[] {
  const host = new URL(base).host.replace(/^www\./, "");
  const vistos = new Set<string>();
  const lista: NoticiaSite[] = [];
  for (const m of html.matchAll(/<a\s[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]{0,1500}?)<\/a>/gi)) {
    const link = absoluta(m[1], base);
    if (!link || new URL(link).host.replace(/^www\./, "") !== host) continue;
    const caminho = new URL(link).pathname;
    // Matéria: endereço com o título (várias palavras com hífen) ou com data/ID de notícia.
    if (!(/[a-z0-9]+-[a-z0-9]+-[a-z0-9]+-[a-z0-9]+/i.test(caminho) || /\/(noticias?|news|notizie|noticia)\/[^/]+/i.test(caminho)) || /\/(categor|tag|page|author|autor|wp-content|paroquias?)\//i.test(caminho)) continue;
    const titulo = semTags(m[2]);
    if (titulo.length < 25 || titulo.length > 220 || vistos.has(link)) continue;
    vistos.add(link);
    const img = m[2].match(/<img[^>]+(?:data-src|data-lazy-src|src)=["']([^"']+)["']/i)?.[1];
    lista.push({ id: idDe(link), titulo, resumo: "", link, foto: absoluta(img, base), data: null });
    if (lista.length >= 12) break;
  }
  return lista;
}

export type EventoSite = { id: string; titulo: string; local: string; inicio: string; diaInteiro: boolean; link: string };

/** Agenda em Google Agenda público (o arquivo .ics dispensa chave): eventos de hoje em diante. */
async function doGoogleAgenda(id: string, link: string): Promise<EventoSite[]> {
  const r = await pegar(`https://calendar.google.com/calendar/ical/${encodeURIComponent(id)}/public/basic.ics`, 8000);
  if (!r || !r.texto.includes("BEGIN:VCALENDAR")) return [];
  const linhas = r.texto.replace(/\r?\n[ \t]/g, "");
  const valor = (bloco: string, campo: string) => bloco.match(new RegExp(`^${campo}(;[^:\\n]*)?:(.*)$`, "m"));
  const limpar = (s: string) => s.replace(/\\n/g, " ").replace(/\\([,;\\])/g, "$1").trim();
  const hoje = new Date(Date.now() - 86_400_000).toISOString();
  return [...linhas.matchAll(/BEGIN:VEVENT([\s\S]*?)END:VEVENT/g)]
    .map(([, b]) => {
      const ini = valor(b, "DTSTART");
      const titulo = limpar(valor(b, "SUMMARY")?.[2] ?? "");
      if (!ini || !titulo) return null;
      const v = ini[2].trim();
      const diaInteiro = /VALUE=DATE/.test(ini[1] ?? "") || v.length === 8;
      const iso = diaInteiro ? `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}T12:00:00-03:00` : `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}T${v.slice(9, 11)}:${v.slice(11, 13)}:00${v.endsWith("Z") ? "Z" : "-03:00"}`;
      if (Number.isNaN(Date.parse(iso))) return null;
      return { id: idDe(`${titulo}${v}`), titulo, local: limpar(valor(b, "LOCATION")?.[2] ?? ""), inicio: new Date(iso).toISOString(), diaInteiro, link };
    })
    .filter((e): e is EventoSite => e !== null && e.inicio >= hoje);
}

/** Plugin The Events Calendar (WordPress), comum em sites de dioceses e paróquias. */
async function doEventsCalendar(origem: string): Promise<EventoSite[]> {
  const r = await pegar(`${origem}/wp-json/tribe/events/v1/events?per_page=10`, 6000);
  if (!r || !/json/i.test(r.tipo)) return [];
  try {
    const { events } = JSON.parse(r.texto) as { events?: { id: number; title: string; url: string; start_date: string; all_day: boolean; venue?: { venue?: string; city?: string } }[] };
    return (events ?? []).map((e) => ({ id: `te${e.id}`, titulo: semTags(e.title), local: [e.venue?.venue, e.venue?.city].filter(Boolean).join(", "), inicio: new Date(`${e.start_date.replace(" ", "T")}-03:00`).toISOString(), diaInteiro: e.all_day, link: e.url }));
  } catch {
    return [];
  }
}

/** Próximos eventos da agenda do site da diocese (relidos a cada hora). */
export async function eventosDoSite(site: string): Promise<EventoSite[]> {
  "use cache";
  cacheLife({ stale: 600, revalidate: 3600, expire: 86_400 });
  const home = await pegar(site);
  if (!home) return [];
  const origem = new URL(home.url).origin;
  const tribe = await doEventsCalendar(origem);
  if (tribe.length) return tribe.slice(0, 8);
  const linkAgenda = absoluta(home.texto.match(/<a[^>]+href=["']([^"']*\/(?:agenda|eventos|calendario|calendário|events)[^"']*)["']/i)?.[1], home.url);
  const paginas = [home, ...(linkAgenda ? [await pegar(linkAgenda, 6000)] : [])].filter((p): p is NonNullable<typeof p> => p !== null);
  for (const p of paginas.reverse()) {
    const id =
      p.texto.match(/calendarId\s*[=:]\s*["']([^"']+@[^"']+)["']/)?.[1] ??
      decodeURIComponent(p.texto.match(/calendar\/(?:embed\?[^"']*?src=|ical\/)([^&"'/]+)/)?.[1] ?? "");
    if (id && /@|%40/.test(id)) {
      const lista = await doGoogleAgenda(decodeURIComponent(id), p.url);
      return lista.sort((a, b) => a.inicio.localeCompare(b.inicio)).slice(0, 8);
    }
  }
  return [];
}

/** Notícias mais recentes do site da diocese (relidas a cada 30 minutos). */
export async function noticiasDoSite(site: string): Promise<NoticiaSite[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 1800, expire: 86_400 });
  const home = await pegar(site);
  if (!home) return [];
  const origem = new URL(home.url).origin;
  const limite = Date.now() - 365 * 86_400_000;
  const boas = (l: NoticiaSite[]) =>
    l
      .filter((n) => n.titulo && n.link && (!n.data || Date.parse(n.data) > limite))
      .sort((a, b) => (b.data ?? "").localeCompare(a.data ?? ""))
      .slice(0, 12);

  const wp = boas(await doWordPress(origem));
  if (wp.length >= 3) return wp;

  const anunciados = [...home.texto.matchAll(/<link[^>]+type=["']application\/(?:rss|atom)\+xml["'][^>]*>/gi)]
    .map((m) => absoluta(m[0].match(/href=["']([^"']+)["']/i)?.[1], home.url))
    .filter((u): u is string => Boolean(u) && !/coment|comment/i.test(u as string));
  for (const f of [...new Set([...anunciados, `${origem}/feed/`, `${origem}/?format=feed&type=rss`, `${origem}/noticias/feed/`, `${origem}/rss`])].slice(0, 5)) {
    const r = await pegar(f, 6000);
    if (!r || !/<(rss|feed|rdf:RDF)[\s>]/i.test(r.texto.slice(0, 2000))) continue;
    const l = boas(doFeed(r.texto, r.url));
    if (l.length >= 2) return l;
  }

  // Página de notícias, se a inicial tiver o link para ela.
  const pag = home.texto.match(/<a[^>]+href=["']([^"']*(?:noticias|notícias|news|notizie)[^"']*)["']/i)?.[1];
  const pagina = pag ? await pegar(absoluta(pag, home.url) ?? "", 6000) : null;
  const lista = boas([...(pagina ? daPagina(pagina.texto, pagina.url) : []), ...daPagina(home.texto, home.url)]);
  return lista.filter((n, i) => lista.findIndex((x) => x.link === n.link) === i);
}
