import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { XMLParser } from "fast-xml-parser";
import { cleanSummary, decodeEntities, formatDuration, hashId, stripHtml, truncate } from "./text";

/**
 * Programas em destaque. Quando a Conexão Católica publicar os próprios podcasts
 * (Spotify for Creators, Anchor etc.), adicione o feed RSS aqui com `own: true`
 * e eles passam a aparecer primeiro no portal.
 */
export type PodcastShow = {
  slug: string;
  name: string;
  author: string;
  feed: string;
  artwork: string;
  own?: boolean;
};

export const PODCASTS: PodcastShow[] = [
  {
    slug: "meditacoes-catolicas",
    name: "Meditações Católicas",
    author: "Pe. Rodrigo Hurtado",
    feed: "https://anchor.fm/s/654c7c68/podcast/rss",
    artwork: "https://is1-ssl.mzstatic.com/image/thumb/Podcasts211/v4/df/54/f4/df54f4f8-2ac4-2231-1e43-b4366ae6f3d2/mza_11303390228136775286.jpg/600x600bb.jpg",
  },
  {
    slug: "pregacoes-padre-jose-augusto",
    name: "Pregações Padre José Augusto",
    author: "Canção Nova",
    feed: "https://anchor.fm/s/ace8740/podcast/rss",
    artwork: "https://is1-ssl.mzstatic.com/image/thumb/Podcasts113/v4/1e/d0/f8/1ed0f8be-5310-9549-fa6e-92ab5a8532bd/mza_3158329746861232257.jpg/600x600bb.jpg",
  },
  {
    slug: "rosario-catolico",
    name: "Rosário Católico",
    author: "Terço completo diário",
    feed: "https://anchor.fm/s/6b6bbdfc/podcast/rss",
    artwork: "https://is1-ssl.mzstatic.com/image/thumb/Podcasts125/v4/1b/62/a4/1b62a4b3-90e8-d6d3-541a-b902fbd4638f/mza_15665025822685739600.jpg/600x600bb.jpg",
  },
  {
    slug: "papo-de-catolico",
    name: "Papo de Católico",
    author: "Conversas sobre a fé",
    feed: "https://anchor.fm/s/14a0d688/podcast/rss",
    artwork: "https://is1-ssl.mzstatic.com/image/thumb/Podcasts125/v4/15/66/13/15661304-496a-d65c-0848-f2666fd4bf98/mza_16928292634229911954.jpg/600x600bb.jpg",
  },
  {
    slug: "catequese-e-oracao",
    name: "Catequese e Oração",
    author: "Formação católica",
    feed: "https://anchor.fm/s/5b1ad424/podcast/rss",
    artwork: "https://is1-ssl.mzstatic.com/image/thumb/Podcasts115/v4/3f/9b/9e/3f9b9e38-bb43-f28f-1f40-86e0c01affed/mza_12006573225857186141.jpg/600x600bb.jpg",
  },
  {
    slug: "cafe-com-fe",
    name: "Café com Fé",
    author: "Reflexões diárias",
    feed: "https://anchor.fm/s/516e07fc/podcast/rss",
    artwork: "https://is1-ssl.mzstatic.com/image/thumb/Podcasts114/v4/ac/8c/b1/ac8cb103-eb47-e0a8-3ea2-1c16d407a6ce/mza_3427605419682945403.jpeg/600x600bb.jpg",
  },
];

/** Programas de formação: ajudam a conhecer a fé. Ficam na aba Podcasts, abaixo do banner. */
export type FormacaoShow = PodcastShow & { tema: string; porque: string; /** A série já terminou: os episódios úteis são os primeiros, não os últimos. */ doComeco?: boolean };

export const FORMACAO: FormacaoShow[] = [
  {
    slug: "o-catecismo-em-1-ano",
    name: "O Catecismo em 1 ano",
    author: "Leitura do Catecismo da Igreja Católica",
    feed: "https://anchor.fm/s/d733f0b8/podcast/rss",
    artwork: "",
    tema: "O que cremos",
    porque: "Um trecho do Catecismo por dia, do prólogo até o Amém. O caminho mais direto para entender o que a Igreja ensina.",
    doComeco: true,
  },
  {
    slug: "a-biblia-catolica-em-um-ano",
    name: "A Bíblia Católica em um ano",
    author: "Eduardo Mano",
    feed: "https://anchor.fm/s/7c8d86ec/podcast/rss",
    artwork: "",
    tema: "A Palavra de Deus",
    porque: "A Bíblia católica lida e comentada, um dia de cada vez, para entender a Escritura dentro da fé da Igreja.",
  },
  {
    slug: "santos-do-fundao",
    name: "Santos do Fundão",
    author: "Só pela Misericórdia",
    feed: "https://anchor.fm/s/ba52da4/podcast/rss",
    artwork: "",
    tema: "Vidas que ensinam",
    porque: "A história de um santo por episódio, em conversa. A fé fica concreta quando a gente vê alguém que a viveu.",
  },
  {
    slug: "christo-nihil-praeponere",
    name: "Christo Nihil Praeponere",
    author: "Padre Paulo Ricardo",
    feed: "https://anchor.fm/s/e81d4a00/podcast/rss",
    artwork: "",
    tema: "O Evangelho do dia",
    porque: "A homilia diária sobre o Evangelho da missa e o santo celebrado. Um jeito de entender a liturgia de cada dia.",
  },
];

export type Episode = {
  id: string;
  title: string;
  summary: string;
  audio: string;
  date: string;
  duration: string | null;
  show: string;
  showSlug: string;
  artwork: string;
};

export type PodcastDetail = PodcastShow & { description: string; episodes: Episode[] };

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_", parseTagValue: false });
type Node = Record<string, unknown>;
const t = (v: unknown) => (typeof v === "string" ? v : v && typeof v === "object" && "#text" in v ? String((v as Node)["#text"]) : "");

export async function getPodcast(show: PodcastShow, limit = 30): Promise<PodcastDetail> {
  "use cache";
  cacheLife("hours");
  cacheTag("podcasts");
  try {
    const res = await fetch(show.feed, {
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(String(res.status));
    const channel = parser.parse(await res.text())?.rss?.channel ?? {};
    const channelArt = (channel["itunes:image"] as Node | undefined)?.["@_href"] as string | undefined;
    const raw = Array.isArray(channel.item) ? channel.item : channel.item ? [channel.item] : [];
    const episodes: Episode[] = (raw as Node[])
      .map((it) => {
        const enc = it.enclosure as Node | undefined;
        const audio = (enc?.["@_url"] as string) ?? "";
        const art = (it["itunes:image"] as Node | undefined)?.["@_href"] as string | undefined;
        const d = new Date(t(it.pubDate));
        return {
          id: hashId(audio || t(it.title)),
          title: decodeEntities(t(it.title)),
          summary: truncate(cleanSummary(stripHtml(t(it.description)).replace(/\n/g, " ")), 220),
          audio,
          date: (isNaN(d.getTime()) ? new Date() : d).toISOString(),
          duration: formatDuration(t(it["itunes:duration"])),
          show: show.name,
          showSlug: show.slug,
          artwork: art || channelArt || show.artwork,
        };
      })
      .filter((e) => e.audio)
      .slice(0, limit);
    return {
      ...show,
      artwork: channelArt || show.artwork,
      description: truncate(stripHtml(t(channel.description)).replace(/\n/g, " "), 400),
      episodes,
    };
  } catch {
    return { ...show, description: "", episodes: [] };
  }
}

export async function getLatestEpisodes(): Promise<Episode[]> {
  const shows = await Promise.all(PODCASTS.map((s) => getPodcast(s, 3)));
  return shows.map((s) => s.episodes[0]).filter((e): e is Episode => Boolean(e));
}

export function findShow(slug: string) {
  return PODCASTS.find((p) => p.slug === slug) ?? null;
}
