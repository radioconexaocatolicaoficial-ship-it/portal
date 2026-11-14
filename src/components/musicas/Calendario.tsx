"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { DiaCalendario } from "@/lib/musicas";
import { ehFimDeSemana, grauDe, NOME_GRAU } from "./festas";
import { Legenda } from "./calendario-comum";

/** Calendário das celebrações: mês a mês, com as missas que têm sugestões de cantos. Abre no mês de hoje. */
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];
const NOMES_SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

/** Data de hoje em São Paulo ("aaaa-mm-dd"); null no servidor. */
const hojeIso = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
const useHoje = () =>
  useSyncExternalStore(
    () => () => {},
    hojeIso,
    () => null,
  );

export function Calendario({ dias }: { dias: DiaCalendario[] }) {
  const hoje = useHoje();
  const porData = useMemo(() => new Map(dias.map((d) => [d.iso, d])), [dias]);
  const meses = useMemo(() => [...new Set(dias.map((d) => d.iso.slice(0, 7)))], [dias]);
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const mesInicial = hoje && meses.includes(hoje.slice(0, 7)) ? hoje.slice(0, 7) : (meses.find((m) => !hoje || m >= hoje.slice(0, 7)) ?? meses[meses.length - 1]);
  const mes = escolhido ?? mesInicial;
  const proximas = dias.filter((d) => !hoje || d.iso >= hoje).slice(0, 6);

  if (!dias.length) return <p className="text-[var(--tinta-2)]">O calendário das celebrações ainda não foi carregado.</p>;

  const [ano, m] = mes.split("-").map(Number);
  const primeiro = new Date(ano, m - 1, 1).getDay();
  const total = new Date(ano, m, 0).getDate();
  const i = meses.indexOf(mes);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section aria-labelledby="prox-t">
        <h2 id="prox-t" className="headline text-[1.5rem] font-extrabold">
          Próximas missas
        </h2>
        <ul className="mt-3 space-y-2">
          {proximas.map((d) => {
            const dt = new Date(`${d.iso}T12:00:00`);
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
                    {grauDe(d.t, d.iso) !== "comum" && <span className={`ec-grau grau-${grauDe(d.t, d.iso)} ml-2`}>{NOME_GRAU[grauDe(d.t, d.iso)]}</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="cal-t" className="mp-cal">
        <div className="flex items-center justify-between gap-2">
          <button type="button" className="carrossel-seta-cal" onClick={() => setEscolhido(meses[i - 1])} disabled={i <= 0} aria-label="Mês anterior">
            ‹
          </button>
          <h2 id="cal-t" className="headline text-[1.4rem] font-extrabold first-letter:uppercase">
            {MESES[m - 1]} de {ano}
          </h2>
          <button type="button" className="carrossel-seta-cal" onClick={() => setEscolhido(meses[i + 1])} disabled={i >= meses.length - 1} aria-label="Próximo mês">
            ›
          </button>
        </div>
        <div className="mp-grade mt-3" role="grid" aria-label={`Celebrações de ${MESES[m - 1]} de ${ano}`}>
          {SEMANA.map((s, k) => (
            <span key={k} className={`mp-grade-cab${k === 0 || k === 6 ? " fds" : ""}`} aria-hidden="true">
              {s}
            </span>
          ))}
          {Array.from({ length: primeiro }, (_, k) => (
            <span key={`v${k}`} aria-hidden="true" />
          ))}
          {Array.from({ length: total }, (_, k) => {
            const iso = `${mes}-${String(k + 1).padStart(2, "0")}`;
            const d = porData.get(iso);
            const grau = d ? grauDe(d.t, iso) : null;
            const classe = `mp-grade-dia${d ? ` tem grau-${grau}` : ""}${ehFimDeSemana(iso) ? " fds" : ""}${hoje === iso ? " hoje" : ""}${hoje && iso < hoje ? " passou" : ""}`;
            return d ? (
              <Link key={iso} href={`/musicas/dia/${d.s}`} className={classe} title={d.t} aria-label={`${k + 1} de ${MESES[m - 1]}: ${d.t}${grau !== "comum" && grau ? ` (${NOME_GRAU[grau]})` : ""}`}>
                {k + 1}
              </Link>
            ) : (
              <span key={iso} className={classe} aria-hidden="true">
                {k + 1}
              </span>
            );
          })}
        </div>
        <Legenda />
      </section>
    </div>
  );
}
