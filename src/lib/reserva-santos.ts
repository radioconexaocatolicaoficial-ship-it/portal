import "server-only";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { EventoDiocese } from "./agenda-santos";
import { pastaDados } from "./baixada-dados";
import type { Article } from "./news";
import semente from "./reserva-santos.json";

/**
 * Reserva das notícias e da agenda da Diocese de Santos.
 * O site da diocese às vezes barra servidores de hospedagem (verificação do Cloudflare);
 * nesses momentos o portal mostra a última leitura boa, guardada em disco, em vez de uma seção vazia.
 * Sem nada em disco, usa a semente que acompanha o código.
 */
export type Reserva = { noticias: Article[]; agenda: EventoDiocese[]; em: string };

const arquivo = () => path.join(pastaDados(), "reserva-santos.json");

export function lerReserva(): Reserva {
  try {
    const r = JSON.parse(readFileSync(arquivo(), "utf-8")) as Reserva;
    if (r.noticias?.length || r.agenda?.length) return { noticias: r.noticias ?? [], agenda: r.agenda ?? [], em: r.em };
  } catch {
    /* ainda sem reserva em disco */
  }
  return semente as unknown as Reserva;
}

export function salvarReserva(parte: Partial<Pick<Reserva, "noticias" | "agenda">>) {
  try {
    const atual = lerReserva();
    const nova: Reserva = {
      noticias: parte.noticias?.length ? parte.noticias : atual.noticias,
      agenda: parte.agenda?.length ? parte.agenda : atual.agenda,
      em: new Date().toISOString(),
    };
    writeFileSync(arquivo(), JSON.stringify(nova));
  } catch {
    /* sem disco disponível: segue sem guardar */
  }
}
