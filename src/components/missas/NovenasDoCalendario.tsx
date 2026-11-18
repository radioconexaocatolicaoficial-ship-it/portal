"use client";

import { useSyncExternalStore } from "react";
import { hojeEmSaoPaulo } from "@/components/musicas/festas";

/** Novenas tradicionais do calendário, que as paróquias costumam rezar (datas fixas, terminando na véspera da festa). */
const NOVENAS: { titulo: string; ini: string; fim: string }[] = [
  { titulo: "Novena de São José", ini: "03-10", fim: "03-18" },
  { titulo: "Novena de Nossa Senhora de Fátima", ini: "05-04", fim: "05-12" },
  { titulo: "Trezena de Santo Antônio", ini: "06-01", fim: "06-13" },
  { titulo: "Novena de Nossa Senhora Aparecida", ini: "10-03", fim: "10-11" },
  { titulo: "Novena de São Judas Tadeu", ini: "10-19", fim: "10-27" },
  { titulo: "Novena de Nossa Senhora das Graças", ini: "11-18", fim: "11-26" },
  { titulo: "Novena da Imaculada Conceição", ini: "11-29", fim: "12-07" },
  { titulo: "Novena de Natal", ini: "12-16", fim: "12-24" },
];

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const dataTexto = (mmdd: string) => `${Number(mmdd.slice(3))} de ${MESES[Number(mmdd.slice(0, 2)) - 1]}`;

export function NovenasDoCalendario({ quantas = 3 }: { quantas?: number }) {
  const hoje = useSyncExternalStore(
    () => () => {},
    hojeEmSaoPaulo,
    () => null,
  );
  if (!hoje) return null;
  const ano = Number(hoje.slice(0, 4));
  const proximas = NOVENAS.flatMap((n) => [ano, ano + 1].map((a) => ({ ...n, de: `${a}-${n.ini}`, ate: `${a}-${n.fim}` })))
    .filter((n) => n.ate >= hoje)
    .sort((a, b) => a.de.localeCompare(b.de))
    .slice(0, quantas);
  return proximas.map((n) => {
    const agora = n.de <= hoje;
    return (
      <li key={n.de}>
        <div className={`mi-novena${agora ? " mi-novena-agora" : ""}`}>
          <span className="mi-novena-selo">{agora ? "Acontecendo agora" : "Novena"}</span>
          <span className="mi-novena-titulo">{n.titulo}</span>
          <span className="mi-novena-quando">
            {dataTexto(n.ini)} a {dataTexto(n.fim)}
          </span>
          <span className="mi-novena-onde">Rezada em muitas paróquias: confirme os horários na sua</span>
        </div>
      </li>
    );
  });
}
