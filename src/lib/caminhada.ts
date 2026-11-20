/** Caminhada da Ressurreição 2027 (43ª edição): Sábado de Aleluia, saída da Basílica da Penha. */
export const CAMINHADA_INICIO = new Date("2027-03-27T00:00:00-03:00").getTime();
export const CAMINHADA_SITE = "https://www.caminhadadaressurreicao.com/";

const ics = (s: string) => s.replace(/[,;\\]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

/** Arquivo .ics da Caminhada, para o visitante salvar na agenda do celular ou do computador. */
export function icsCaminhada(): string {
  const agora = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Radio Conexao Catolica//Portal//PT-BR",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:caminhada-ressurreicao-2027@conexaocatolica.com",
    `DTSTAMP:${agora}`,
    "DTSTART:20270327T030000Z",
    "DTEND:20270327T130000Z",
    `SUMMARY:${ics("Caminhada da Ressurreição 2027 (43ª edição)")}`,
    `DESCRIPTION:${ics("13 km da Basílica da Penha até a Catedral de São Miguel Paulista. Cobertura ao vivo na Rádio Conexão Católica: https://conexaocatolica.com")}`,
    `LOCATION:${ics("Basílica de Nossa Senhora da Penha, São Paulo - SP")}`,
    `URL:${CAMINHADA_SITE}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    "DESCRIPTION:Amanhã é a Caminhada da Ressurreição",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

/** Baixa um .ics no navegador. */
export function baixarIcs(nome: string, conteudo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
