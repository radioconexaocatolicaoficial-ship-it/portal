"use client";

import { useRef, useState } from "react";
import { Janela } from "@/components/InfoModais";
import type { Filme } from "@/lib/filmes";

/**
 * Filmes da fé: uma fileira de capas que rola de 6 em 6 (no computador), com setas nas laterais.
 * Tocar numa capa abre a janela do filme: os que têm versão completa oficial no YouTube
 * podem ser assistidos ali mesmo, em tela cheia; os outros mostram o trailer.
 */
const capa = (f: Filme) => `https://i.ytimg.com/vi/${f.yt}/${f.max ? "maxresdefault" : "hqdefault"}.jpg`;

type Tocando = { yt: string; titulo: string };

export function CatalogoFilmes({
  filmes,
  id = "ff",
  titulo = "Filmes da fé",
  subtitulo = "Filmes sobre Jesus, Maria, os apóstolos e os santos da Igreja, para assistir completos aqui.",
}: {
  filmes: Filme[];
  id?: string;
  titulo?: string;
  subtitulo?: string;
}) {
  const fileira = useRef<HTMLUListElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const [aberto, setAberto] = useState<Filme | null>(null);
  const [tocando, setTocando] = useState<Tocando | null>(null);

  const rolar = (lado: 1 | -1) => {
    const el = fileira.current;
    if (!el) return;
    const fim = el.scrollWidth - el.clientWidth;
    // Uma "página" = as capas visíveis + o espaço entre elas
    const passo = el.clientWidth + parseFloat(getComputedStyle(el).columnGap || "0");
    let alvo: number;
    // Depois da última página, volta ao começo (e vice-versa), como num carrossel
    if (lado === 1 && el.scrollLeft >= fim - 4) alvo = 0;
    else if (lado === -1 && el.scrollLeft <= 4) alvo = fim;
    else alvo = Math.min(fim, Math.max(0, Math.round(el.scrollLeft / passo + lado) * passo));
    // O encaixe das capas (scroll-snap) atrapalha a rolagem suave: desliga durante a rolagem e religa no fim
    el.style.scrollSnapType = "none";
    el.scrollTo({ left: alvo, behavior: "smooth" });
    const religar = () => {
      el.style.scrollSnapType = "";
      el.removeEventListener("scrollend", religar);
    };
    el.addEventListener("scrollend", religar);
    window.setTimeout(religar, 900); // navegadores sem o evento "scrollend"
  };

  const abrir = (f: Filme) => {
    setTocando(null);
    setAberto(f);
  };

  const tocar = (t: Tocando) => {
    // A rádio para, para o som do filme não se misturar com ela.
    document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((m) => m.pause());
    setTocando(t);
  };

  const telaCheia = () => {
    const el = palco.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else (el.requestFullscreen?.() ?? Promise.resolve()).catch(() => {});
  };

  return (
    <section className="ff max-w-site" aria-labelledby={`${id}-t`}>
      <div className="ff-cab">
        <div>
          <h2 id={`${id}-t`} className="headline text-[1.7rem] font-extrabold leading-tight">
            {titulo}
          </h2>
          <p className="text-[0.95rem] text-[var(--tinta-2)]">{subtitulo}</p>
        </div>
      </div>

      <div className={`ff-trilho${filmes.length <= 6 ? " ff-poucos" : ""}${filmes.length <= 2 ? " ff-pouquissimos" : ""}`}>
        <button type="button" className="ff-seta ff-seta-esq" onClick={() => rolar(-1)} aria-label={`${titulo}: anteriores`}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <ul ref={fileira} className="ff-fileira" aria-label={titulo}>
          {filmes.map((f) => (
            <li key={f.id}>
              <button
                type="button"
                className="ff-capa"
                onClick={() => abrir(f)}
                aria-label={`${f.titulo} (${f.ano}), ${f.formato.toLowerCase()} sobre ${f.tema === "Igreja" ? "a Igreja" : f.tema}. ${f.completo ? "Completo: assista aqui" : "Ver trailer e sinopse"}`}
              >
                <img src={capa(f)} alt="" loading="lazy" className={f.max ? "" : "ff-hq"} />
                <span className="ff-tema">{f.tema}</span>
                {f.completo && <span className="ff-completo">Completo</span>}
                <span className="ff-info">
                  <span className="ff-titulo">{f.titulo}</span>
                  <span className="ff-ano">
                    {f.ano}, {f.formato.toLowerCase()}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="ff-seta ff-seta-dir" onClick={() => rolar(1)} aria-label={`${titulo}: mais`}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <Janela
        aberta={Boolean(aberto)}
        onFechar={() => {
          setAberto(null);
          setTocando(null);
        }}
        titulo={aberto?.titulo ?? "Filme"}
        subtitulo={aberto && `${aberto.ano}, ${aberto.formato.toLowerCase()}`}
        className="ff-janela-dialogo"
      >
        {aberto && (
          <div className="ff-janela">
            {tocando ? (
              <>
                <div ref={palco} className="ff-palco">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${tocando.yt}?autoplay=1&rel=0&playsinline=1`}
                    title={tocando.titulo}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button type="button" className="pill-btn pill-gold" onClick={telaCheia}>
                    <svg viewBox="0 0 24 24" className="mr-1.5 size-4" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                    </svg>
                    Tela cheia
                  </button>
                  <span className="text-sm text-[var(--tinta-2)]">{tocando.titulo}</span>
                </div>
              </>
            ) : (
              <button
                type="button"
                className="ff-trailer"
                onClick={() => (aberto.completo ? tocar({ yt: aberto.completo[0].yt, titulo: `${aberto.titulo}: ${aberto.completo[0].rotulo}` }) : tocar({ yt: aberto.yt, titulo: `Trailer de ${aberto.titulo}` }))}
                aria-label={aberto.completo ? `Assistir: ${aberto.titulo}, ${aberto.completo[0].rotulo}` : `Assistir ao trailer de ${aberto.titulo}`}
              >
                <img src={capa(aberto)} alt="" />
                <span className="ff-play" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.04-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
                  </svg>
                  {aberto.completo ? "Assistir agora" : "Assistir ao trailer"}
                </span>
              </button>
            )}

            {/* Partes do filme completo (episódios) e o trailer */}
            {aberto.completo && (
              <ul className="ff-partes" aria-label="O que assistir">
                {aberto.completo.map((c) => (
                  <li key={c.yt}>
                    <button
                      type="button"
                      aria-pressed={tocando?.yt === c.yt}
                      onClick={() => tocar({ yt: c.yt, titulo: `${aberto.titulo}: ${c.rotulo}` })}
                    >
                      <span className="ff-partes-play" aria-hidden="true">
                        ▶
                      </span>
                      <span>
                        <strong>{c.rotulo}</strong>
                        <span className="block text-xs text-[var(--tinta-2)]">{c.canal}</span>
                      </span>
                    </button>
                  </li>
                ))}
                {aberto.yt !== aberto.completo[0].yt && (
                  <li>
                    <button type="button" aria-pressed={tocando?.yt === aberto.yt} onClick={() => tocar({ yt: aberto.yt, titulo: `Trailer de ${aberto.titulo}` })}>
                      <span className="ff-partes-play" aria-hidden="true">
                        ▶
                      </span>
                      <strong>Trailer</strong>
                    </button>
                  </li>
                )}
              </ul>
            )}

            <p className="mt-4 text-[1.05rem] leading-relaxed">{aberto.sinopse}</p>
            <dl className="ff-ficha">
              <div>
                <dt>Direção</dt>
                <dd>{aberto.direcao}</dd>
              </div>
              <div>
                <dt>Ano</dt>
                <dd>{aberto.ano}</dd>
              </div>
              <div>
                <dt>Formato</dt>
                <dd>{aberto.formato}</dd>
              </div>
              <div>
                <dt>Tema</dt>
                <dd>{aberto.tema}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs text-[var(--tinta-2)]">
              {aberto.completo
                ? "Exibido pelo YouTube, do canal oficial de quem tem os direitos. Ao começar o vídeo, a rádio é pausada."
                : "Trailer exibido pelo YouTube. Este filme não tem versão completa oficial no YouTube. Ao tocar o trailer, a rádio é pausada."}
            </p>
          </div>
        )}
      </Janela>
    </section>
  );
}
