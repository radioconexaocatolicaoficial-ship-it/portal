"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

export type ItemLoja = { slug: string; nome: string; categoria: string; imagem: string; preco: string };

const INTERVALO = 3500;

/**
 * Carrossel da Conexão Shop: anda um produto por vez e, ao chegar ao fim, continua do começo sem salto
 * (a lista é repetida e a volta ao início acontece sem animação). Para ao passar o mouse ou focar com o teclado.
 */
export function LojaCarrossel({ itens }: { itens: ItemLoja[] }) {
  const n = itens.length;
  const [i, setI] = useState(0);
  const [animar, setAnimar] = useState(true);
  const [parado, setParado] = useState(false);
  const reduzido = useRef(false);

  useEffect(() => {
    reduzido.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const proximo = useCallback(() => {
    setAnimar(true);
    setI((v) => v + 1);
  }, []);

  const anterior = () => {
    if (i === 0) {
      // Volta para a cópia do fim sem animação e então anda um para trás.
      setAnimar(false);
      setI(n);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setAnimar(true);
          setI(n - 1);
        }),
      );
      return;
    }
    setAnimar(true);
    setI((v) => v - 1);
  };

  useEffect(() => {
    if (parado || n < 2 || reduzido.current) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") proximo();
    }, INTERVALO);
    return () => clearInterval(id);
  }, [parado, n, proximo]);

  // Chegou à cópia do primeiro: volta ao início de verdade, sem animação.
  const aoTerminar = () => {
    if (i < n) return;
    setAnimar(false);
    setI(i - n);
  };

  if (!n) return null;
  const lista = [...itens, ...itens];

  return (
    <div
      className="shop-carrossel"
      onMouseEnter={() => setParado(true)}
      onMouseLeave={() => setParado(false)}
      onFocus={() => setParado(true)}
      onBlur={() => setParado(false)}
      role="region"
      aria-roledescription="carrossel"
      aria-labelledby="loja-titulo"
    >
      <div className="sec-head">
        <div>
          <span className="eyebrow">Loja</span>
          <h2 id="loja-titulo">Conexão Shop</h2>
        </div>
        <div className="shop-acoes">
          <Link className="more" href="https://loja.conexaocatolica.com">
            Ver a loja
          </Link>
          <button type="button" className="shop-seta" onClick={anterior} aria-label="Produto anterior">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 6-6 6 6 6" />
            </svg>
          </button>
          <button type="button" className="shop-seta" onClick={proximo} aria-label="Próximo produto">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 6 6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
      <div className="shop-janela">
        <ul
          className="shop-trilho"
          style={{ "--i": i, transition: animar ? undefined : "none" } as React.CSSProperties}
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget) aoTerminar();
          }}
        >
          {lista.map((p, k) => {
            const copia = k >= n;
            return (
              <li key={`${p.slug}-${k}`} aria-hidden={copia || undefined}>
                <Link className="p-card" href={`https://loja.conexaocatolica.com/#${p.slug}`} tabIndex={copia ? -1 : undefined}>
                  <span className="p-img">
                    <img src={p.imagem} alt="" loading="lazy" />
                  </span>
                  <small>{p.categoria}</small>
                  <h3>{p.nome}</h3>
                  <span className="price">{p.preco}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
