"use client";

import { Children, useEffect, useRef } from "react";

/**
 * No computador, a lista vai só até o fim de um elemento da coluna vizinha (`siblingSelector`),
 * escondendo os itens que não cabem inteiros. No celular e no tablet (colunas empilhadas),
 * mostra os primeiros `mobileCount`.
 *
 * Recalcula quando qualquer uma das colunas muda de tamanho (imagens carregando, player, fontes).
 * Os itens continuam no layout (apenas ficam invisíveis), então a medição é estável.
 */
export function FitToColumn({ children, siblingSelector, mobileCount = 8, className = "" }: { children: React.ReactNode; siblingSelector: string; mobileCount?: number; className?: string }) {
  const items = Children.toArray(children);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const sibling = document.querySelector<HTMLElement>(siblingSelector);
    if (!list || !sibling) return;
    const column = sibling.closest("aside") ?? sibling.parentElement ?? sibling;
    const kids = () => [...list.children] as HTMLElement[];

    const measure = () => {
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      if (!desktop) {
        list.style.maxHeight = "";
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
      kids().forEach((k) => {
        k.style.visibility = k.offsetTop + k.offsetHeight <= avail + 1 ? "" : "hidden";
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(column);
    ro.observe(list);
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
    };
  }, [siblingSelector, mobileCount, items.length]);

  return (
    <div ref={listRef} className={`relative overflow-hidden ${className}`}>
      {items.map((child, i) => (
        <div key={i}>{child}</div>
      ))}
    </div>
  );
}
