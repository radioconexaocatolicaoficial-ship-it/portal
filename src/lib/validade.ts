import { cacheLife } from "next/cache";

/**
 * Validade dos cards colocados à mão no painel (Conexão Litoral): um card ou imagem que fala de datas
 * sai sozinho depois do último dia citado no texto ("12 de dezembro", "18/12"). Sem data no texto, fica até ser trocado.
 */

/** Data de hoje em São Paulo (AAAA-MM-DD), relida a cada 5 minutos. */
export async function hojeSP(): Promise<string> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

/** Último dia citado no texto, no ano mais provável perto de hoje; null se o texto não cita data. */
export function ultimaData(texto: string, hoje: string): string | null {
  const [anoHoje, mesHoje] = hoje.split("-").map(Number);
  const datas: string[] = [];
  const somar = (dia: number, mes: number, ano?: number) => {
    if (!(mes >= 1 && mes <= 12 && dia >= 1 && dia <= 31)) return;
    let a = ano && ano > 1900 ? ano : anoHoje;
    if (!ano) {
      if (mes - mesHoje < -6) a += 1;
      else if (mes - mesHoje > 6) a -= 1;
    }
    datas.push(`${a}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`);
  };
  const t = texto.toLowerCase();
  for (const m of t.matchAll(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/g)) {
    const ano = m[3] ? Number(m[3].length === 2 ? `20${m[3]}` : m[3]) : undefined;
    somar(Number(m[1]), Number(m[2]), ano);
  }
  for (const m of t.matchAll(/\b(\d{1,2})º?\s+de\s+(janeiro|fevereiro|março|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)(?:\s+de\s+(\d{4}))?/g)) {
    const mes = MESES.indexOf(m[2] === "marco" ? "março" : m[2]) + 1;
    somar(Number(m[1]), mes, m[3] ? Number(m[3]) : undefined);
  }
  return datas.length ? datas.sort().at(-1)! : null;
}

/** true quando o último dia citado no texto já passou. */
export function vencido(texto: string, hoje: string): boolean {
  const ultima = ultimaData(texto, hoje);
  return ultima !== null && ultima < hoje;
}
