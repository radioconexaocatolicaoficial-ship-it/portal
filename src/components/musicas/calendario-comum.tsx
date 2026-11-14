"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { DiaCalendario } from "@/lib/musicas";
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


/** Calendário do mês dentro da janela: dias com missa, sábados e domingos e festas em destaque. */
export function MesCompacto({ dias, escolhido, hoje, onEscolher }: { dias: Dia[]; escolhido: string; hoje: string | null; onEscolher: (iso: string) => void }) {
  const porData = useMemo(() => new Map(dias.map((d) => [d.iso, d])), [dias]);
  const meses = useMemo(() => [...new Set(dias.map((d) => d.iso.slice(0, 7)))], [dias]);
  const [mes, setMes] = useState(escolhido.slice(0, 7));
  const k = meses.indexOf(mes);
  const [ano, m] = mes.split("-").map(Number);
  const primeiro = new Date(ano, m - 1, 1).getDay();
  const total = new Date(ano, m, 0).getDate();

  return (
    <div className="ec-mes">
      <div className="flex items-center justify-between">
        <button type="button" className="ec-mes-seta" onClick={() => setMes(meses[k - 1])} disabled={k <= 0} aria-label="Mês anterior">
          ‹
        </button>
        <p className="font-extrabold first-letter:uppercase" aria-live="polite">
          {MESES[m - 1]} de {ano}
        </p>
        <button type="button" className="ec-mes-seta" onClick={() => setMes(meses[k + 1])} disabled={k >= meses.length - 1} aria-label="Próximo mês">
          ›
        </button>
      </div>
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
          const d = porData.get(iso);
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
