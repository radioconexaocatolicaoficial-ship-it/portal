"use client";

import { useEffect, useState } from "react";
import { ImagemCard } from "@/components/ImagemCard";
import { focoDe } from "@/lib/foco-imagens";
import type { Card } from "@/lib/editor/tipos";

/** Texto do painel: linha em branco separa parágrafos; quebra simples vira quebra de linha. */
export function Paragrafos({ texto }: { texto: string }) {
  return (
    <>
      {texto
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i}>
            {p.split("\n").map((l, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {l}
              </span>
            ))}
          </p>
        ))}
    </>
  );
}

const externo = (u: string) => /^https?:\/\//.test(u);

/** Imagens de um card com carrossel: passam sozinhas a cada 4 s (param com o dedo ou o mouse em cima) e têm bolinhas. */
function Carrossel({ imagens, titulo }: { imagens: string[]; titulo: string }) {
  const [i, setI] = useState(0);
  const [parado, setParado] = useState(false);
  useEffect(() => {
    if (parado || imagens.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % imagens.length), 4000);
    return () => clearInterval(t);
  }, [parado, imagens.length]);
  return (
    <div className="cd-carrossel" onMouseEnter={() => setParado(true)} onMouseLeave={() => setParado(false)} onTouchStart={() => setParado(true)}>
      {imagens.map((src, n) => (
        <div key={src + n} className={`cd-slide${n === i ? " ativo" : ""}`} aria-hidden={n !== i}>
          <ImagemCard src={src} alt={n === i ? titulo : ""} />
        </div>
      ))}
      <div className="cd-pontos" role="group" aria-label="Escolher imagem">
        {imagens.map((_, n) => (
          <button
            key={n}
            type="button"
            className={n === i ? "ativo" : undefined}
            aria-label={`Imagem ${n + 1} de ${imagens.length}`}
            aria-pressed={n === i}
            onClick={(e) => {
              // Só troca a imagem: não abre a janela do card
              e.preventDefault();
              e.stopPropagation();
              setI(n);
              setParado(true);
            }}
          />
        ))}
      </div>
    </div>
  );
}

/** Cards editados no painel, no formato dos cards de notícias: só a imagem (ou o carrossel); ao tocar, os textos abrem na janela. */
export function CardsDestaque({ cards }: { cards: Card[] }) {
  return (
    <ul className="news4">
      {cards.map((c) => {
        const imagens = [c.imagem, ...(c.imagens ?? [])].filter(Boolean);
        const dentro = (
          <>
            <div className={`n-cover santos${imagens.length ? " foto" : ""}`}>
              {imagens.length > 1 ? <Carrossel imagens={imagens} titulo={c.titulo} /> : imagens[0] ? <ImagemCard src={imagens[0]} alt={c.titulo} /> : null}
            </div>
            <div className="n-body cm-texto">
              <h3>{c.titulo}</h3>
              <Paragrafos texto={c.texto} />
              {c.rotulo && <time>{c.rotulo}</time>}
            </div>
          </>
        );
        return (
          <li key={c.id}>
            {c.link ? (
              <a className="n-card cartao-modal" href={c.link} {...(externo(c.link) ? { target: "_blank", rel: "noopener" } : {})}>
                {dentro}
              </a>
            ) : (
              <div className="n-card cartao-modal">{dentro}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Imagem vertical da coluna da direita (no lugar da Bíblia); ao tocar, abre com o título e o texto. */
export function ImagemLateral({ imagem, titulo, texto }: { imagem: string; titulo?: string; texto?: string }) {
  return (
    <figure className="conexao-video conexao-lateral cartao-modal">
      <img src={imagem} alt={titulo ?? ""} loading="lazy" decoding="async" />
      <figcaption className="cm-texto">
        {titulo && <h3>{titulo}</h3>}
        {texto && <Paragrafos texto={texto} />}
      </figcaption>
    </figure>
  );
}

/** Notícia na coluna da direita (no lugar da Bíblia), do tamanho da coluna: a foto com o título por cima; ao tocar, o texto abre na janela. */
export function NoticiaLateral({ card }: { card: Card }) {
  const foco = focoDe(card.imagem);
  return (
    <figure className="conexao-video conexao-lateral noticia-lateral cartao-modal">
      {card.imagem && <img src={card.imagem} alt={card.titulo} loading="lazy" decoding="async" referrerPolicy="no-referrer" style={foco ? { objectPosition: foco } : undefined} />}
      <div className="nl-faixa" aria-hidden="true">
        <span className="nl-tag">Notícia</span>
        <strong>{card.titulo}</strong>
        {card.rotulo && <small>{card.rotulo}</small>}
      </div>
      <figcaption className="cm-texto">
        <h3>{card.titulo}</h3>
        <Paragrafos texto={card.texto} />
        {card.rotulo && <time>{card.rotulo}</time>}
      </figcaption>
    </figure>
  );
}
