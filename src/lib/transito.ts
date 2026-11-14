import { cacheLife, cacheTag } from "next/cache";

/**
 * Lentidão na cidade de São Paulo, pela CET (Companhia de Engenharia de Tráfego),
 * lida do quadro "Trânsito Agora" do site oficial: km de lentidão por região e a tendência
 * (estável, em alta ou em queda). Atualizada a cada 3 minutos.
 */
export type RegiaoCet = { nome: string; km: number; pct: number; tendencia: "alta" | "baixa" | "estavel" | null };
export type TransitoCet = { regioes: RegiaoCet[]; totalKm: number; lidoEm: string | null };

/** Velocidade agora num trecho de via (TomTom), comparada com a velocidade normal da via. */
export type Fluxo = {
  disponivel: boolean;
  atual?: number;
  normal?: number;
  situacao?: "livre" | "moderado" | "lento" | "parado" | "interditado";
  /** classe da via: 0 = rodovia, 1-2 = avenidas principais */
  classe?: number;
};

const FONTE = "https://www.cetsp.com.br/transito-agora/transito-nas-principais-vias.aspx";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";

export async function getTransitoCet(): Promise<TransitoCet> {
  "use cache";
  cacheTag("transito");
  try {
    const res = await fetch(FONTE, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(9000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const regioes: RegiaoCet[] = [];
    const re = /<h3>\s*([^<]+?)\s*<\/h3>\s*<p>\s*Lentid[ãa]o:\s*<strong>\s*([\d.,]+)\s*km\s*\(\s*([\d.,]+)\s*%\s*\)\s*<\/strong>\s*(?:<img[^>]*src="[^"]*\/([A-Z_]+)\.gif")?/gi;
    for (const m of html.matchAll(re)) {
      const icone = (m[4] ?? "").toUpperCase();
      regioes.push({
        nome: m[1].trim(),
        km: Number(m[2].replace(/\./g, "").replace(",", ".")),
        pct: Number(m[3].replace(",", ".")),
        tendencia: icone.includes("ALTA") || icone.includes("SUB") ? "alta" : icone.includes("BAIX") || icone.includes("DESC") ? "baixa" : icone.includes("EST") ? "estavel" : null,
      });
    }
    if (!regioes.length) throw new Error("sem dados");
    cacheLife({ stale: 60, revalidate: 180, expire: 900 });
    return { regioes, totalKm: regioes.reduce((s, r) => s + r.km, 0), lidoEm: new Date().toISOString() };
  } catch {
    // Site fora do ar: tenta de novo em pouco tempo.
    cacheLife({ stale: 30, revalidate: 60, expire: 120 });
    return { regioes: [], totalKm: 0, lidoEm: null };
  }
}
