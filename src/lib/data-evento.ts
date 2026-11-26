import type { Article } from "./news";

/**
 * Data do evento achada no texto da matéria. As fontes só informam a data de publicação, então o dia do evento
 * vem do que está escrito: "29 de agosto", "13 e 14 de dezembro de 2026", "26/02", "15/03/2026".
 */
const MESES: Record<string, number> = {
  janeiro: 1, fevereiro: 2, marco: 3, abril: 4, maio: 5, junho: 6,
  julho: 7, agosto: 8, setembro: 9, outubro: 10, novembro: 11, dezembro: 12,
};
const POR_EXTENSO =
  /\b(\d{1,2})(?:º|°)?((?:\s*(?:,|e|a|ao)\s*\d{1,2}(?:º|°)?)*)\s+de\s+(janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)(?:\s+de\s+(\d{4}))?/g;
const NUMERICA = /(?<![\d/])(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?![\d/])/g;
const DIA = 86_400_000;

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const meiaNoite = (ymd: string) => Date.parse(`${ymd}T00:00:00Z`);
const ymd = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Dia (AAAA-MM-DD) no fuso de São Paulo. */
export const diaSP = (t: number | string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(t));

export function datasDoEvento(a: Pick<Article, "title" | "summary" | "body" | "date">): { inicio: string; fim: string } | null {
  const texto = norm(`${a.title} ${a.summary} ${a.body.join(" ")}`).slice(0, 4000);
  const pub = meiaNoite(diaSP(a.date));
  const anoPub = new Date(pub).getUTCFullYear();
  const datas: number[] = [];

  const somar = (d: number, m: number, ano?: number) => {
    if (d < 1 || d > 31 || m < 1 || m > 12) return;
    let t = Date.UTC(ano ?? anoPub, m - 1, d);
    // Sem ano e bem antes da publicação: é o ano seguinte (ex.: em novembro, "15 de março"), mas só se ficar a
    // poucos meses dela. Algumas fontes atualizam a data das matérias antigas, e "26 de fevereiro" numa matéria
    // "de junho" é o fevereiro que passou, não o do ano seguinte.
    if (ano === undefined && t < pub - 60 * DIA) {
      const seguinte = Date.UTC(anoPub + 1, m - 1, d);
      if (seguinte - pub <= 150 * DIA) t = seguinte;
    }
    if (Math.abs(t - pub) <= 400 * DIA) datas.push(t);
  };

  for (const m of texto.matchAll(POR_EXTENSO)) {
    const dias = [m[1], ...(m[2].match(/\d{1,2}/g) ?? [])];
    for (const d of dias) somar(Number(d), MESES[m[3]], m[4] ? Number(m[4]) : undefined);
  }
  for (const m of texto.matchAll(NUMERICA)) {
    const ano = m[3] ? (m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3])) : undefined;
    somar(Number(m[1]), Number(m[2]), ano);
  }
  if (!datas.length) return null;

  // Datas a partir da publicação são as do evento; as anteriores costumam ser lembranças de edições passadas.
  const seguintes = datas.filter((t) => t >= pub - DIA);
  const uso = seguintes.length ? seguintes : datas;
  return { inicio: ymd(Math.min(...uso)), fim: ymd(Math.max(...uso)) };
}
