import { cacheLife } from "next/cache";

/**
 * Posts recentes de uma conta do Instagram pela API OFICIAL (Instagram API com login do Instagram,
 * conta Profissional). Cada conta precisa de uma chave de acesso gerada pelo dono da conta:
 *   IG_TOKEN_RADIO   → @radioconexaocatolicaoficial
 *   IG_TOKEN_DIOCESE → @diocesesaomiguel
 *   IG_TOKEN_PADREPH → @padreph_oficial
 *   IG_TOKEN_SANTOS  → @diocesedesantossp
 *   IG_TOKEN_LITORAL → @radioconexaocatolicalitoral
 * Sem a chave, devolve lista vazia e o portal usa as notícias e os eventos cadastrados em src/lib/conexao-sp.ts.
 * Relido a cada 2 minutos, no mesmo ritmo das notícias do site: post novo entra sozinho.
 */
export type PostInstagram = { id: string; title: string; summary: string; image: string | null; u: string; date: string };

type MidiaApi = {
  id: string;
  caption?: string;
  media_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  timestamp?: string;
};

/** "Título.\nResto da legenda #tags" → título curto e descrição, sem hashtags nem menções soltas. */
function separarLegenda(caption: string) {
  const limpa = caption
    .replace(/(^|\s)#[\p{L}\p{N}_]+/gu, " ")
    .replace(/[ \t]+/g, " ")
    .trim();
  const linhas = limpa.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const primeira = linhas[0] ?? "";
  const frase = primeira.match(/^(.{20,110}?[.!?])(\s|$)/)?.[1] ?? primeira;
  const title = frase.length > 110 ? `${frase.slice(0, 107).trim()}…` : frase;
  const resto = [primeira.slice(frase.length), ...linhas.slice(1)].join(" ").trim();
  return { title, summary: resto };
}

export type ContaInstagram = "radio" | "diocese" | "padreph" | "santos" | "litoral";

const TOKENS: Record<ContaInstagram, string | undefined> = {
  radio: process.env.IG_TOKEN_RADIO,
  diocese: process.env.IG_TOKEN_DIOCESE,
  padreph: process.env.IG_TOKEN_PADREPH,
  santos: process.env.IG_TOKEN_SANTOS,
  litoral: process.env.IG_TOKEN_LITORAL,
};

export async function postsInstagram(conta: ContaInstagram): Promise<PostInstagram[]> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 120, expire: 3600 });
  const token = TOKENS[conta];
  if (!token) return [];
  try {
    const campos = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";
    const r = await fetch(`https://graph.instagram.com/v21.0/me/media?fields=${campos}&limit=12&access_token=${encodeURIComponent(token)}`, {
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) return [];
    const { data } = (await r.json()) as { data?: MidiaApi[] };
    return (data ?? [])
      .filter((m) => m.caption && m.permalink && m.timestamp)
      .map((m) => {
        const { title, summary } = separarLegenda(m.caption!);
        return {
          id: `ig-${m.id}`,
          title,
          summary,
          image: (m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url) ?? null,
          u: m.permalink!,
          date: new Date(m.timestamp!).toISOString(),
        };
      })
      .filter((p) => p.title);
  } catch {
    return [];
  }
}
