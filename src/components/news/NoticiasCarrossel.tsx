"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CartaoSP } from "@/components/home/NoticiasSP";

/**
 * Seção de notícias em carrossel: uma linha de 4 cards (2 no tablet, 1 no celular) e as setas no alto,
 * à direita, para ver as outras matérias. Anda um card por clique.
 */
export function NoticiasCarrossel({
  id,
  eyebrow,
  titulo,
  site,
  rotuloSite,
  cartoes,
}: {
  id: string;
  eyebrow: string;
  titulo: string;
  site?: string;
  rotuloSite?: string;
  cartoes: CartaoSP[];
}) {
  const [i, setI] = useState(0);
  const [por, setPor] = useState(4);
  // Quantos cards cabem por vez (igual ao CSS: 4 no computador, 2 no tablet, 1 no celular).
  useEffect(() => {
    const ler = () => setPor(window.innerWidth <= 620 ? 1 : window.innerWidth <= 1100 ? 2 : 4);
    ler();
    window.addEventListener("resize", ler);
    return () => window.removeEventListener("resize", ler);
  }, []);
  const ultimo = Math.max(0, cartoes.length - por);
  const atual = Math.min(i, ultimo);

  return (
    <div className="nc">
      <div className="sec-head">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h2 id={`${id}-titulo`}>{titulo}</h2>
        </div>
        <div className="shop-acoes">
          {site && (
            <a className="more" href={site} target="_blank" rel="noopener">
              {rotuloSite}
            </a>
          )}
          {cartoes.length > por && (
            <>
              <button type="button" className="shop-seta nc-seta" onClick={() => setI(Math.max(0, atual - 1))} disabled={atual === 0} aria-label={`Notícias anteriores de ${titulo}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m15 6-6 6 6 6" />
                </svg>
              </button>
              <button
                type="button"
                className="shop-seta nc-seta"
                onClick={() => setI(Math.min(ultimo, atual + 1))}
                disabled={atual >= ultimo}
                aria-label={`Mais notícias de ${titulo}`}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m9 6 6 6-6 6" />
                </svg>
              </button>
            </>
          )}
        </div>
      </div>
      <div className="nc-janela">
        <ul className="nc-trilho" style={{ "--i": atual, "--por": por } as React.CSSProperties}>
          {cartoes.map((n, k) => (
            <li key={n.id}>
              <Link className="n-card" href={n.href} {...(n.externo ? { target: "_blank", rel: "noopener" } : {})}>
                <div className={`n-cover ${n.f}${n.image ? " foto" : ""}`}>{n.image && <img src={n.image} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />}</div>
                <div className="n-body">
                  <h3>{n.title}</h3>
                  {n.summary && <p>{n.summary}</p>}
                  <time>
                    {n.fonte} · {n.when}
                  </time>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
