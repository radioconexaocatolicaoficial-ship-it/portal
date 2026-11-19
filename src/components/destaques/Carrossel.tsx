"use client";

import { Children, useEffect, useRef, useState } from "react";
import { useCelular } from "../useCelular";

/**
 * Carrossel dos banners de destaque da capa.
 * - passa sozinho a cada 8 segundos (ou no tempo próprio de cada destaque, em `tempos`, em milissegundos);
 * - pausa com o mouse ou o foco do teclado em cima; setas nas laterais, por dentro do banner;
 * - não gira para quem pediu "Sem movimento" (ou tem "reduzir movimento" no aparelho);
 * - os destaques escondidos ficam inertes: leitores de tela e o Tab só alcançam o que está à vista;
 * - no celular: sem setas nas laterais; troca deslizando o dedo e mostra pontos de posição embaixo,
 *   e todos os destaques passam no mesmo tempo (o da rádio não fica parado 7 minutos).
 */
export function Carrossel({ rotulos, tempos = {}, children }: { rotulos: string[]; tempos?: Record<number, number>; children: React.ReactNode }) {
  const slides = Children.toArray(children);
  const n = slides.length;
  const [atual, setAtual] = useState(0);
  const [emFoco, setEmFoco] = useState(false);
  // Um vídeo começou a tocar num destaque: o carrossel para de girar de vez
  const [travado, setTravado] = useState(false);
  const celular = useCelular();
  const toque = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const travar = () => setTravado(true);
    window.addEventListener("destaque:travar", travar);
    return () => window.removeEventListener("destaque:travar", travar);
  }, []);

  const tempoAtual = celular ? 7000 : (tempos[atual] ?? 8000);
  useEffect(() => {
    if (emFoco || travado || n < 2) return;
    // Cada destaque tem o seu tempo; ao trocar (sozinho ou pela pessoa), o tempo do novo começa do zero.
    const t = setTimeout(() => {
      const semMovimento = document.documentElement.dataset.movimento || matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!semMovimento) setAtual((x) => (x + 1) % n);
    }, tempoAtual);
    return () => clearTimeout(t);
  }, [emFoco, travado, n, atual, tempoAtual]);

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
      // Deslizar o dedo para o lado troca o destaque (só conta se o gesto for mais lateral que vertical)
      onTouchStart={(e) => {
        toque.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        const ini = toque.current;
        toque.current = null;
        if (!ini) return;
        const dx = e.changedTouches[0].clientX - ini.x;
        const dy = e.changedTouches[0].clientY - ini.y;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) ir(atual + (dx < 0 ? 1 : -1));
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

      {/* Celular: pontos de posição embaixo do banner (no computador ficam as setas) */}
      <div className="carrossel-pontos carrossel-pontos-cel" role="group" aria-label="Escolher destaque">
        {slides.map((_, k) => (
          <button key={k} type="button" className="carrossel-ponto" aria-current={k === atual ? "true" : undefined} aria-label={`Destaque ${k + 1} de ${n}`} onClick={() => ir(k)} />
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
