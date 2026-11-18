"use client";

import { useState, useSyncExternalStore } from "react";
import type { DiaCalendario } from "@/lib/musicas";
import { type Resolvedor, somarMeses } from "./calendario-livre";
import { ehFimDeSemana, hojeEmSaoPaulo, NOME_GRAU, type Grau } from "./festas";

/** Peças comuns do calendário do Espaço do Músico (card, janela dos cantos e Salmista). */
export const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export const NOMES_SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

export const useHoje = () =>
  useSyncExternalStore(
    () => () => {},
    hojeEmSaoPaulo,
    () => null,
  );

export const dataDe = (iso: string) => new Date(`${iso}T12:00:00`);
export const dataPorExtenso = (iso: string) => {
  const d = dataDe(iso);
  return `${NOMES_SEMANA[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`;
};

export type Dia = DiaCalendario & { grau: Grau };

const nomeDoMes = (mes: string) => {
  const [a, m] = mes.split("-").map(Number);
  const n = MESES[m - 1];
  return `${n.charAt(0).toUpperCase()}${n.slice(1)} ${a}`;
};

/** Cabeçalho do calendário: ano e mês anteriores e seguintes, sem limite; o nome do mês volta para hoje. */
export function NavMes({ mes, hoje, onMudar, claro }: { mes: string; hoje: string | null; onMudar: (mes: string) => void; claro?: boolean }) {
  const seta = claro ? "ec-mes-seta" : "ec-seta";
  const mesHoje = hoje?.slice(0, 7);
  return (
    <div className={claro ? "ec-nav-mes" : "ec-card-mes"}>
      <span className="ec-setas">
        <button type="button" className={`${seta} ec-seta-ano`} onClick={() => onMudar(somarMeses(mes, -12))} aria-label="Ano anterior">
          «
        </button>
        <button type="button" className={seta} onClick={() => onMudar(somarMeses(mes, -1))} aria-label="Mês anterior">
          ‹
        </button>
      </span>
      {mesHoje && mesHoje !== mes ? (
        <button type="button" className="ec-mes-rotulo" onClick={() => onMudar(mesHoje)} aria-live="polite">
          <span className="font-extrabold">{nomeDoMes(mes)}</span>
          <span className="ec-mes-hoje">Voltar para hoje</span>
        </button>
      ) : (
        <p className="ec-mes-rotulo font-extrabold" aria-live="polite">
          {nomeDoMes(mes)}
        </p>
      )}
      <span className="ec-setas">
        <button type="button" className={seta} onClick={() => onMudar(somarMeses(mes, 1))} aria-label="Próximo mês">
          ›
        </button>
        <button type="button" className={`${seta} ec-seta-ano`} onClick={() => onMudar(somarMeses(mes, 12))} aria-label="Próximo ano">
          »
        </button>
      </span>
    </div>
  );
}

/** Calendário do mês dentro da janela: dias com missa, sábados e domingos e festas em destaque. */
export function MesCompacto({ resolver, escolhido, hoje, onEscolher }: { resolver: Resolvedor; escolhido: string; hoje: string | null; onEscolher: (iso: string) => void }) {
  const [mes, setMes] = useState(escolhido.slice(0, 7));
  const [ano, m] = mes.split("-").map(Number);
  const primeiro = new Date(ano, m - 1, 1).getDay();
  const total = new Date(ano, m, 0).getDate();

  return (
    <div className="ec-mes">
      <NavMes mes={mes} hoje={hoje} onMudar={setMes} claro />
      <div className="mp-grade mt-2">
        {["D", "S", "T", "Q", "Q", "S", "S"].map((s, j) => (
          <span key={j} className={`mp-grade-cab${j === 0 || j === 6 ? " fds" : ""}`} aria-hidden="true">
            {s}
          </span>
        ))}
        {Array.from({ length: primeiro }, (_, j) => (
          <span key={`v${j}`} aria-hidden="true" />
        ))}
        {Array.from({ length: total }, (_, j) => {
          const iso = `${mes}-${String(j + 1).padStart(2, "0")}`;
          const d = resolver(iso);
          const classe = `mp-grade-dia${d ? ` tem grau-${d.grau}` : ""}${ehFimDeSemana(iso) ? " fds" : ""}${hoje === iso ? " hoje" : ""}${iso === escolhido ? " escolhido" : ""}`;
          return d ? (
            <button
              key={iso}
              type="button"
              className={classe}
              onClick={() => onEscolher(iso)}
              aria-pressed={iso === escolhido}
              aria-label={`${dataPorExtenso(iso)}: ${d.t}${d.grau !== "comum" ? ` (${NOME_GRAU[d.grau]})` : ""}`}
            >
              {j + 1}
            </button>
          ) : (
            <span key={iso} className={classe} aria-hidden="true">
              {j + 1}
            </span>
          );
        })}
      </div>
      <Legenda />
    </div>
  );
}

export function Legenda() {
  return (
    <ul className="ec-legenda" aria-label="Legenda do calendário">
      <li>
        <span className="ec-leg grau-solenidade" aria-hidden="true" /> Solenidade
      </li>
      <li>
        <span className="ec-leg grau-festa" aria-hidden="true" /> Festa ou memória
      </li>
      <li>
        <span className="ec-leg fds" aria-hidden="true" /> Sábado e domingo
      </li>
    </ul>
  );
}
