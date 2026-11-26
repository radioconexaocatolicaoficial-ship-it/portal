"use client";

import { useEffect, useRef, useState } from "react";

const POR_VEZ = 4;
const INTERVALO = 8000;

function sorteia(total: number, atual: number[]): number[] {
  const fora = [...Array(total).keys()].filter((i) => !atual.includes(i));
  const embaralha = (l: number[]) => l.map((i) => [Math.random(), i] as const).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
  // Prioriza os que não estavam na tela, para a troca sempre aparecer.
  return [...embaralha(fora), ...embaralha(atual)].slice(0, POR_VEZ);
}

/**
 * Grade 2×2 que troca os cards por outros sorteados a cada 8 segundos.
 * Para quando o mouse ou o foco do teclado está sobre ela e quando a pessoa pediu menos movimento.
 */
export function GradeRotativa({ itens, completar }: { itens: React.ReactNode[]; completar?: React.ReactNode }) {
  const [mostrando, setMostrando] = useState(() => [...Array(Math.min(itens.length, POR_VEZ)).keys()]);
  const [rodada, setRodada] = useState(0);
  const pausada = useRef(false);

  useEffect(() => {
    if (itens.length <= POR_VEZ || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (pausada.current || document.hidden) return;
      setMostrando((atual) => sorteia(itens.length, atual));
      setRodada((r) => r + 1);
    }, INTERVALO);
    return () => clearInterval(id);
  }, [itens.length]);

  return (
    <div
      className="evp-grade evp-rotativa"
      onMouseEnter={() => (pausada.current = true)}
      onMouseLeave={() => (pausada.current = false)}
      onFocus={() => (pausada.current = true)}
      onBlur={() => (pausada.current = false)}
    >
      {mostrando.map((i) => (
        <div key={`${rodada}-${i}`} className="evp-rotativa-item">
          {itens[i]}
        </div>
      ))}
      {mostrando.length < POR_VEZ && completar}
    </div>
  );
}
