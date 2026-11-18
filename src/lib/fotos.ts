import "server-only";
import { cacheLife } from "next/cache";
import { SITE } from "@/lib/site";

const UA = { "User-Agent": `conexaocatolica-portal/1.0 (+${SITE.url})` };
const IGREJA = /igreja|church|catedral|cathedral|\bse\b|par[oó]quia|parish|matriz|capela|chapel|santu[aá]rio|sanctuary|bas[ií]lica|mosteiro|convento/i;
const MAPA = /\bmapa?\b|map_|locator|localiza|diocese|di[oó]cesis|bras[aã]o|coat_of_arms|logo|\.svg|\.pdf|esgoto|museu|candeeiro/i;
const GENERICAS = new Set(["igreja", "paroquia", "catedral", "capela", "matriz", "santuario", "basilica", "diocese", "arquidiocese", "nossa", "senhora", "sao", "santa", "santo", "dos", "das", "del", "the"]);

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const palavras = (s: string) => semAcento(s).split(/[^a-z0-9]+/).filter((p) => p.length > 2 && !GENERICAS.has(p));

type Pagina = { title: string; imageinfo?: { thumburl?: string; mime?: string }[]; coordinates?: { lat: number; lon: number }[] };

/** Foto de uma igreja: a mais próxima no Wikimedia Commons cujo título fala da igreja (nome ou palavra como "igreja", "matriz"). */
export async function fotoPerto(lat: number, lon: number, nome: string, raio = 150): Promise<string | null> {
  "use cache";
  try {
    const url = `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({
      action: "query",
      format: "json",
      generator: "geosearch",
      ggscoord: `${lat}|${lon}`,
      ggsradius: String(raio),
      ggslimit: "40",
      ggsnamespace: "6",
      prop: "imageinfo|coordinates",
      iiprop: "url|mime",
      iiurlwidth: "640",
    })}`;
    const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(String(r.status));
    const d = (await r.json()) as { query?: { pages?: Record<string, Pagina> } };
    const chaves = palavras(nome);
    let melhor: { foto: string; nota: number } | null = null;
    for (const p of Object.values(d.query?.pages ?? {})) {
      const info = p.imageinfo?.[0];
      if (!info?.thumburl || !/jpe?g|png|webp/.test(info.mime ?? "")) continue;
      const titulo = semAcento(p.title);
      // Só fotos de igreja: o nome da cidade no título não basta (traria fotos de ruas)
      if (!IGREJA.test(titulo) || MAPA.test(titulo)) continue;
      const acertos = chaves.filter((c) => titulo.includes(c)).length;
      const c = p.coordinates?.[0];
      const metros = c ? Math.hypot((c.lat - lat) * 111_000, (c.lon - lon) * 111_000 * Math.cos((lat * Math.PI) / 180)) : raio;
      const nota = acertos * 3 - metros / raio;
      if (!melhor || nota > melhor.nota) melhor = { foto: info.thumburl, nota };
    }
    cacheLife({ stale: 86400 * 7, revalidate: 86400 * 30, expire: 86400 * 90 });
    return melhor?.foto ?? null;
  } catch {
    cacheLife({ stale: 60, revalidate: 600, expire: 3600 });
    return null;
  }
}
