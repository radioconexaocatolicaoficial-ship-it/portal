/**
 * Grau da celebração para destacar no calendário: solenidades e festas da Igreja, memórias, domingos e sábados.
 * Vem do nome da celebração (como no Músicas para Missa) e do dia da semana.
 */
export type Grau = "solenidade" | "festa" | "memoria" | "domingo" | "sabado" | "comum";

const SOLENIDADES =
  /solenidade|natal do senhor|natividade do senhor|p[áa]scoa|pentecostes|ascens[ãa]o do senhor|corpus christi|sant[íi]ssimo corpo|sant[íi]ssima trindade|sagrado cora[çc][ãa]o de jesus|imaculada concei[çc][ãa]o|assun[çc][ãa]o de nossa senhora|todos os santos|aparecida|epifania|cristo,? rei|m[ãa]e de deus|anuncia[çc][ãa]o do senhor|s[ãa]o jos[ée],? esposo|s[ãa]o pedro e s[ãa]o paulo|quarta-feira de cinzas|domingo de ramos|semana santa|tr[íi]duo|quinta-feira santa|sexta-feira santa|vig[íi]lia pascal/i;

export function grauDe(titulo: string, iso: string): Grau {
  if (SOLENIDADES.test(titulo)) return "solenidade";
  if (/^festa\b|\bfesta d[aeo]s?\b/i.test(titulo)) return "festa";
  if (/mem[óo]ria/i.test(titulo)) return "memoria";
  const dia = new Date(`${iso}T12:00:00`).getDay();
  if (dia === 0) return "domingo";
  if (dia === 6) return "sabado";
  return "comum";
}

export const NOME_GRAU: Record<Grau, string> = {
  solenidade: "Solenidade",
  festa: "Festa",
  memoria: "Memória",
  domingo: "Domingo",
  sabado: "Sábado",
  comum: "Dia de semana",
};

/** Fim de semana (sábado ou domingo), qualquer que seja a celebração. */
export const ehFimDeSemana = (iso: string) => {
  const dia = new Date(`${iso}T12:00:00`).getDay();
  return dia === 0 || dia === 6;
};

/** "Salmo Responsorial 144 (145): O Senhor está perto..." -> "Salmo responsorial" */
export function rotuloMomento(n: string) {
  const curto = n
    .split(/\s*[(:]|\s+[-–]\s+/)[0]
    .replace(/\s+\d+$/, "")
    .trim();
  return curto.charAt(0).toUpperCase() + curto.slice(1).toLowerCase();
}

/** Data de hoje em São Paulo ("aaaa-mm-dd"). */
export const hojeEmSaoPaulo = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
