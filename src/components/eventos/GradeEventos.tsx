"use client";

import { useState } from "react";
import { Janela } from "@/components/InfoModais";
import type { EventoCartao } from "@/lib/eventos-sp";
import { ImagemCard } from "@/components/ImagemCard";

const DIA_DO_EVENTO = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const diaDoEvento = (e: EventoCartao) => new Date(`${e.d}T12:00:00Z`);
const quando = (e: EventoCartao) => `${e.passado ? "Realizado em " : ""}${DIA_DO_EVENTO.format(diaDoEvento(e))}${e.hora ? `, ${e.hora}` : ""}`;
const chave = (e: EventoCartao) => `${e.d}|${e.titulo}|${e.u}`;

function Capa({ e, className, janela = false }: { e: EventoCartao; className: string; janela?: boolean }) {
  const dia = diaDoEvento(e);
  if (e.foto && !janela) return <ImagemCard src={e.foto} alt={e.fotoAlt ?? `Cartaz do evento: ${e.titulo}`} className={className} />;
  return e.foto ? (
    <img
      src={e.foto}
      alt={e.fotoAlt ?? `Cartaz do evento: ${e.titulo}`}
      loading="lazy"
      referrerPolicy="no-referrer"
      className={`${className} ${e.fotoAlt ? "evp-capa-foto" : ""}`}
    />
  ) : (
    <div className={`event-date evp-data ${className}`} aria-hidden="true">
      <span className="evp-data-semana">{dia.toLocaleDateString("pt-BR", { weekday: "long", timeZone: "UTC" })}</span>
      <span className="evp-data-dia">{dia.toLocaleDateString("pt-BR", { day: "2-digit", timeZone: "UTC" })}</span>
      <span className="evp-data-mes">{dia.toLocaleDateString("pt-BR", { month: "long", timeZone: "UTC" })}</span>
    </div>
  );
}

function Cartao({ e, onAbrir }: { e: EventoCartao; onAbrir: (e: EventoCartao) => void }) {
  return (
    <a
      href={e.u}
      target="_blank"
      rel="noopener"
      aria-haspopup="dialog"
      onClick={(ev) => {
        ev.preventDefault();
        onAbrir(e);
      }}
      className="n-card evp-card"
    >
      <div className={`n-cover${e.foto ? " foto" : ""}`}>
        <Capa e={e} className="evp-capa" />
      </div>
      <div className="n-body">
        <p className="evp-quando">{quando(e)}</p>
        <h3>{e.titulo}</h3>
      </div>
    </a>
  );
}

/**
 * Seção de eventos no formato da página inicial: título em cima, cards em pé (4:5) com a data e o título,
 * 4 por linha, e uma coluna à direita opcional (como o vídeo da Conexão São Paulo). Cada card abre os detalhes numa janela.
 */
export function GradeEventos({
  eventos,
  cabecalho,
  lateral,
  limite = 8,
  children,
}: {
  eventos: EventoCartao[];
  cabecalho: React.ReactNode;
  lateral?: React.ReactNode;
  limite?: number;
  children?: React.ReactNode;
}) {
  const [aberto, setAberto] = useState<EventoCartao | null>(null);
  const grade = eventos.slice(0, limite);
  const noInstagram = aberto?.u.includes("instagram.com");

  return (
    <div className="max-w-site">
      <div className="sec-head">{cabecalho}</div>
      <div className={`conexao-grid evp-home${lateral ? "" : " sem-video"}`}>
        <div className="conexao-esq">
          {grade.length > 0 ? (
            <ul className="news4 evp-cards">
              {grade.map((e) => (
                <li key={chave(e)}>
                  <Cartao e={e} onAbrir={setAberto} />
                </li>
              ))}
            </ul>
          ) : null}
          {children}
        </div>
        {lateral && <div className="evp-lateral">{lateral}</div>}
      </div>

      <Janela aberta={aberto !== null} onFechar={() => setAberto(null)} titulo={aberto?.titulo ?? "Evento"} subtitulo={aberto?.fonte} className="evp-janela">
        {aberto && (
          <div className="evp-janela-corpo">
            <Capa e={aberto} className="evp-janela-capa" janela />
            <div className="evp-janela-info">
              <p className="evp-quando">{quando(aberto)}</p>
              {aberto.local && (
                <p className="evp-janela-local">
                  <b>Local</b>
                  {aberto.local}
                </p>
              )}
              <div className="evp-janela-acoes">
                {aberto.local && (
                  <a
                    className="btn btn-gold"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      aberto.local === aberto.cidade ? `${aberto.cidade}, SP` : `${aberto.local}, ${aberto.cidade}, SP`,
                    )}`}
                    target="_blank"
                    rel="noopener"
                  >
                    Como chegar
                  </a>
                )}
                <a className="btn btn-soft" href={aberto.u} target="_blank" rel="noopener">
                  {noInstagram ? "Ver post no Instagram" : "Ver na agenda da diocese"}
                </a>
              </div>
            </div>
          </div>
        )}
      </Janela>
    </div>
  );
}
