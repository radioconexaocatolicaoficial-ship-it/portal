"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { DiaCalendario } from "@/lib/musicas";
import { ehFimDeSemana, grauDe, NOME_GRAU } from "./festas";

/**
 * Calendário das celebrações em duas colunas: à esquerda as próximas missas, à direita o mês
 * num calendário de mesa (argolas, mês e ano no topo, dias em grade). Abre no mês de hoje.
 */
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const NOMES_SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

/** Nome curto para caber no quadradinho do dia: sem "Ano A/B/C", sem o que vem depois de " - " e sem "Solenidade de". */
const nomeCurto = (t: string) =>
  t
    .replace(/\s*-\s*Ano [ABC]\b.*$/i, "")
    .replace(/\s+-\s+.*$/, "")
    .replace(/^(Solenidade|Festa|Memória)( de| da| do| dos| das)?\s+/i, "")
    .replace(/Domingo do Tempo Comum/i, "Dom. Tempo Comum")
    .trim();

/** Data de hoje em São Paulo ("aaaa-mm-dd"); null no servidor. */
const hojeIso = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
const useHoje = () =>
  useSyncExternalStore(
    () => () => {},
    hojeIso,
    () => null,
  );

export function Calendario({ dias, cabecalho }: { dias: DiaCalendario[]; cabecalho?: React.ReactNode }) {
  const hoje = useHoje();
  const porData = useMemo(() => new Map(dias.map((d) => [d.iso, d])), [dias]);
  const meses = useMemo(() => [...new Set(dias.map((d) => d.iso.slice(0, 7)))], [dias]);
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const mesInicial = hoje && meses.includes(hoje.slice(0, 7)) ? hoje.slice(0, 7) : (meses.find((m) => !hoje || m >= hoje.slice(0, 7)) ?? meses[meses.length - 1]);
  const mes = escolhido ?? mesInicial;
  const proximas = dias.filter((d) => !hoje || d.iso >= hoje).slice(0, 5);

  if (!dias.length) return <p className="text-[var(--tinta-2)]">O calendário das celebrações ainda não foi carregado.</p>;

  const [ano, m] = mes.split("-").map(Number);
  const primeiro = new Date(ano, m - 1, 1).getDay();
  const total = new Date(ano, m, 0).getDate();
  const i = meses.indexOf(mes);
  const nomeMes = MESES[m - 1].charAt(0).toUpperCase() + MESES[m - 1].slice(1);

  return (
    <div className="mp-duas mp-duas-cal">
      <div className="mp-col-esq">
        {cabecalho}
        <h3 id="prox-t" className="mp-sub">
          Próximas missas
        </h3>
        <ul className="mp-proximas" aria-labelledby="prox-t">
          {proximas.map((d) => {
            const dt = new Date(`${d.iso}T12:00:00`);
            const grau = grauDe(d.t, d.iso);
            return (
              <li key={d.iso}>
                <Link href={`/musicas/dia/${d.s}`} className="mp-dia">
                  <span className="mp-dia-data">
                    <strong>{dt.getDate()}</strong>
                    <span>{MESES[dt.getMonth()].slice(0, 3)}</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold leading-snug">{d.t}</span>
                    <span className="text-sm text-[var(--tinta-2)]">
                      {NOMES_SEMANA[dt.getDay()]}
                      {hoje === d.iso ? ", hoje" : ""}
                    </span>
                    {grau !== "comum" && <span className={`ec-grau grau-${grau} ml-2`}>{NOME_GRAU[grau]}</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <section aria-labelledby="cal-t" className="mp-mesa">
        <div className="mp-mesa-folha">
          <div className="mp-mesa-topo">
            <h3 id="cal-t">
              <span className="mp-mesa-mes">{nomeMes}</span>
              <span className="mp-mesa-ano">{ano}</span>
            </h3>
            <span className="mp-mesa-setas">
              <button type="button" onClick={() => setEscolhido(meses[i - 1])} disabled={i <= 0} aria-label="Mês anterior">
                ‹
              </button>
              <button type="button" onClick={() => setEscolhido(meses[i + 1])} disabled={i >= meses.length - 1} aria-label="Próximo mês">
                ›
              </button>
            </span>
          </div>
          <div className="mp-mesa-grade" role="grid" aria-label={`Celebrações de ${MESES[m - 1]} de ${ano}`}>
            {SEMANA.map((s, k) => (
              <span key={s} className={`mp-mesa-cab${k === 0 ? " dom" : ""}`} aria-hidden="true">
                {s}
              </span>
            ))}
            {Array.from({ length: primeiro }, (_, k) => (
              <span key={`v${k}`} className="mp-mesa-dia vazio" aria-hidden="true" />
            ))}
            {Array.from({ length: total }, (_, k) => {
              const iso = `${mes}-${String(k + 1).padStart(2, "0")}`;
              const d = porData.get(iso);
              const grau = d ? grauDe(d.t, iso) : null;
              const dom = new Date(`${iso}T12:00:00`).getDay() === 0;
              const classe = `mp-mesa-dia${d ? ` tem grau-${grau}` : ""}${dom ? " dom" : ""}${ehFimDeSemana(iso) ? " fds" : ""}${hoje === iso ? " hoje" : ""}${hoje && iso < hoje ? " passou" : ""}`;
              return d ? (
                <Link key={iso} href={`/musicas/dia/${d.s}`} className={classe} title={d.t} aria-label={`${k + 1} de ${MESES[m - 1]}: ${d.t}${grau !== "comum" && grau ? ` (${NOME_GRAU[grau]})` : ""}`}>
                  <b>{k + 1}</b>
                  {grau !== "comum" && grau !== "sabado" && <small aria-hidden="true">{nomeCurto(d.t)}</small>}
                </Link>
              ) : (
                <span key={iso} className={classe} aria-hidden="true">
                  <b>{k + 1}</b>
                </span>
              );
            })}
          </div>
          <ul className="mp-mesa-legenda" aria-label="Legenda do calendário">
            <li>
              <i className="comum" aria-hidden="true" /> Missa com cantos
            </li>
            <li>
              <i className="festa" aria-hidden="true" /> Festa ou memória
            </li>
            <li>
              <i className="solene" aria-hidden="true" /> Solenidade
            </li>
            <li>
              <i className="hoje" aria-hidden="true" /> Hoje
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
