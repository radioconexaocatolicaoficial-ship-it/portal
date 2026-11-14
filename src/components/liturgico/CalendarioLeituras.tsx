"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ehFimDeSemana, grauDe, hojeEmSaoPaulo, NOME_GRAU } from "@/components/musicas/festas";
import { buscarCalendario } from "./dados";

/**
 * Calendário do card do Espaço Litúrgico: todos os dias do mês, passados, de hoje e futuros.
 * Tocar num dia abre as leituras daquela data. Sábados, domingos e festas em destaque.
 */
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const NOMES_SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

const useHoje = () =>
  useSyncExternalStore(
    () => () => {},
    hojeEmSaoPaulo,
    () => null,
  );

function somarMes(mes: string, n: number) {
  const [a, m] = mes.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}

export function CalendarioLeituras() {
  const hoje = useHoje();
  const [mesEscolhido, setMesEscolhido] = useState<string | null>(null);
  const mes = mesEscolhido ?? hoje?.slice(0, 7) ?? null;
  const [festas, setFestas] = useState<Record<string, string>>({});

  // Nomes das celebrações (quando o calendário do Músicas para Missa tem o dia), para destacar as festas
  useEffect(() => {
    let vivo = true;
    buscarCalendario().then((c) => {
      if (!vivo || !c) return;
      const porIso: Record<string, string> = {};
      for (const [data, v] of Object.entries(c)) porIso[data.split("/").reverse().join("-")] = v.t;
      setFestas(porIso);
    });
    return () => {
      vivo = false;
    };
  }, []);

  const dias = useMemo(() => {
    if (!mes) return null;
    const [ano, m] = mes.split("-").map(Number);
    return { primeiro: new Date(ano, m - 1, 1).getDay(), total: new Date(ano, m, 0).getDate(), ano, m };
  }, [mes]);

  return (
    <div className="ec-card-cal">
      <div className="ec-card-mes">
        <button type="button" className="ec-seta" onClick={() => mes && setMesEscolhido(somarMes(mes, -1))} disabled={!mes} aria-label="Mês anterior">
          ‹
        </button>
        <p className="font-extrabold first-letter:uppercase" aria-live="polite">
          {dias ? `${MESES[dias.m - 1]} ${dias.ano}` : " "}
        </p>
        <button type="button" className="ec-seta" onClick={() => mes && setMesEscolhido(somarMes(mes, 1))} disabled={!mes} aria-label="Próximo mês">
          ›
        </button>
      </div>
      <div className="ec-card-grade">
        {["D", "S", "T", "Q", "Q", "S", "S"].map((s, j) => (
          <span key={j} className={`ec-card-cab${j === 0 || j === 6 ? " fds" : ""}`} aria-hidden="true">
            {s}
          </span>
        ))}
        {dias
          ? [
              ...Array.from({ length: dias.primeiro }, (_, j) => <span key={`v${j}`} aria-hidden="true" />),
              ...Array.from({ length: dias.total }, (_, j) => {
                const iso = `${mes}-${String(j + 1).padStart(2, "0")}`;
                const cel = festas[iso];
                const grau = cel ? grauDe(cel, iso) : null;
                const festa = grau === "solenidade" || grau === "festa" || grau === "memoria";
                const dt = new Date(`${iso}T12:00:00`);
                const quando = iso === hoje ? "Hoje, " : "";
                return (
                  <Link
                    key={iso}
                    href={`/espaco-liturgico?dia=${iso}#leituras`}
                    className={`ec-card-dia tem${grau ? ` grau-${grau}` : ""}${ehFimDeSemana(iso) ? " fds" : ""}${iso === hoje ? " hoje" : ""}${hoje && iso < hoje ? " antes" : ""}`}
                    aria-label={`${quando}${NOMES_SEMANA[dt.getDay()]}, ${j + 1} de ${MESES[dias.m - 1]}${cel ? `: ${cel}` : ""}${festa && grau ? ` (${NOME_GRAU[grau]})` : ""}. Ver as leituras`}
                  >
                    {j + 1}
                  </Link>
                );
              }),
            ]
          : Array.from({ length: 35 }, (_, j) => <span key={j} className="ec-card-dia passou" aria-hidden="true" />)}
      </div>
    </div>
  );
}
