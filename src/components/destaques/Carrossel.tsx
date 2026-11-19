"use client";

import { Children, useEffect, useState } from "react";
import { useCelular } from "../useCelular";

/**
 * Carrossel dos banners de destaque da capa.
 * - passa sozinho a cada 8 segundos (ou no tempo próprio de cada destaque, em `tempos`, em milissegundos);
 * - pausa com o mouse ou o foco do teclado em cima; setas nas laterais, por dentro do banner;
 * - não gira para quem pediu "Sem movimento" (ou tem "reduzir movimento" no aparelho);
 * - os destaques escondidos ficam inertes: leitores de tela e o Tab só alcançam o que está à vista;
 * - no celular não gira: os destaques ficam um abaixo do outro (os 4 primeiros, e o resto em "Ver mais").
 */
const MOSTRAR_NO_CELULAR = 4;

export function Carrossel({ rotulos, tempos = {}, children }: { rotulos: string[]; tempos?: Record<number, number>; children: React.ReactNode }) {
  const slides = Children.toArray(children);
  const n = slides.length;
  const [atual, setAtual] = useState(0);
  const [emFoco, setEmFoco] = useState(false);
  // Um vídeo começou a tocar num destaque: o carrossel para de girar de vez
  const [travado, setTravado] = useState(false);
  const celular = useCelular();
  const [todos, setTodos] = useState(false);
  useEffect(() => {
    const travar = () => setTravado(true);
    window.addEventListener("destaque:travar", travar);
    return () => window.removeEventListener("destaque:travar", travar);
  }, []);

  const tempoAtual = tempos[atual] ?? 8000;
  useEffect(() => {
    if (emFoco || travado || celular || n < 2) return;
    // Cada destaque tem o seu tempo; ao trocar (sozinho ou pela pessoa), o tempo do novo começa do zero.
    const t = setTimeout(() => {
      const semMovimento = document.documentElement.dataset.movimento || matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!semMovimento) setAtual((x) => (x + 1) % n);
    }, tempoAtual);
    return () => clearTimeout(t);
  }, [emFoco, travado, celular, n, atual, tempoAtual]);

  if (n < 2) return <>{slides}</>;
  const ir = (k: number) => setAtual(((k % n) + n) % n);

  return (
    <section
      className="carrossel"
      aria-roledescription={celular ? undefined : "carrossel"}
      data-todos={todos || undefined}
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
            data-extra={k >= MOSTRAR_NO_CELULAR ? "1" : undefined}
            role="group"
            aria-roledescription="destaque"
            aria-label={`${k + 1} de ${n}: ${rotulos[k] ?? ""}`}
            aria-hidden={!celular && k !== atual}
            inert={celular ? !todos && k >= MOSTRAR_NO_CELULAR : k !== atual}
          >
            {s}
          </div>
        ))}
      </div>

      {n > MOSTRAR_NO_CELULAR && (
        <button type="button" className="carrossel-mais" aria-expanded={todos} onClick={() => setTodos((v) => !v)}>
          {todos ? "Mostrar menos destaques" : `Ver mais ${n - MOSTRAR_NO_CELULAR} destaques`}
        </button>
      )}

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
