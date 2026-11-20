"use client";

import { noAr } from "@/lib/programacao";
import { SITE } from "@/lib/site";
import { usePlayer } from "../player/PlayerProvider";
import { useRelogio } from "./useRelogio";

const PEDIDO = `${SITE.whatsapp}?text=${encodeURIComponent("Olá, Rádio Conexão Católica! Quero fazer um pedido: ")}`;

/** Topo da página inicial (modelo): a rádio ao vivo com o cartão "Ao vivo agora / A seguir". */
export function HeroRadio() {
  const { toggle, isPlaying, isCurrent, status, live } = usePlayer();
  const agora = useRelogio(30_000);
  const oa = agora ? noAr(agora) : null;
  const tocando = isPlaying(live);
  const carregando = isCurrent(live) && status === "loading";
  const estado = `${tocando ? "playing" : ""} ${carregando ? "loading" : ""}`;

  return (
    <section className={`hero ${estado}`} id="inicio" aria-labelledby="hero-titulo">
      <div className="hero-bg" aria-hidden="true" />
      <div className="rings" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="max-w-site hero-in" id="radio">
        <div className="hero-txt">
          <span className="kicker">
            <b className="dot" />
            Web rádio católica 24 horas · desde 2013
          </span>
          <h1 id="hero-titulo">
            A sintonia de vida <em>no ar</em>
          </h1>
          <p>
            Música católica, oração e Palavra de Deus o dia inteiro, com as notícias das Dioceses de <strong>São Miguel Paulista</strong> e de{" "}
            <strong>Santos</strong>.
          </p>
          <div className="hero-ctas">
            <button type="button" className="btn btn-gold btn-lg" onClick={() => toggle(live)} aria-pressed={tocando}>
              {tocando ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
              <span>{carregando ? "Conectando…" : tocando ? "Pausar" : "Ouvir agora"}</span>
            </button>
            <a className="btn btn-glass" href={PEDIDO} target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                <path d="M20.5 3.5A11.8 11.8 0 0 0 1.9 17.7L.5 23.5l6-1.6A11.8 11.8 0 0 0 20.5 3.5zM12 21.3c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.6.9 1-3.5-.2-.4A9.4 9.4 0 1 1 12 21.3z" />
              </svg>
              Pedido de oração ou música
            </a>
          </div>
        </div>

        <article className="onair" aria-live="polite" aria-label="No ar na rádio">
          <div className="onair-top">
            <span className="badge-live">
              <b />
              Ao vivo agora
            </span>
            <span className="onair-time">{oa?.faixa ?? ""}</span>
          </div>
          <h2>{oa?.nome ?? "Conexão Musical"}</h2>
          <p>{oa?.desc ?? "Música católica 24 horas, entre um programa e outro."}</p>
          <div className="progress">
            <i style={{ width: `${((oa?.pct ?? 0) * 100).toFixed(1)}%` }} />
          </div>
          <button type="button" className="big-play" onClick={() => toggle(live)} aria-pressed={tocando} aria-label={tocando ? "Pausar a rádio" : "Ouvir a rádio ao vivo"}>
            <span className="pulse" aria-hidden="true" />
            <svg className="i-play" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
            <svg className="i-pause" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
            </svg>
            <span className="spin" aria-hidden="true" />
          </button>
          <div className="onair-next">
            <small>A seguir</small>
            <b>{oa?.prox ? `${oa.prox.hora} · ${oa.prox.nome}` : "—"}</b>
          </div>
        </article>
      </div>
    </section>
  );
}
