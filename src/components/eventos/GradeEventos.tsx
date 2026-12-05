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

function Cartao({ e, destaque = false, onAbrir }: { e: EventoCartao; destaque?: boolean; onAbrir: (e: EventoCartao) => void }) {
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
      className={`card-link cartao-imagem group flex flex-col overflow-hidden rounded-xl border border-[var(--linha)] bg-[var(--papel)] ${destaque ? "evp-destaque" : ""}`}
    >
      <Capa e={e} className="evp-capa aspect-[16/9] w-full" />
      <div className="cm-texto flex flex-1 flex-col p-4">
        <p className="evp-quando">{quando(e)}</p>
        <h3 className={`headline mt-1.5 font-bold leading-tight text-[var(--tinta)] ${destaque ? "text-[1.4rem]" : "text-[1.05rem]"}`}>{e.titulo}</h3>
        {e.local && <p className="mt-1 line-clamp-2 text-sm text-[var(--tinta-2)]">{e.local}</p>}
        <p className="mt-auto pt-3 text-xs text-[var(--tinta-3)]">{e.fonte} · ver detalhes</p>
      </div>
    </a>
  );
}

/**
 * Seção de eventos em duas colunas: textos (e, com `destaque`, o próximo evento em card grande) à esquerda
 * e a grade 2×2 à direita. Cada card abre os detalhes numa janela, sem sair da página.
 */
export function GradeEventos({
  eventos,
  esquerda,
  destaque = false,
  children,
}: {
  eventos: EventoCartao[];
  esquerda: React.ReactNode;
  destaque?: boolean;
  children?: React.ReactNode;
}) {
  const [aberto, setAberto] = useState<EventoCartao | null>(null);
  const [principal, ...demais] = eventos;
  const grade = (destaque ? demais : eventos).slice(0, 4);
  const noInstagram = aberto?.u.includes("instagram.com");

  return (
    <div className="max-w-site rd-duas evp-duas">
      <div className="rd-col-txt">
        {esquerda}
        {destaque && principal && <Cartao e={principal} destaque onAbrir={setAberto} />}
      </div>
      <div className="evp-sp-grade">
        {grade.map((e) => (
          <Cartao key={chave(e)} e={e} onAbrir={setAberto} />
        ))}
        {grade.length < 4 && children}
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
