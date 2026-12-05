"use client";

import type { EventoSP } from "@/lib/conexao-sp";
import { useRelogio } from "./useRelogio";

const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MES_LONGO = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const DIA = new Intl.DateTimeFormat("pt-BR", { weekday: "long", timeZone: "UTC" });
const hojeIso = (agora: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(agora);

/** Próximos eventos da diocese; os que já passaram somem sozinhos. `limite` deixa uma linha só. */
/** `soTitulo`: o card mostra só a data e o título; o local e o texto ficam para a janela que abre ao tocar. */
export function EventosSP({ eventos, limite, soTitulo }: { eventos: EventoSP[]; limite?: number; soTitulo?: boolean }) {
  const agora = useRelogio(60_000);
  const hoje = agora ? hojeIso(agora) : "";
  const lista = eventos.filter((e) => !hoje || e.d >= hoje).sort((a, b) => a.d.localeCompare(b.d));
  const proximos = limite ? lista.slice(0, limite) : lista;
  if (!proximos.length) return null;

  return (
    <div className={`ev-sp${soTitulo ? " ev-so-titulo" : ""}`}>
      <h3 className="ev-sp-titulo">Próximos eventos</h3>
      <ol className="ev-list ev-sp-lista">
        {proximos.map((e) => {
          const [, m, d] = e.d.split("-");
          return (
            <li key={e.d + e.titulo}>
              {/* ao tocar, a janela (ModalCartoes) mostra a imagem do post, a data, o local e o texto completo */}
              <a
                href={e.u}
                target="_blank"
                rel="noopener"
                className="cartao-modal"
                data-cm-sempre=""
                {...(e.imagem ? { "data-cm-imagem": e.imagem } : {})}
              >
                <span className="ev-date" aria-hidden="true">
                  <b>{Number(d)}</b>
                  <small>{MES[Number(m) - 1]}</small>
                </span>
                <span>
                  <span className="who">
                    {DIA.format(new Date(`${e.d}T12:00:00Z`))}
                    {e.hora ? `, ${e.hora}` : ""}
                  </span>
                  <span className="sr-only" data-cm-meta="">
                    {DIA.format(new Date(`${e.d}T12:00:00Z`))}, {Number(d)} de {MES_LONGO[Number(m) - 1]}
                    {e.hora ? `, ${e.hora}` : ""}
                  </span>
                  <strong data-cm-titulo="">{e.titulo}</strong>
                  <span className={soTitulo ? "sr-only" : "when"} data-cm-texto="">
                    {e.local}
                  </span>
                  {e.texto && (
                    <span className="sr-only" data-cm-texto="">
                      {e.texto}
                    </span>
                  )}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
