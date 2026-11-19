"use client";

import { useRef } from "react";

type Item = { id: string; label: string };

/**
 * Submenu de seções no celular: um botão com a seção atual que abre a lista inteira numa folha que sobe de baixo
 * (no celular a faixa de seções não rola para o lado). No computador fica escondido pelo CSS.
 */
export function SecoesCelular({ itens, atual, titulo, onIr }: { itens: Item[]; atual: string; titulo: string; onIr?: (id: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const rotulo = itens.find((i) => i.id === atual)?.label ?? itens[0]?.label;
  return (
    <>
      <button type="button" className="sec-btn" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        <span className="sec-btn-rot">Nesta página</span>
        <span className="sec-btn-atual">{rotulo}</span>
        <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <dialog ref={ref} className="sec-folha" aria-label={`Seções: ${titulo}`} onClick={(e) => e.target === e.currentTarget && ref.current?.close()}>
        <div className="sec-folha-corpo">
          <p className="sec-folha-titulo">{titulo}</p>
          <ul>
            {itens.map((i) => (
              <li key={i.id}>
                <a
                  href={`#${i.id}`}
                  aria-current={atual === i.id ? "true" : undefined}
                  onClick={(e) => {
                    ref.current?.close();
                    if (onIr) {
                      e.preventDefault();
                      onIr(i.id);
                    }
                  }}
                >
                  {i.label}
                </a>
              </li>
            ))}
          </ul>
          <button type="button" className="sec-folha-fechar" onClick={() => ref.current?.close()}>
            Fechar
          </button>
        </div>
      </dialog>
    </>
  );
}
