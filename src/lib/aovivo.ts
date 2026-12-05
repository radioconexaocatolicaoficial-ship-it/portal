/** Transmissão ao vivo de uma diocese (link do YouTube, do Facebook ou do Instagram). */
export type AoVivo = { url: string; diocese?: string; titulo?: string; ate?: string };

/** Agora em São Paulo no formato do campo do painel: AAAA-MM-DDTHH:MM. */
export const agoraSP = () => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date())
      .map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
};

/** Só a data (AAAA-MM-DD) vale até o fim daquele dia; com hora, até a hora marcada. */
export const aindaNoAr = (ate: string | undefined, agora: string) => !ate || (ate.length <= 10 ? agora.slice(0, 10) <= ate : agora < ate);

export const semAcento = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/^arqui/, "");

/** Seção da página Conexão Notícias em que entra a live de uma diocese (pelo nome digitado no painel). */
export function secaoDaDiocese(diocese: string | undefined): string {
  const d = semAcento(diocese ?? "");
  if (/sao miguel|conexao catolica|radio/.test(d)) return "conexao-catolica";
  if (/santos|litoral/.test(d)) return "conexao-litoral";
  if (/vatican|papa|roma|santa se/.test(d)) return "conexao-mundo";
  if (/sao paulo/.test(d)) return "conexao-sao-paulo";
  return "conexao-brasil";
}
