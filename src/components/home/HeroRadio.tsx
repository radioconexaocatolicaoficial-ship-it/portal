"use client";

import { SITE } from "@/lib/site";
import { pedirInstalacao, useAppInstalado } from "../app/instalar";
import { usePlayer } from "../player/PlayerProvider";
import type { Secao } from "@/lib/editor/tipos";
import { CartaoAoVivo } from "./CartaoAoVivo";

const PEDIDO = `${SITE.whatsapp}?text=${encodeURIComponent("Olá, Rádio Conexão Católica! Quero fazer um pedido: ")}`;

/**
 * Banner do modelo (topo da página inicial): foto do estúdio, selo, título, texto, botões
 * "Baixar app" (instala o app ou abre o guia do aparelho; instalado, vira "Abrir a rádio") e "Pedido de oração ou música"
 * e o cartão "Ao vivo agora / A seguir", que tem o botão de tocar a rádio.
 * As páginas internas usam o mesmo banner, trocando só o título (e o selo e o texto, quando têm).
 */
export function HeroRadio({
  titulo,
  selo,
  intro,
  children,
  conteudo,
}: {
  titulo?: React.ReactNode;
  selo?: string;
  intro?: React.ReactNode;
  children?: React.ReactNode;
  /** Conteúdo editado no painel (/admin): só na página inicial. */
  conteudo?: Secao;
} = {}) {
  const c = conteudo;
  const pedido = c?.botao?.link?.trim() || PEDIDO;
  const foto = c?.imagem?.trim();
  const fundo = foto && foto !== "/modelo/estudio.webp"
    ? { background: `linear-gradient(100deg,rgba(6,26,74,.97) 30%,rgba(6,26,74,.75) 60%,rgba(10,42,110,.55)),url("${foto.replace(/"/g, "")}") center/cover no-repeat` }
    : undefined;
  const { isPlaying, isCurrent, status, live } = usePlayer();
  const instalado = useAppInstalado();
  const tocando = isPlaying(live);
  const carregando = isCurrent(live) && status === "loading";
  const estado = `${tocando ? "playing" : ""} ${carregando ? "loading" : ""}`;

  return (
    <section className={`hero ${estado}`} id={titulo ? undefined : "inicio"} aria-labelledby="hero-titulo">
      <div className="hero-bg" aria-hidden="true" style={fundo} />
      <div className="rings" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="max-w-site hero-in" id="radio">
        <div className="hero-txt">
          <span className="kicker">
            <b className="dot" />
            {selo ?? c?.rotulo ?? "Web rádio católica 24 horas · desde 2013"}
          </span>
          <h1 id="hero-titulo">
            {titulo ?? (
              <>
                <span className="sr-only">Rádio Conexão Católica: </span>
                {c?.titulo ?? "13 anos de sintonia"}
                {(c ? c.titulo2 || c.destaque : true) && <br />}
                {c ? c.titulo2 : "de vida"}
                {(c ? c.destaque : "no ar") && (
                  <>
                    {" "}
                    <em>{c ? c.destaque : "no ar"}</em>
                  </>
                )}
              </>
            )}
          </h1>
          {(intro ?? c?.texto ?? true) && <p>{intro ?? c?.texto ?? "Música católica, oração e Palavra de Deus o dia inteiro."}</p>}
          <div className="hero-ctas">
            <a
              className="btn btn-gold btn-lg hero-app"
              href={instalado ? "/app" : "/app#instalar"}
              onClick={(e) => {
                if (instalado) return;
                e.preventDefault();
                void pedirInstalacao();
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path fillRule="evenodd" d="M8 1.5h8A2.5 2.5 0 0 1 18.5 4v16a2.5 2.5 0 0 1-2.5 2.5H8A2.5 2.5 0 0 1 5.5 20V4A2.5 2.5 0 0 1 8 1.5zM7.5 5v13h9V5zm3.5 14.5h2v1.5h-2zM11 7h2v4h2.5L12 14.5 8.5 11H11z" />
              </svg>
              <span>{instalado ? "Abrir a rádio" : c?.botaoApp || "Baixar app"}</span>
            </a>
            {(!c || c.botao?.texto) && (
            <a className="btn btn-glass" href={pedido} target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                <path d="M20.5 3.5A11.8 11.8 0 0 0 1.9 17.7L.5 23.5l6-1.6A11.8 11.8 0 0 0 20.5 3.5zM12 21.3c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.6.9 1-3.5-.2-.4A9.4 9.4 0 1 1 12 21.3z" />
              </svg>
              {c?.botao?.texto || "Pedido de oração ou música"}
            </a>
            )}
          </div>
          {children && <div className="hero-extra">{children}</div>}
        </div>

        <CartaoAoVivo video={c ? { src: c.video ?? "", capa: c.capa ?? "", ate: c.ate ?? "" } : undefined} />
      </div>
    </section>
  );
}
