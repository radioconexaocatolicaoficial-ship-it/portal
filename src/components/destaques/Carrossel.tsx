"use client";

import { Children, useEffect, useState } from "react";

/**
 * Carrossel dos banners de destaque da capa.
 * - passa sozinho a cada 8 segundos;
 * - pausa com o mouse ou o foco do teclado em cima; setas nas laterais, por dentro do banner;
 * - não gira para quem pediu "Sem movimento" (ou tem "reduzir movimento" no aparelho);
 * - os destaques escondidos ficam inertes: leitores de tela e o Tab só alcançam o que está à vista.
 */
export function Carrossel({ rotulos, children }: { rotulos: string[]; children: React.ReactNode }) {
  const slides = Children.toArray(children);
  const n = slides.length;
  const [atual, setAtual] = useState(0);
  const [emFoco, setEmFoco] = useState(false);
  // Um vídeo começou a tocar num destaque: o carrossel para de girar de vez
  const [travado, setTravado] = useState(false);
  useEffect(() => {
    const travar = () => setTravado(true);
    window.addEventListener("destaque:travar", travar);
    return () => window.removeEventListener("destaque:travar", travar);
  }, []);

  useEffect(() => {
    if (emFoco || travado || n < 2) return;
    const t = setInterval(() => {
      const semMovimento = document.documentElement.dataset.movimento || matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!semMovimento) setAtual((x) => (x + 1) % n);
    }, 8000);
    return () => clearInterval(t);
  }, [emFoco, travado, n]);

  if (n < 2) return <>{slides}</>;
  const ir = (k: number) => setAtual(((k % n) + n) % n);

  return (
    <section
      className="carrossel"
      aria-roledescription="carrossel"
      aria-label="Destaques"
      onMouseEnter={() => setEmFoco(true)}
      onMouseLeave={() => setEmFoco(false)}
      onFocus={() => setEmFoco(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setEmFoco(false);
      }}
    >
      <div className="carrossel-trilho">
        {slides.map((s, k) => (
          <div
            key={k}
            className="carrossel-slide"
            data-ativo={k === atual ? "1" : undefined}
            role="group"
            aria-roledescription="destaque"
            aria-label={`${k + 1} de ${n}: ${rotulos[k] ?? ""}`}
            aria-hidden={k !== atual}
            inert={k !== atual}
          >
            {s}
          </div>
        ))}
      </div>

      {/* Só as setas, nas laterais, por dentro do banner */}
      <button type="button" onClick={() => ir(atual - 1)} aria-label="Destaque anterior" className="carrossel-seta carrossel-seta-esq">
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18 9 12l6-6" />
        </svg>
      </button>
      <button type="button" onClick={() => ir(atual + 1)} aria-label="Próximo destaque" className="carrossel-seta carrossel-seta-dir">
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>
    </section>
  );
}
