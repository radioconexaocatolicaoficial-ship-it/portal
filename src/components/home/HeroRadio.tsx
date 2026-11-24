"use client";

import { SITE } from "@/lib/site";
import { usePlayer } from "../player/PlayerProvider";
import { CartaoAoVivo } from "./CartaoAoVivo";

const PEDIDO = `${SITE.whatsapp}?text=${encodeURIComponent("Olá, Rádio Conexão Católica! Quero fazer um pedido: ")}`;

/**
 * Banner do modelo (topo da página inicial): foto do estúdio, selo, título, texto, botões
 * "Ouvir agora" e "Pedido de oração ou música" e o cartão "Ao vivo agora / A seguir".
 * As páginas internas usam o mesmo banner, trocando só o título (e o selo e o texto, quando têm).
 */
export function HeroRadio({
  titulo,
  selo,
  intro,
  children,
}: {
  titulo?: React.ReactNode;
  selo?: string;
  intro?: React.ReactNode;
  children?: React.ReactNode;
} = {}) {
  const { toggle, isPlaying, isCurrent, status, live } = usePlayer();
  const tocando = isPlaying(live);
  const carregando = isCurrent(live) && status === "loading";
  const estado = `${tocando ? "playing" : ""} ${carregando ? "loading" : ""}`;

  return (
    <section className={`hero ${estado}`} id={titulo ? undefined : "inicio"} aria-labelledby="hero-titulo">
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
            {selo ?? "Web rádio católica 24 horas · desde 2013"}
          </span>
          <h1 id="hero-titulo">
            {titulo ?? (
              <>
                A sintonia
                <br />
                de Vida <em>No Ar</em>
              </>
            )}
          </h1>
          <p>{intro ?? "Música católica, oração e Palavra de Deus o dia inteiro."}</p>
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
          {children && <div className="hero-extra">{children}</div>}
        </div>

        <CartaoAoVivo />
      </div>
    </section>
  );
}
