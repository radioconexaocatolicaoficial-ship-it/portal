/** Programação da Rádio Conexão Católica (a mesma do site radio.conexaocatolica.com). */

export type Dia = "Seg-Sex" | "Sábado" | "Domingo";
export type Programa = { dia: Dia; hora: string; nome: string; desc: string };

export const PROGRAMACAO: Programa[] = [
  { dia: "Seg-Sex", hora: "06:00", nome: "Manhã com Fé", desc: "Louvor, oração e Palavra para começar o dia." },
  { dia: "Seg-Sex", hora: "08:00", nome: "Santa Missa pelas Almas", desc: "Com Padre PH, ao vivo." },
  { dia: "Seg-Sex", hora: "10:00", nome: "Terço das Crianças", desc: "Rezando juntos pela família." },
  { dia: "Seg-Sex", hora: "12:00", nome: "Ângelus", desc: "Oração do meio-dia com reflexão." },
  { dia: "Seg-Sex", hora: "15:00", nome: "Hora da Misericórdia", desc: "Coroa da Misericórdia Divina." },
  { dia: "Seg-Sex", hora: "18:00", nome: "Terço da Família", desc: "Rezando o terço ao entardecer." },
  { dia: "Seg-Sex", hora: "21:00", nome: "Noite de Louvor", desc: "Música católica e adoração." },
  { dia: "Sábado", hora: "09:00", nome: "Encontro de Oração", desc: "Formação e espiritualidade." },
  { dia: "Sábado", hora: "11:00", nome: "Terço da Misericórdia", desc: "Oração comunitária ao vivo." },
  { dia: "Sábado", hora: "15:00", nome: "Hora Santa", desc: "Adoração ao Santíssimo Sacramento." },
  { dia: "Sábado", hora: "19:00", nome: "Louvor da Noite", desc: "Música e adoração ao entardecer." },
  { dia: "Domingo", hora: "08:00", nome: "Terço Matinal", desc: "Começando o domingo em oração." },
  { dia: "Domingo", hora: "10:00", nome: "Missa Dominical", desc: "Santa Missa ao vivo." },
  { dia: "Domingo", hora: "15:00", nome: "Hora da Misericórdia", desc: "Coroa da Misericórdia Divina." },
  { dia: "Domingo", hora: "19:00", nome: "Domingo de Louvor", desc: "Especial de música e adoração." },
];

export const MUSICAL = { nome: "Conexão Musical", desc: "Música católica 24 horas, entre um programa e outro." };

/** Programa no ar agora, pelo horário de Brasília (cada programa dura uma hora; fora deles, Conexão Musical). */
export function programaAgora(agora: Date): { nome: string; desc: string; hora?: string } {
  const sp = new Date(agora.toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
  const dow = sp.getDay();
  const dia: Dia = dow === 0 ? "Domingo" : dow === 6 ? "Sábado" : "Seg-Sex";
  const h = sp.getHours();
  const p = PROGRAMACAO.find((x) => x.dia === dia && Number(x.hora.slice(0, 2)) === h);
  return p ?? MUSICAL;
}
