import "server-only";
import { cacheLife } from "next/cache";
import { lerSite } from "@/lib/editor/site-dados";
import { type AoVivo, agoraSP, aindaNoAr, secaoDaDiocese } from "@/lib/aovivo";

/**
 * Canais oficiais no YouTube de cada seção da Conexão Notícias. A página /@canal/live mostra a transmissão
 * quando o canal está ao vivo ("isLiveNow":true), sem chave de API.
 * O Facebook e o Instagram não mostram lives sem token: essas são cadastradas no painel (Minha diocese).
 */
const CANAIS: { secao: string; diocese: string; canal: string; so?: RegExp }[] = [
  { secao: "conexao-sao-paulo", diocese: "Arquidiocese de São Paulo", canal: "arquidiocesedesp" },
  { secao: "conexao-catolica", diocese: "Rádio Conexão Católica", canal: "radioconexaocatolicaofical" },
  { secao: "conexao-litoral", diocese: "Diocese de Santos", canal: "diocesedesantossp" },
  { secao: "conexao-brasil", diocese: "CNBB", canal: "cnbbnacional" },
  // O Vatican Media fica no ar o dia todo: só entra quando é celebração
  { secao: "conexao-mundo", diocese: "Vaticano", canal: "VaticanNewsPT", so: /missa|celebra|eucarist|v[ií]g[ií]lia|v[eé]speras|ordena|ter[cç]o|ros[aá]rio|angelus|regina|canoniza|beatifica/i },
];

const entidades = (t: string) =>
  t.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

async function liveDoCanal(canal: string): Promise<{ url: string; titulo: string } | null> {
  try {
    const r = await fetch(`https://www.youtube.com/@${canal}/live`, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "Accept-Language": "pt-BR,pt;q=0.9" },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return null;
    const html = await r.text();
    if (!html.includes('"isLiveNow":true')) return null;
    const id = html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})"/)?.[1];
    if (!id) return null;
    const titulo = entidades(html.match(/<meta name="title" content="([^"]*)"/)?.[1] ?? "");
    return { url: `https://www.youtube.com/watch?v=${id}`, titulo };
  } catch {
    return null;
  }
}

/** Lives do YouTube agora (relidas a cada 2 minutos). */
async function livesDoYoutube(): Promise<Record<string, AoVivo>> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 120, expire: 600 });
  const achadas = await Promise.all(CANAIS.map(async (c) => ({ c, live: await liveDoCanal(c.canal) })));
  const out: Record<string, AoVivo> = {};
  for (const { c, live } of achadas) {
    if (!live || out[c.secao] || (c.so && !c.so.test(live.titulo))) continue;
    out[c.secao] = { url: live.url, diocese: c.diocese, titulo: live.titulo || undefined };
  }
  return out;
}

/** Live de cada seção: a cadastrada no painel (até a hora marcada) vem antes da achada no YouTube. */
export async function livesPorSecao(): Promise<Record<string, AoVivo>> {
  const [site, yt] = await Promise.all([lerSite(), livesDoYoutube()]);
  const out = { ...yt };
  const s = site.secoes.find((x) => x.tipo === "sua-diocese");
  if (s?.video && aindaNoAr(s.ate, agoraSP())) out[secaoDaDiocese(s.rotulo)] = { url: s.video, diocese: s.rotulo, titulo: s.titulo, ate: s.ate };
  return out;
}

/** A live do painel, para a seção Minha diocese. */
export async function liveDoPainel(): Promise<AoVivo | null> {
  const s = (await lerSite()).secoes.find((x) => x.tipo === "sua-diocese");
  return s?.video ? { url: s.video, diocese: s.rotulo, titulo: s.titulo, ate: s.ate } : null;
}
