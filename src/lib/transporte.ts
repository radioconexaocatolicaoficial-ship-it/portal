import { cacheLife, cacheTag } from "next/cache";

/**
 * Situação das linhas de metrô de São Paulo, lida da página oficial "Direto do Metrô"
 * (inclui as linhas da ViaQuatro e da ViaMobilidade que ela informa). Atualizada a cada 2 minutos.
 * Os trens da CPTM não têm fonte aberta (o site bloqueia leitura automática): o portal leva ao site oficial.
 */
/** normal: operação normal. alerta: algo fora do comum (velocidade reduzida, paralisação...). Operação transitória (horário reduzido fixo) não é alerta. */
export type Linha = { numero: string; nome: string; cor: string; situacao: string; operadora: string; detalhe: string; normal: boolean; alerta: boolean };
export type SituacaoMetro = { linhas: Linha[]; atualizado: string | null };

const FONTE = "https://www.metro.sp.gov.br/wp-content/themes/metrosp/direto-metro.php";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";

const limpar = (s: string) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export async function getSituacaoMetro(): Promise<SituacaoMetro> {
  "use cache";
  cacheTag("transporte");
  try {
    const res = await fetch(FONTE, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const linhas: Linha[] = [];
    let atualizado: string | null = null;
    const re =
      /linha-numero" style="background-color:\s*([^"]+)">([^<]+)<\/div>\s*<div class="linha-nome">([^<]+)<\/div>\s*<div class="linha-situacao"[^>]*>([^<]+)<\/div>\s*<div class="linha-info[^"]*"[^>]*data-bs-title="([^"]*)"/g;
    for (const m of html.matchAll(re)) {
      const info = m[5].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#039;/g, "'");
      const operadora = limpar(info.match(/class='title'[^>]*>([^<]*)</)?.[1] ?? "");
      const detalhe = limpar(info.match(/class='description'>([^<]*)</)?.[1] ?? "");
      const data = info.match(/atualizado em ([^)]+)\)/)?.[1];
      if (data && !atualizado) atualizado = data;
      const situacao = limpar(m[4]);
      linhas.push({
        numero: limpar(m[2]),
        nome: limpar(m[3]),
        cor: m[1].trim(),
        situacao,
        operadora,
        detalhe,
        normal: /normal/i.test(situacao),
        alerta: !/normal|transit/i.test(situacao),
      });
    }
    if (!linhas.length) throw new Error("sem linhas");
    cacheLife({ stale: 60, revalidate: 120, expire: 600 });
    return { linhas, atualizado };
  } catch {
    // Falhou: guarda por pouco tempo, para tentar de novo logo.
    cacheLife({ stale: 30, revalidate: 60, expire: 120 });
    return { linhas: [], atualizado: null };
  }
}
