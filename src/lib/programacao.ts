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

/**
 * Programação em uso. Começa com a lista acima e é trocada pela que a equipe salva no painel
 * (/admin/programacao): o layout entrega a lista salva na página e o navegador ainda confere /api/programacao.
 */
let ATUAL: Programa[] = PROGRAMACAO;
let versao = 0;
export const EVENTO_PROGRAMACAO = "cc:programacao";

/** Confere e organiza uma lista vinda de fora (painel ou API): só itens válidos, em ordem de dia e hora. */
export function normalizarProgramacao(lista: unknown): Programa[] {
  if (!Array.isArray(lista)) return [];
  const DIAS: Dia[] = ["Seg-Sex", "Sábado", "Domingo"];
  return lista
    .map((p) => p as Partial<Programa>)
    .filter((p): p is Programa => DIAS.includes(p.dia as Dia) && /^([01]\d|2[0-3]):[0-5]\d$/.test(String(p.hora)) && Boolean(String(p.nome ?? "").trim()))
    .map((p) => ({ dia: p.dia, hora: p.hora, nome: String(p.nome).trim().slice(0, 80), desc: String(p.desc ?? "").trim().slice(0, 160) }))
    .sort((a, b) => DIAS.indexOf(a.dia) - DIAS.indexOf(b.dia) || a.hora.localeCompare(b.hora));
}

/** Troca a programação em uso (sem efeito se for igual) e avisa os componentes da tela. */
export function definirProgramacao(lista: Programa[]) {
  const nova = normalizarProgramacao(lista);
  if (!nova.length || JSON.stringify(nova) === JSON.stringify(ATUAL)) return;
  ATUAL = nova;
  versao++;
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENTO_PROGRAMACAO));
}
export const programacaoAtual = () => ATUAL;
export const versaoProgramacao = () => versao;

export const MUSICAL = { nome: "Conexão Musical", desc: "Música católica 24 horas, entre um programa e outro." };

/** Programa no ar agora, pelo horário de Brasília (cada programa dura uma hora; fora deles, Conexão Musical). */
export function programaAgora(agora: Date): { nome: string; desc: string; hora?: string } {
  const sp = new Date(agora.toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
  const dow = sp.getDay();
  const dia: Dia = dow === 0 ? "Domingo" : dow === 6 ? "Sábado" : "Seg-Sex";
  const h = sp.getHours();
  const p = ATUAL.find((x) => x.dia === dia && Number(x.hora.slice(0, 2)) === h);
  return p ?? MUSICAL;
}

export type FaixaHoje = { hora: string; fim: string; nome: string; desc: string; estado: "past" | "now" | "" };

const diaDe = (dow: number): Dia => (dow === 0 ? "Domingo" : dow === 6 ? "Sábado" : "Seg-Sex");
const minutos = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
const hhmm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Hora e dia da semana em Brasília. */
export function agoraBrasilia(agora: Date) {
  const sp = new Date(agora.toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
  return { dow: sp.getDay(), min: sp.getHours() * 60 + sp.getMinutes() + sp.getSeconds() / 60, data: sp };
}

/** Programas de hoje (cada um dura 1 hora), marcados como encerrado, no ar ou a seguir. */
export function programacaoDeHoje(agora: Date): FaixaHoje[] {
  const { dow, min } = agoraBrasilia(agora);
  return ATUAL.filter((p) => p.dia === diaDe(dow)).map((p) => {
    const ini = minutos(p.hora);
    const fim = ini + 60;
    return { hora: p.hora, fim: hhmm(fim), nome: p.nome, desc: p.desc, estado: min >= fim ? "past" : min >= ini ? "now" : "" };
  });
}

/** O que está no ar agora, o que vem a seguir e quanto do programa atual já passou (0 a 1). */
export function noAr(agora: Date) {
  const { dow, min } = agoraBrasilia(agora);
  const hoje = ATUAL.filter((p) => p.dia === diaDe(dow)).map((p) => ({ ...p, ini: minutos(p.hora) }));
  const atual = hoje.find((p) => min >= p.ini && min < p.ini + 60);
  const prox = hoje.find((p) => p.ini > min) ?? (() => {
    const amanha = ATUAL.find((p) => p.dia === diaDe((dow + 1) % 7));
    return amanha ? { ...amanha, ini: minutos(amanha.hora) + 1440 } : undefined;
  })();
  if (atual) {
    return { nome: atual.nome, desc: atual.desc, aoVivo: true, faixa: `${atual.hora} – ${hhmm(atual.ini + 60)}`, pct: (min - atual.ini) / 60, prox };
  }
  const anterior = [...hoje].reverse().find((p) => p.ini + 60 <= min);
  const ini = anterior ? anterior.ini + 60 : 0;
  const fim = prox ? prox.ini : 1440;
  return { nome: MUSICAL.nome, desc: MUSICAL.desc, aoVivo: false, faixa: prox ? `até ${prox.hora}` : "", pct: Math.min(1, (min - ini) / Math.max(1, fim - ini)), prox };
}
