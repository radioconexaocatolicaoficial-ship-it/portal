"use client";

import { Children, useEffect, useRef } from "react";

/**
 * No computador, a lista vai só até o fim de um elemento da coluna vizinha (`siblingSelector`),
 * escondendo os itens que não cabem inteiros. No celular e no tablet (colunas empilhadas),
 * mostra os primeiros `mobileCount`.
 *
 * Com `grade`, trabalha por linhas inteiras de cards e distribui a sobra entre as linhas,
 * para a última terminar exatamente junto com o elemento de referência.
 *
 * Recalcula quando qualquer uma das colunas muda de tamanho (imagens carregando, player, fontes).
 */
export function FitToColumn({
  children,
  siblingSelector,
  mobileCount = 8,
  grade = false,
  className = "",
}: {
  children: React.ReactNode;
  siblingSelector: string;
  mobileCount?: number;
  grade?: boolean;
  className?: string;
}) {
  const items = Children.toArray(children);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const sibling = document.querySelector<HTMLElement>(siblingSelector);
    if (!list || !sibling) return;
    const column = sibling.closest("aside") ?? sibling.parentElement ?? sibling;
    const kids = () => [...list.children] as HTMLElement[];

    const medirLista = (avail: number) => {
      kids().forEach((k) => {
        k.style.visibility = k.offsetTop + k.offsetHeight <= avail + 1 ? "" : "hidden";
      });
    };

    const medirGrade = (avail: number) => {
      list.style.rowGap = "";
      kids().forEach((k) => (k.style.display = ""));
      const base = parseFloat(getComputedStyle(list).rowGap) || 0;
      // Agrupa os cards por linha (mesmo topo) e guarda o fim mais baixo de cada linha.
      const linhas = new Map<number, { fim: number; itens: HTMLElement[] }>();
      for (const k of kids()) {
        const l = linhas.get(k.offsetTop) ?? { fim: 0, itens: [] };
        l.fim = Math.max(l.fim, k.offsetTop + k.offsetHeight);
        l.itens.push(k);
        linhas.set(k.offsetTop, l);
      }
      const ordem = [...linhas.values()];
      const cabem = ordem.filter((l) => l.fim <= avail + 1);
      ordem.slice(cabem.length).forEach((l) => l.itens.forEach((k) => (k.style.display = "none")));
      if (cabem.length > 1) {
        const sobra = avail - cabem[cabem.length - 1].fim;
        // Distribui a sobra entre as linhas, sem abrir espaços grandes demais.
        if (sobra > 0) list.style.rowGap = `${base + Math.min(sobra / (cabem.length - 1), 72)}px`;
      }
    };

    const measure = () => {
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      if (!desktop) {
        list.style.maxHeight = "";
        list.style.rowGap = "";
        kids().forEach((k, i) => {
          k.style.visibility = "";
          k.style.display = i < mobileCount ? "" : "none";
        });
        return;
      }
      kids().forEach((k) => (k.style.display = ""));
      // Espaço disponível: do topo da lista até o fim do elemento de referência.
      const avail = Math.floor(sibling.getBoundingClientRect().bottom - list.getBoundingClientRect().top);
      list.style.maxHeight = `${Math.max(avail, 0)}px`;
      if (grade) medirGrade(avail);
      else medirLista(avail);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(column);
    // Na grade o próprio ajuste muda a altura da lista; observar a lista criaria um ciclo.
    if (!grade) ro.observe(list);
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
    };
  }, [siblingSelector, mobileCount, grade, items.length]);

  return (
    <div ref={listRef} className={`relative overflow-hidden ${className}`}>
      {items.map((child, i) => (
        <div key={i}>{child}</div>
      ))}
    </div>
  );
}
