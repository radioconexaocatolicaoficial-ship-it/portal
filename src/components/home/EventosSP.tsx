"use client";

import type { EventoSP } from "@/lib/conexao-sp";
import { useRelogio } from "./useRelogio";

const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const DIA = new Intl.DateTimeFormat("pt-BR", { weekday: "long", timeZone: "UTC" });
const hojeIso = (agora: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(agora);

/** Próximos eventos da Conexão São Paulo (diocese e rádio); os que já passaram somem sozinhos. */
export function EventosSP({ eventos }: { eventos: EventoSP[] }) {
  const agora = useRelogio(60_000);
  const hoje = agora ? hojeIso(agora) : "";
  const proximos = eventos.filter((e) => !hoje || e.d >= hoje).sort((a, b) => a.d.localeCompare(b.d));
  if (!proximos.length) return null;

  return (
    <div className="ev-sp">
      <h3 className="ev-sp-titulo">Próximos eventos</h3>
      <ol className="ev-list ev-sp-lista">
        {proximos.map((e) => {
          const [, m, d] = e.d.split("-");
          return (
            <li key={e.d + e.titulo}>
              <a href={e.u} target="_blank" rel="noopener">
                <span className="ev-date" aria-hidden="true">
                  <b>{Number(d)}</b>
                  <small>{MES[Number(m) - 1]}</small>
                </span>
                <span>
                  <span className="who">
                    {DIA.format(new Date(`${e.d}T12:00:00Z`))}, {e.hora}
                  </span>
                  <strong>{e.titulo}</strong>
                  <span className="when">{e.local}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
