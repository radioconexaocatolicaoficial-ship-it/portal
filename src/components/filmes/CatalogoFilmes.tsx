"use client";

import { useRef, useState } from "react";
import { Janela } from "@/components/InfoModais";
import type { Filme } from "@/lib/filmes";

/**
 * Filmes da fé: uma fileira de capas que rola de 6 em 6 (no computador), com setas nas laterais.
 * Tocar numa capa abre a janela do filme, com o trailer, a sinopse e a ficha.
 */
const capa = (f: Filme) => `https://i.ytimg.com/vi/${f.yt}/${f.max ? "maxresdefault" : "hqdefault"}.jpg`;

export function CatalogoFilmes({ filmes }: { filmes: Filme[] }) {
  const fileira = useRef<HTMLUListElement>(null);
  const [aberto, setAberto] = useState<Filme | null>(null);
  const [tocando, setTocando] = useState(false);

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
    // O encaixe das capas (scroll-snap) cancela a rolagem suave no Chrome: desliga durante a rolagem e religa no fim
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
    setTocando(false);
    setAberto(f);
  };

  return (
    <section className="ff max-w-site" aria-labelledby="ff-t">
      <div className="ff-cab">
        <div>
          <h2 id="ff-t" className="headline text-[1.7rem] font-extrabold leading-tight">
            Filmes da fé
          </h2>
          <p className="text-[0.95rem] text-[var(--tinta-2)]">Jesus, Maria, os apóstolos e os santos da Igreja no cinema</p>
        </div>
      </div>

      <div className="ff-trilho">
        <button type="button" className="ff-seta ff-seta-esq" onClick={() => rolar(-1)} aria-label="Filmes anteriores">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <ul ref={fileira} className="ff-fileira" aria-label="Catálogo de filmes">
          {filmes.map((f) => (
            <li key={f.id}>
              <button type="button" className="ff-capa" onClick={() => abrir(f)} aria-label={`${f.titulo} (${f.ano}), ${f.formato.toLowerCase()} sobre ${f.tema === "Igreja" ? "a Igreja" : f.tema}. Ver trailer e sinopse`}>
                <img src={capa(f)} alt="" loading="lazy" className={f.max ? "" : "ff-hq"} />
                <span className="ff-tema">{f.tema}</span>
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
        <button type="button" className="ff-seta ff-seta-dir" onClick={() => rolar(1)} aria-label="Mais filmes">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <Janela aberta={Boolean(aberto)} onFechar={() => setAberto(null)} titulo={aberto?.titulo ?? "Filme"} subtitulo={aberto && `${aberto.ano}, ${aberto.formato.toLowerCase()}`}>
        {aberto && (
          <div className="ff-janela">
            {tocando ? (
              <iframe
                className="aspect-video w-full rounded-xl"
                src={`https://www.youtube-nocookie.com/embed/${aberto.yt}?autoplay=1`}
                title={`Trailer de ${aberto.titulo}`}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <button
                type="button"
                className="ff-trailer"
                onClick={() => {
                  // A rádio para, para o som do trailer não se misturar com ela.
                  document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((m) => m.pause());
                  setTocando(true);
                }}
                aria-label={`Assistir ao trailer de ${aberto.titulo}`}
              >
                <img src={capa(aberto)} alt="" />
                <span className="ff-play" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.04-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
                  </svg>
                  Assistir ao trailer
                </span>
              </button>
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
            <p className="mt-4 text-xs text-[var(--tinta-2)]">Trailer exibido pelo YouTube. Ao tocar o trailer, a rádio é pausada.</p>
          </div>
        )}
      </Janela>
    </section>
  );
}
