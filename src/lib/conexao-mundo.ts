import { cacheLife } from "next/cache";
import { type Article, articleHref, getAllNews } from "@/lib/news";

const DATA_CURTA = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", timeZone: "America/Sao_Paulo" });
const CAPA = "https://www.vaticannews.va/pt.html";
const ORIGEM = "https://www.vaticannews.va";

/** Notícias recentes que podem ir para as duas linhas da direita. */
const POOL_MUNDO = 18;

export type CartaoMundo = {
  id: string;
  href: string;
  externo: boolean;
  title: string;
  summary: string;
  image: string | null;
  when: string;
  date: string;
  fonte: string;
  f: "smp";
};

export type GradeMundo = { destaque: CartaoMundo | null; cartoes: CartaoMundo[] };

function decodificar(s: string) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function caminho(link: string) {
  try {
    return new URL(link, ORIGEM).pathname.replace(/\/$/, "");
  } catch {
    return link;
  }
}

function paraCartao(a: Article, fonte = "Vatican News"): CartaoMundo {
  return {
    id: a.id,
    href: articleHref(a),
    externo: false,
    title: a.title,
    summary: a.summary,
    image: a.image,
    when: DATA_CURTA.format(new Date(a.date)).replace(".", ""),
    date: a.date,
    fonte,
    f: "smp",
  };
}

/** Manchete em destaque na capa do Vatican News em português. */
async function destaqueDaCapa(): Promise<{ path: string; title: string; image: string | null } | null> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 120, expire: 3600 });
  try {
    const r = await fetch(CAPA, {
      headers: { "Accept-Language": "pt-BR", "User-Agent": "PortalConexaoCatolica/1.0" },
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) return null;
    const html = await r.text();
    const i = html.indexOf("teaser--opening");
    if (i < 0) return null;
    const bloco = html.slice(i, i + 4500);
    const path = bloco.match(/href="(\/pt\/[^"]+)"/)?.[1];
    const title = bloco.match(/\btitle="([^"]+)"/)?.[1];
    const img = bloco.match(/data-original="([^"]+)"/)?.[1] ?? bloco.match(/<noscript>\s*<img[^>]+src="([^"]+)"/)?.[1] ?? null;
    if (!path || !title) return null;
    return { path, title: decodificar(title), image: img ? new URL(img, ORIGEM).href : null };
  } catch {
    return null;
  }
}

/** Destaque da capa e as demais notícias recentes do Vatican News. */
export async function gradeConexaoMundo(): Promise<GradeMundo> {
  const [news, capa] = await Promise.all([getAllNews(), destaqueDaCapa()]);
  const vaticano = news.filter((a) => a.source === "Vatican News");
  const cards = vaticano.slice(0, POOL_MUNDO).map((a) => paraCartao(a));
  let destaque: CartaoMundo | null = null;
  if (capa) {
    const achou = vaticano.find((a) => caminho(a.link) === caminho(capa.path));
    if (achou) destaque = { ...paraCartao(achou), image: achou.image ?? capa.image };
    else {
      destaque = {
        id: `vn-${caminho(capa.path)}`,
        href: new URL(capa.path, ORIGEM).href,
        externo: true,
        title: capa.title,
        summary: "",
        image: capa.image,
        when: "",
        date: new Date().toISOString(),
        fonte: "Vatican News",
        f: "smp",
      };
    }
  }
  if (!destaque) destaque = cards[0] ?? null;
  return { destaque, cartoes: cards.filter((c) => c.id !== destaque?.id) };
}

const FONTES_BRASIL = ["CNBB", "A12 Aparecida", "Canção Nova", "RCC Brasil"];

/** Conexão Brasil: as mais novas da CNBB, de Aparecida, da Canção Nova e da RCC Brasil, revezando as fontes. */
export async function gradeConexaoBrasil(): Promise<GradeMundo> {
  const news = await getAllNews();
  const porFonte = FONTES_BRASIL.map((f) => news.filter((a) => a.source === f && !a.isEvent).slice(0, POOL_MUNDO / 2));
  const cards: CartaoMundo[] = [];
  for (let i = 0; cards.length < POOL_MUNDO && porFonte.some((l) => l[i]); i++) for (const l of porFonte) if (l[i]) cards.push(paraCartao(l[i], l[i].source === "A12 Aparecida" ? "Aparecida" : l[i].source));
  const destaque = [...cards].sort((a, b) => b.date.localeCompare(a.date)).find((c) => c.image) ?? cards[0] ?? null;
  return { destaque, cartoes: cards.filter((c) => c.id !== destaque?.id) };
}
