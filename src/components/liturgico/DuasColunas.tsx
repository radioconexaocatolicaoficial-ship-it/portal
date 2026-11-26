"use client";

import { useLayoutEffect, useRef, useState } from "react";

export type Bloco = { chave: string; conteudo: React.ReactNode };

const VAO = 16;

/**
 * Duas colunas com a mesma altura e sem rolagem própria: os blocos ficam na ordem, divididos no ponto
 * em que as alturas das duas colunas ficam mais parecidas. O último card da coluna mais curta estica
 * até a base da outra. A divisão é refeita quando o conteúdo ou a largura mudam.
 */
export function DuasColunas({ blocos }: { blocos: Bloco[] }) {
  const raiz = useRef<HTMLDivElement>(null);
  const n = blocos.length;
  const [corte, setCorte] = useState(() => Math.ceil(n / 2));
  const k = Math.min(Math.max(corte, 1), Math.max(n - 1, 1));
  const chaves = blocos.map((b) => b.chave).join("|");

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el || n < 2) return;
    const calcular = () => {
      // Uma coluna só (celular): a ordem já é a certa, não há o que equilibrar.
      if (getComputedStyle(el).gridTemplateColumns.split(" ").length < 2) return;
      // Mede a altura natural de cada bloco, sem o esticamento do último card.
      el.classList.add("dc-medindo");
      const alturas = new Array<number>(n).fill(0);
      el.querySelectorAll<HTMLElement>(".dc-item").forEach((it) => {
        alturas[Number(it.dataset.i)] = it.getBoundingClientRect().height;
      });
      el.classList.remove("dc-medindo");
      const soma = (de: number, ate: number) => alturas.slice(de, ate).reduce((s, h) => s + h, 0) + VAO * Math.max(0, ate - de - 1);
      let melhor = k;
      let menor = Infinity;
      for (let c = 1; c < n; c++) {
        const dif = Math.abs(soma(0, c) - soma(c, n));
        if (dif < menor - 1) {
          menor = dif;
          melhor = c;
        }
      }
      if (melhor !== k) setCorte(melhor);
    };
    calcular();
    const ro = new ResizeObserver(() => calcular());
    ro.observe(el);
    el.querySelectorAll(".dc-item > *").forEach((c) => ro.observe(c));
    return () => ro.disconnect();
  }, [chaves, n, k]);

  const coluna = (de: number, ate: number) =>
    blocos.slice(de, ate).map((b, j) => (
      <div key={b.chave} className="dc-item" data-i={de + j}>
        {b.conteudo}
      </div>
    ));

  return (
    <div ref={raiz} className="dc">
      <div className="dc-col">{coluna(0, k)}</div>
      <div className="dc-col">{coluna(k, n)}</div>
    </div>
  );
}
