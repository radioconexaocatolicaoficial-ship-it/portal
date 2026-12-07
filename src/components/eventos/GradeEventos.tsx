"use client";

import { useLayoutEffect, useRef, useState } from "react";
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
        {e.foto ? (
          // A foto no tamanho dela: o card tem a altura da imagem, sem margens em volta
          <img src={e.foto} alt={e.fotoAlt ?? `Cartaz do evento: ${e.titulo}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="evp-foto" />
        ) : (
          <Capa e={e} className="evp-capa" />
        )}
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
  extras = [],
  children,
}: {
  eventos: EventoCartao[];
  cabecalho: React.ReactNode;
  lateral?: React.ReactNode;
  limite?: number;
  /** Cards da coluna da direita, abaixo da lateral: entram só os que cabem na altura dos eventos da esquerda. */
  extras?: React.ReactNode[];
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
        {lateral && <ColunaQueCompleta extras={extras}>{lateral}</ColunaQueCompleta>}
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

/**
 * Coluna da direita: a lateral (contagem regressiva) e, embaixo, os cards extras (Bíblia, Terço...) que cabem
 * até a base dos eventos da esquerda. Com mais linhas de eventos, entram mais cards. No celular (uma coluna), entram todos.
 */
function ColunaQueCompleta({ children, extras }: { children: React.ReactNode; extras: React.ReactNode[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const col = ref.current;
    const esq = col?.parentElement?.querySelector<HTMLElement>(".conexao-esq");
    if (!col || !esq) return;
    const itens = [...col.querySelectorAll<HTMLElement>(".evp-extra")];
    const ajustar = () => {
      itens.forEach((i) => (i.hidden = false));
      // Uma coluna só (celular): todos aparecem
      if (col.getBoundingClientRect().left <= esq.getBoundingClientRect().left + 1) return;
      // Um por vez: o card que não cabe sai e o próximo (menor) ainda pode entrar
      const fim = esq.getBoundingClientRect().bottom;
      itens.forEach((i) => (i.hidden = true));
      for (const i of itens) {
        i.hidden = false;
        if (i.getBoundingClientRect().bottom > fim + 1) i.hidden = true;
      }
    };
    ajustar();
    const ro = new ResizeObserver(ajustar);
    ro.observe(esq);
    // As fotos dos eventos mudam a altura da esquerda quando carregam
    esq.addEventListener("load", ajustar, true);
    return () => {
      ro.disconnect();
      esq.removeEventListener("load", ajustar, true);
    };
  }, [extras.length]);
  return (
    <div ref={ref} className="evp-lateral">
      {children}
      {extras.map((x, i) => (
        <div key={i} className="evp-extra">
          {x}
        </div>
      ))}
    </div>
  );
}
