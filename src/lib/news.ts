import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { lerReserva, salvarReserva } from "./reserva-santos";
import { arquivarNoticias, noticiaArquivada } from "./arquivo-noticias";
import { XMLParser } from "fast-xml-parser";
import { getListingThumbs, getPageMeta, resolveGoogleNewsUrl } from "./page-meta";
import { cleanSummary, decodeEntities, hashId, slugify, stripHtml, truncate } from "./text";
import { MATERIAS } from "./materias";
/* ------------------------------------------------------------------ */
/* Editorias                                                           */
/* ------------------------------------------------------------------ */

export type Editoria = {
  slug: string;
  name: string;
  color: string;
  description: string;
};

export const EDITORIAS: Editoria[] = [
  { slug: "igreja", name: "Igreja", color: "#a37b1c", description: "O Papa, o Vaticano, a CNBB e a vida da Igreja no mundo." },
  { slug: "brasil", name: "Brasil", color: "#1E5FD8", description: "Os fatos do país pelo olhar da fé." },
  { slug: "mundo", name: "Mundo", color: "#0f766e", description: "O que acontece no mundo e o que a Igreja diz sobre isso." },
  { slug: "esporte", name: "Esporte", color: "#15803d", description: "Atletas de fé, o Papa e o esporte, padres nos campos e nas quadras." },
  { slug: "entretenimento", name: "Entretenimento", color: "#c2410c", description: "Música católica, shows, festivais, TV e cultura." },
  { slug: "cinema", name: "Cinema", color: "#7c3aed", description: "Filmes, séries e documentários sobre fé, santos e a Igreja." },
  { slug: "educacao", name: "Educação", color: "#0369a1", description: "Escolas, universidades católicas, estudantes e professores." },
  { slug: "saude", name: "Saúde", color: "#d6336c", description: "Saúde do corpo e da mente, hospitais, pastoral da saúde e cuidado com a vida." },
  { slug: "sao-paulo", name: "São Paulo", color: "#123C9C", description: "Diocese de São Miguel Paulista, Arquidiocese de São Paulo e a Zona Leste." },
  { slug: "litoral", name: "Diocese de Santos", color: "#3FA9F5", description: "Diocese de Santos e as comunidades da Baixada Santista." },
];

/** Assuntos detectados pelo título da matéria. A ordem define a prioridade do selo. */
/** Títulos de guerra, crime e tragédia não entram nas editorias de assunto (ex.: "ataque a escolas"). */
const HARD_NEWS = /\b(ataques?|bombarde\w*|guerra|m[ií]sseis?|m[ií]ssil|mortos?|feridos?|tiroteio|assassin\w*|explos\w*|invas[aã]o)\b/i;

const TOPICS: { slug: string; re: RegExp }[] = [
  { slug: "esporte", re: /\b(futebol|esportes?|esportiv\w*|atletas?|ol[ií]mpi\w*|paral[ií]mpi\w*|maratona|corrida|torcedor\w*|torcida|campeonato|basquete|v[oô]lei|NBA|jogador\w*|est[aá]dio|ciclismo)\b/i },
  { slug: "cinema", re: /\b(filmes?|cinema|s[eé]ries?\s+(fala|mostra|retrata|sobre|document|da|do)|document[aá]rio|streaming|netflix|oscar|hollywood|bilheteria|longa-metragem|curta-metragem)\b/i },
  { slug: "entretenimento", re: /\b(shows?|m[uú]sicas?|cantor\w*|bandas?|festival|[aá]lbum|turn[eê]|clipe|louvor|musical|concerto|Bob Dylan|novela|artistas?)\b/i },
  { slug: "educacao", re: /\b(escolas?|educa[cç][aã]o|educacional|universidades?|universit[aá]ri\w*|estudantes?|professor\w*|ensino|alunos?|enem|vestibular|PUC|col[eé]gio|faculdade)\b/i },
  { slug: "saude", re: /\b(sa[uú]de|doen[cç]\w*|m[eé]dic[oa]s?|hospita\w*|vacina\w*|c[aâ]ncer|SUS|obesidade|diabetes|depress[aã]o|ansiedade|enfermeir\w*|epidemia|dengue|gripe|luto|suic[ií]dio|dependência|v[ií]cio|cuidados paliativos|pastoral da sa[uú]de)\b/i },
];

/** Categorias dos próprios sites (WordPress) convertidas em editorias do portal. */
const CATEGORY_MAP: [RegExp, string][] = [
  [/^(mundo|internacional)/i, "mundo"],
  [/^(brasil|nacional|pol[ií]tica|sociedade|economia)/i, "brasil"],
  [/sa[uú]de/i, "saude"],
  [/(igreja|papa|vaticano|santa s[eé]|cnbb|liturgia|espiritualidade|santos?)$/i, "igreja"],
  [/educa/i, "educacao"],
  [/esporte/i, "esporte"],
  [/(cinema|filmes?)/i, "cinema"],
  [/(cultura|m[uú]sica|entretenimento|artes?)$/i, "entretenimento"],
];

const EVENT_RE =
  /\b(eventos?|encontros?|retiros?|congresso|romaria|peregrina[cç][aã]o|caminhada|festas?|festividade|acampamento|vig[ií]lia|noite oracional|inscri[cç][oõ]es|kair[oó]s|missa campal|jornada|semin[aá]rio|cerco de jeric[oó]|aben[cç]o\w+|show)\b/i;

/* ------------------------------------------------------------------ */
/* Fontes                                                              */
/* ------------------------------------------------------------------ */

type Source = {
  name: string;
  url: string;
  editoria: string;
  /** Todas as matérias desta fonte contam como evento. */
  events?: boolean;
  /** Google Notícias: exige que o título bata com o assunto da editoria. */
  topicOnly?: string;
  /** Usa as categorias do próprio site para escolher a editoria. */
  useCategories?: boolean;
  /** Editorias extras em que todas as matérias da fonte aparecem. */
  alsoIn?: string[];
};

const CATHOLIC_SITES =
  "(site:vaticannews.va OR site:cancaonova.com OR site:aleteia.org OR site:acidigital.com OR site:cnbb.org.br OR site:arquisp.org.br OR site:churchpop.com OR site:a12.com OR site:redevida.com.br OR site:tvaparecida.com.br)";

/** Bing Notícias: entrega o link direto da matéria (sem redirecionamento), o que permite buscar a imagem oficial. */
const bing = (terms: string) =>
  `https://www.bing.com/news/search?format=rss&setlang=pt-BR&cc=BR&q=${encodeURIComponent(
    `${terms} (site:aleteia.org OR site:cancaonova.com OR site:vaticannews.va OR site:cnbb.org.br OR site:acidigital.com)`,
  )}`;

/** Só matérias em português dos sites católicos (o Bing mistura idiomas e às vezes devolve a página inicial). */
function isPortugueseArticle(url: string) {
  try {
    const u = new URL(url);
    if (u.pathname.length < 12) return false;
    if (u.hostname.endsWith("vaticannews.va")) return u.pathname.startsWith("/pt/");
    return /(^|\.)(pt\.aleteia\.org|cancaonova\.com|cnbb\.org\.br|acidigital\.com)$/.test(u.hostname);
  } catch {
    return false;
  }
}

const gnews = (terms: string, window: string) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(`${terms} ${CATHOLIC_SITES} when:${window}`)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`;

const SOURCES: Source[] = [
  { name: "Vatican News", url: "https://www.vaticannews.va/pt.rss.xml", editoria: "igreja" },
  { name: "Vatican News", url: "https://www.vaticannews.va/pt/mundo.rss.xml", editoria: "mundo" },
  { name: "Vatican News", url: "https://www.vaticannews.va/pt/papa.rss.xml", editoria: "igreja" },
  { name: "Vatican News", url: "https://www.vaticannews.va/pt/vaticano.rss.xml", editoria: "igreja" },
  { name: "Vatican News", url: "https://www.vaticannews.va/pt/igreja.rss.xml", editoria: "igreja" },
  { name: "CNBB", url: "https://www.cnbb.org.br/feed/", editoria: "igreja", alsoIn: ["brasil"] },
  { name: "RCC Brasil", url: "https://rccbrasil.org.br/feed/", editoria: "igreja" },
  { name: "RCC Brasil", url: "https://rccbrasil.org.br/blog/category/eventos-nacionais/feed/", editoria: "igreja", events: true },
  { name: "Aleteia", url: "https://pt.aleteia.org/feed/", editoria: "igreja" },
  // Os feeds por seção da Canção Nova repetem o geral; a editoria vem da categoria de cada matéria.
  { name: "Canção Nova", url: "https://noticias.cancaonova.com/feed/", editoria: "brasil", useCategories: true },
  // Os artigos (notícias mais recentes) são um tipo de publicação à parte, fora do feed principal do site
  { name: "Canção Nova São Paulo", url: "https://saopaulo.cancaonova.com/artigos/feed/", editoria: "sao-paulo" },
  { name: "Canção Nova São Paulo", url: "https://saopaulo.cancaonova.com/feed/", editoria: "sao-paulo" },
  { name: "Canção Nova São Paulo", url: "https://saopaulo.cancaonova.com/category/eventos/feed/", editoria: "sao-paulo", events: true },
  { name: "Arquidiocese de São Paulo", url: "https://www.arquisp.org.br/feed", editoria: "sao-paulo" },
  { name: "A12 Aparecida", url: "https://www.a12.com/rss", editoria: "igreja", alsoIn: ["brasil"] },
  { name: "Canção Nova Música", url: "https://musica.cancaonova.com/feed/", editoria: "entretenimento" },
  { name: "Diocese de São Miguel Paulista", url: "https://www.diocesesaomiguel.org.br/?format=feed&type=rss", editoria: "sao-paulo" },
  { name: "Diocese de Santos", url: "https://www.diocesedesantos.org.br/?format=feed&type=rss", editoria: "litoral" },
  // O Bing não aceita vários termos com OR: uma busca por termo.
  { name: "Bing Notícias", url: bing("futebol"), editoria: "esporte", topicOnly: "esporte" },
  { name: "Bing Notícias", url: bing("esporte"), editoria: "esporte", topicOnly: "esporte" },
  { name: "Bing Notícias", url: bing("atletas"), editoria: "esporte", topicOnly: "esporte" },
  { name: "Bing Notícias", url: bing("filme"), editoria: "cinema", topicOnly: "cinema" },
  { name: "Bing Notícias", url: bing("documentário"), editoria: "cinema", topicOnly: "cinema" },
  { name: "Bing Notícias", url: bing("série"), editoria: "cinema", topicOnly: "cinema" },
  { name: "Bing Notícias", url: bing("música"), editoria: "entretenimento", topicOnly: "entretenimento" },
  { name: "Bing Notícias", url: bing("cantor"), editoria: "entretenimento", topicOnly: "entretenimento" },
  { name: "Bing Notícias", url: bing("escola"), editoria: "educacao", topicOnly: "educacao" },
  { name: "Bing Notícias", url: bing("universidade"), editoria: "educacao", topicOnly: "educacao" },
  { name: "Bing Notícias", url: bing("educação"), editoria: "educacao", topicOnly: "educacao" },
  { name: "Bing Notícias", url: bing("saúde"), editoria: "saude", topicOnly: "saude" },
  { name: "Bing Notícias", url: bing("hospital"), editoria: "saude", topicOnly: "saude" },
  { name: "Google Notícias", url: gnews("(futebol OR esporte OR esportes OR atleta OR atletas OR olímpico OR maratona OR torcedores)", "30d"), editoria: "esporte", topicOnly: "esporte" },
  { name: "Google Notícias", url: gnews("(filme OR filmes OR cinema OR série OR documentário OR streaming)", "30d"), editoria: "cinema", topicOnly: "cinema" },
  { name: "Google Notícias", url: gnews("(show OR shows OR música OR cantor OR cantora OR festival OR banda OR álbum)", "30d"), editoria: "entretenimento", topicOnly: "entretenimento" },
  { name: "Google Notícias", url: gnews("(escola OR escolas OR educação OR universidade OR estudantes OR professores OR ensino OR colégio)", "30d"), editoria: "educacao", topicOnly: "educacao" },
  { name: "Google Notícias", url: gnews("(saúde OR médico OR hospital OR doença OR vacina OR depressão OR ansiedade)", "30d"), editoria: "saude", topicOnly: "saude" },
];

/* ------------------------------------------------------------------ */

export type Article = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string[];
  image: string | null;
  /** Descrição da foto dada pelo site de origem (texto alternativo), quando existe. */
  imageAlt?: string | null;
  link: string;
  source: string;
  /** Editoria principal (selo do card). */
  editoria: string;
  /** Todas as editorias em que a matéria aparece. */
  tags: string[];
  isEvent: boolean;
  date: string;
  author: string | null;
  /** Matérias da rádio com vídeo: id do vídeo no YouTube */
  youtube?: string;
};

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_", parseTagValue: false, trimValues: true });

type Node = Record<string, unknown>;
const arr = <T,>(v: T | T[] | undefined): T[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const text = (v: unknown): string => {
  if (typeof v === "string") return v;
  if (v && typeof v === "object" && "#text" in v) return String((v as Node)["#text"]);
  return "";
};

function absolutize(url: string, base: string) {
  try {
    return new URL(url, base).toString();
  } catch {
    return url;
  }
}

/** Descrição da foto no feed: media:description/media:title ou o alt da primeira imagem do texto. */
function findImageAlt(item: Node, html: string): string | null {
  for (const key of ["media:content", "media:thumbnail"]) {
    for (const m of arr(item[key] as Node | Node[])) {
      const d = text(m?.["media:description"]) || text(m?.["media:title"]);
      if (d) return cleanAlt(d);
    }
  }
  const alt = html.match(/<img[^>]+alt=["']([^"']+)["']/i)?.[1];
  return alt ? cleanAlt(decodeEntities(alt)) : null;
}

/** Aceita só descrições de verdade (não nomes de arquivo nem textos curtos demais). */
function cleanAlt(s: string): string | null {
  const t = stripHtml(s).replace(/\s+/g, " ").trim();
  if (t.length < 8 || /\.(jpe?g|png|webp|gif)$/i.test(t) || /^(img|image|foto|dsc)[\s_-]?\d/i.test(t)) return null;
  return truncate(t, 220);
}

function findImage(item: Node, html: string, base: string): string | null {
  for (const key of ["media:content", "media:thumbnail", "enclosure"]) {
    for (const m of arr(item[key] as Node | Node[])) {
      const url = m?.["@_url"] as string | undefined;
      const type = (m?.["@_type"] as string | undefined) ?? "image";
      if (url && type.startsWith("image")) return upscale(absolutize(url, base));
    }
  }
  const img = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (!img || /emoji|gravatar|pixel|1x1|\.gif/i.test(img[1])) return null;
  return upscale(absolutize(decodeEntities(img[1]), base));
}

/** Pede a imagem original em vez da miniatura gerada pelo WordPress. */
function upscale(url: string) {
  return url.replace(/-\d{2,4}x\d{2,4}(\.(jpe?g|png|webp))$/i, "$1");
}

/** Descarta "imagens" que não apontam para um arquivo (ex.: <img src="https://site.com/">). */
function validImage(url: string | null): string | null {
  if (!url || url.startsWith("data:")) return null;
  try {
    const u = new URL(url);
    return u.pathname.length > 1 && !u.pathname.endsWith("/") ? url : null;
  } catch {
    return null;
  }
}

function paragraphs(html: string): string[] {
  return stripHtml(html)
    .split("\n")
    .map((p) => cleanSummary(p))
    .filter((p) => p.length > 40);
}

const normTitle = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

async function fetchSource(src: Source): Promise<Article[]> {
  try {
    const res = await fetch(src.url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; PortalConexaoCatolica/1.0)" },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return [];
    const xml = parser.parse(await res.text());
    const items = arr(xml?.rss?.channel?.item as Node | Node[]);
    const isGoogle = src.url.includes("news.google.com");
    const isBing = src.url.includes("bing.com/news");

    return items.slice(0, isGoogle ? 40 : 20).flatMap((item): Article[] => {
      let title = decodeEntities(text(item.title)).trim();
      let source = src.name;
      if (isGoogle) {
        // "Título - Veículo": o veículo vira a fonte.
        const m = title.match(/^(.*)\s+-\s+([^-]+)$/);
        if (m) {
          title = m[1].trim();
          source = m[2].replace(/:.*$/, "").trim();
        }
        // "Título - Notícias - Canção Nova": remove a seção que sobra no fim.
        title = title.replace(/\s+-\s+(Not[ií]cias|Homilia Di[aá]ria|Blog)\s*$/i, "").trim();
      }
      let link = decodeEntities(text(item.link));
      if (isBing) {
        // O link do Bing é um redirecionamento com o endereço real no parâmetro "url".
        try {
          link = new URL(link).searchParams.get("url") ?? link;
        } catch {
          /* mantém o link original */
        }
        if (!isPortugueseArticle(link)) return [];
        source = text(item["News:Source"]) || source;
      }
      if (!title || !link) return [];

      const topics = HARD_NEWS.test(title) ? [] : TOPICS.filter((t) => t.re.test(title)).map((t) => t.slug);
      const fromCategories = src.useCategories
        ? arr(item.category as unknown).map(text).flatMap((c) => CATEGORY_MAP.filter(([re]) => re.test(c.trim())).map(([, slug]) => slug))
        : [];
      if (src.topicOnly && !topics.includes(src.topicOnly)) return [];

      const descHtml = isGoogle ? "" : text(item.description);
      const contentHtml = text(item["content:encoded"]);
      const summary = truncate(cleanSummary(stripHtml(descHtml).replace(/\n/g, " ")), 260);
      const date = new Date(text(item.pubDate) || Date.now());
      const base = fromCategories[0] ?? src.editoria;
      const tags = Array.from(new Set([base, ...fromCategories, ...(src.alsoIn ?? []), ...topics]));
      // O selo mostra o assunto (Esporte, Cinema...) quando houver; senão, a editoria da fonte.
      const primary = topics[0] ?? base;

      return [
        {
          id: hashId(link),
          slug: slugify(title),
          title,
          summary: summary || "",
          body: paragraphs(contentHtml || descHtml).slice(0, 4),
          // Bing traz só miniatura própria; a imagem oficial vem da página da matéria (enrich).
          image: isGoogle || isBing ? null : validImage(findImage(item, contentHtml + descHtml, src.url)),
          imageAlt: isGoogle || isBing ? null : findImageAlt(item, contentHtml + descHtml),
          link,
          source: decodeEntities(decodeEntities(source)),
          editoria: primary,
          tags,
          isEvent: Boolean(src.events) || EVENT_RE.test(title),
          date: (isNaN(date.getTime()) ? new Date() : date).toISOString(),
          author: text(item["dc:creator"]) || null,
        },
      ];
    });
  } catch {
    return [];
  }
}

export async function getAllNews(): Promise<Article[]> {
  "use cache";
  // Relê as fontes a cada 2 minutos: uma notícia nova no site de origem aparece no portal em poucos minutos.
  cacheLife({ stale: 30, revalidate: 120, expire: 3600 });
  cacheTag("news");

  const lists = await Promise.all(SOURCES.map(fetchSource));
  // Site da Diocese de Santos barrou o servidor: usa a última leitura boa (com fotos).
  const santosAoVivo = SOURCES.some((s, i) => s.name === "Diocese de Santos" && lists[i].length > 0);
  if (!santosAoVivo) {
    const i = SOURCES.findIndex((s) => s.name === "Diocese de Santos");
    if (i >= 0) lists[i] = lerReserva().noticias;
  }
  // Mesma matéria em várias fontes: fica a versão com imagem e juntam-se as editorias.
  const byTitle = new Map<string, Article>();
  for (const a of lists.flat()) {
    const key = normTitle(a.title);
    const prev = byTitle.get(key);
    if (!prev) {
      byTitle.set(key, a);
      continue;
    }
    const keep = !prev.image && a.image ? a : prev;
    const other = keep === prev ? a : prev;
    const isRedirect = (l: string) => l.includes("news.google.com/");
    byTitle.set(key, {
      ...keep,
      // Prefere o link direto da matéria ao redirecionamento do Google.
      link: isRedirect(keep.link) && !isRedirect(other.link) ? other.link : keep.link,
      tags: Array.from(new Set([...keep.tags, ...other.tags])),
      isEvent: keep.isEvent || other.isEvent,
      summary: keep.summary || other.summary,
      body: keep.body.length ? keep.body : other.body,
    });
  }
  const now = Date.now();
  const sorted = [...byTitle.values()]
    .filter((a) => new Date(a.date).getTime() <= now + 3600_000)
    .sort((a, b) => b.date.localeCompare(a.date));
  // As matérias da própria rádio entram na lista pela data (já vêm completas, não precisam de enriquecimento)
  const enriquecidas = semImagemPadrao(await enrich(sorted));
  if (santosAoVivo) {
    const deSantos = enriquecidas.filter((a) => a.source === "Diocese de Santos");
    if (deSantos.some((a) => a.image)) salvarReserva({ noticias: deSantos.slice(0, 30) });
  }
  const lista = [...MATERIAS, ...enriquecidas].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  arquivarNoticias(enriquecidas);
  return lista;
}

/**
 * Só fotos reais nas prévias: a mesma imagem em 3 ou mais matérias da mesma fonte é a imagem padrão
 * do site (logo, selo da coluna, imagem de compartilhamento) e não a foto da notícia. Essas ficam sem foto.
 */
function semImagemPadrao(list: Article[]): Article[] {
  const usos = new Map<string, number>();
  for (const a of list) if (a.image) usos.set(`${a.source}|${a.image}`, (usos.get(`${a.source}|${a.image}`) ?? 0) + 1);
  return list.map((a) => (a.image && (usos.get(`${a.source}|${a.image}`) ?? 0) >= 3 ? { ...a, image: null, imageAlt: null } : a));
}

/** Executa tarefas assíncronas com no máximo `limit` ao mesmo tempo. */
async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

/**
 * Completa as matérias com a imagem oficial do site de origem:
 * - links do Google Notícias viram o endereço real da matéria;
 * - quem chegou sem foto no RSS ganha a og:image da página (e o resumo, se faltar).
 * Cada endereço é lido uma vez só (cache por URL em page-meta.ts).
 */
/** Tempo máximo que a lista de notícias espera pelas imagens. O resto chega na próxima atualização. */
const ENRICH_BUDGET_MS = 20_000;
const ENRICH_MAX_ITEMS = 400;

/**
 * Ordem de busca das fotos: as mais recentes de cada fonte primeiro, intercalando as fontes.
 * Em servidor lento o prazo acaba antes do fim da lista; assim nenhuma editoria fica sem foto.
 */
function ordemDeBusca(list: Article[]): Article[] {
  const porFonte = new Map<string, Article[]>();
  for (const a of list) {
    const fila = porFonte.get(a.source) ?? [];
    fila.push(a);
    porFonte.set(a.source, fila);
  }
  // As dioceses aparecem em destaque (página Dioceses, Litoral, São Paulo): todas as fotos delas primeiro.
  const prioridade = ["Diocese de Santos", "Diocese de São Miguel Paulista"];
  const ordem: Article[] = prioridade.flatMap((f) => porFonte.get(f) ?? []);
  prioridade.forEach((f) => porFonte.delete(f));
  const filas = [...porFonte.values()];
  const maior = Math.max(0, ...filas.map((f) => f.length));
  for (let i = 0; i < maior; i++) for (const f of filas) if (f[i]) ordem.push(f[i]);
  return ordem;
}

async function enrich(list: Article[]): Promise<Article[]> {
  const deadline = Date.now() + ENRICH_BUDGET_MS;
  const head = ordemDeBusca(list).slice(0, ENRICH_MAX_ITEMS);
  const prontas = new Map<string, Article>();
  await mapLimit(head, 12, async (a) => {
    const remaining = deadline - Date.now();
    if (remaining <= 0) return a;
    // Cada busca continua em segundo plano e fica no cache; aqui só esperamos até o prazo.
    const timeout = new Promise<Article>((r) => setTimeout(() => r(a), remaining));
    const r = await Promise.race([enrichOne(a), timeout]);
    prontas.set(a.id, r);
    return r;
  });
  return list.map((a) => prontas.get(a.id) ?? a);
}

const hostDe = (link: string) => {
  try {
    return new URL(link).hostname;
  } catch {
    return "";
  }
};

async function enrichOne(a: Article): Promise<Article> {
  let link = a.link;
  if (link.includes("news.google.com/")) link = (await resolveGoogleNewsUrl(link)) ?? link;
  // Sites com listagem conhecida: a miniatura da listagem vale mais que a 1ª imagem do texto (às vezes um enfeite)
  if (a.image && LISTINGS[hostDe(link)]) {
    const daListagem = await listingImageFor(link, a.title);
    if (daListagem) a = { ...a, image: daListagem, imageAlt: null };
  }
  const needsImage = !a.image;
  const needsSummary = !a.summary;
  if ((!needsImage && !needsSummary) || link.includes("news.google.com/")) return { ...a, link };
  const known = needsImage ? imageFromUrlPattern(link) : null;
  if (known && !needsSummary) return { ...a, link, image: known };
  const meta = await getPageMeta(link);
  // Sites com listagem conhecida (LISTINGS): a miniatura da listagem é a foto certa do post; a imagem de
  // compartilhamento desses sites costuma ser genérica ou um emoji do texto.
  const temListagem = Boolean(LISTINGS[hostDe(link)]);
  const fromListing = !a.image && !known && (temListagem || !meta.image) ? await listingImageFor(link, a.title) : null;
  return {
    ...a,
    link,
    image: a.image ?? known ?? (temListagem ? fromListing ?? validImage(meta.image) : validImage(meta.image) ?? fromListing),
    imageAlt: a.image ? a.imageAlt : !known && meta.image ? meta.imageAlt : null,
    summary: a.summary || (meta.description ? truncate(meta.description, 260) : ""),
  };
}

/** Texto alternativo da foto: a descrição da fonte ou, sem ela, quem divulgou a foto. */
export function fotoAlt(a: Pick<Article, "imageAlt" | "source">): string {
  return a.imageAlt?.trim() || `Foto da notícia, divulgada por ${a.source}`;
}

export async function getNewsByEditoria(slug: string) {
  return (await getAllNews()).filter((a) => a.tags.includes(slug));
}

export async function getEvents() {
  return (await getAllNews()).filter((a) => a.isEvent);
}

/** Notícia da lista atual ou, se ela já saiu da lista, do arquivo das notícias publicadas (30 dias). */
export async function getArticle(id: string) {
  return (await getAllNews()).find((a) => a.id === id) ?? noticiaArquivada(id);
}

export async function searchNews(q: string) {
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return (await getAllNews()).filter((a) => {
    const hay = norm(`${a.title} ${a.summary} ${a.source}`);
    return terms.every((t) => hay.includes(t));
  });
}

export function editoriaOf(slug: string) {
  return EDITORIAS.find((e) => e.slug === slug) ?? EDITORIAS[0];
}

export function articleHref(a: Pick<Article, "id" | "slug">) {
  return `/noticia/${a.id}/${a.slug}`;
}

/**
 * Sites que não publicam og:image, mas mostram a miniatura de cada post nas listagens.
 * A miniatura é casada com a matéria pelo título.
 */
const LISTINGS: Record<string, string[]> = {
  "saopaulo.cancaonova.com": [
    "https://saopaulo.cancaonova.com/artigos/",
    "https://saopaulo.cancaonova.com/category/eventos/",
    "https://saopaulo.cancaonova.com/category/eventos/page/2/",
    "https://saopaulo.cancaonova.com/category/noticias/",
  ],
};

async function listingImageFor(link: string, title: string): Promise<string | null> {
  let host: string;
  try {
    host = new URL(link).hostname;
  } catch {
    return null;
  }
  const pages = LISTINGS[host];
  if (!pages) return null;
  const key = normTitle(title).slice(0, 45);
  for (const page of pages) {
    const thumbs = await getListingThumbs(page);
    const hit = thumbs.find((t) => normTitle(t.title).slice(0, 45) === key);
    if (hit) return upscale(hit.image);
  }
  return null;
}

/**
 * Sites cuja imagem oficial segue um padrão fixo a partir do endereço da matéria.
 * Aleteia: a og:image é gerada em aleteia.org/api/og-image a partir do caminho do post
 * (e o site bloqueia leituras vindas de servidores, então não dá para ler a página).
 */
function imageFromUrlPattern(link: string): string | null {
  try {
    const u = new URL(link);
    if (u.hostname === "pt.aleteia.org") {
      const slug = u.pathname.replace(/^\/|\/$/g, "");
      if (/^\d{4}\/\d{2}\/\d{2}\//.test(slug)) return `https://aleteia.org/api/og-image/?locale=pt&slug=${encodeURIComponent(slug)}`;
    }
  } catch {
    /* endereço inválido */
  }
  return null;
}
