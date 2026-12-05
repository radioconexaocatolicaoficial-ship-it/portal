import "server-only";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { EventoSP } from "./conexao-sp";
import { pastaDados } from "./baixada-dados";
import semente from "./agenda-santos-semente.json";

/**
 * Reserva da agenda de eventos da Diocese de Santos (diocesedesantos.org.br/eventos), mês a mês.
 * O site da diocese às vezes barra o servidor da hospedagem; aí a Conexão Litoral mostra a última leitura boa
 * (guardada na pasta de dados) em vez de sumir com os "Próximos eventos". Sem nada em disco, usa a semente do código.
 */
type Reserva = { em: string; meses: Record<string, EventoSP[]> };

const arquivo = () => path.join(pastaDados(), "agenda-santos-eventos.json");

function ler(): Reserva {
  try {
    const r = JSON.parse(readFileSync(arquivo(), "utf-8")) as Reserva;
    if (r.meses) return { em: r.em, meses: { ...(semente as Reserva).meses, ...r.meses } };
  } catch {
    /* ainda sem reserva em disco */
  }
  return semente as Reserva;
}

/** Eventos guardados de um mês ("AAAA-MM"). */
export function agendaReservada(mes: string): EventoSP[] {
  return ler().meses[mes] ?? [];
}

/** Guarda a leitura boa de um mês. */
export function guardarAgenda(mes: string, itens: EventoSP[]) {
  if (!itens.length) return;
  try {
    const atual = ler();
    if (JSON.stringify(atual.meses[mes]) === JSON.stringify(itens)) return;
    writeFileSync(arquivo(), JSON.stringify({ em: new Date().toISOString(), meses: { ...atual.meses, [mes]: itens } }));
  } catch {
    /* sem disco disponível: segue sem guardar */
  }
}
