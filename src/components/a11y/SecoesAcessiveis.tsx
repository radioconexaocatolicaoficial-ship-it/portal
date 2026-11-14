"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { A11yButton } from "./Acessibilidade";
import {
  falaDe,
  getEstadoVoz,
  getEstadoVozServer,
  itemAnterior,
  lerTexto,
  pararLeitura,
  pausarOuContinuar,
  proximoItem,
  subscribeVoz,
} from "./speech";

/**
 * Acessibilidade em cada parte do site, não só no topo:
 * - (o botão "Ouvir" de cada seção é o componente OuvirSecao, nos títulos);
 * - o modo "Ouvir ao tocar": tocar em qualquer texto, imagem ou banner lê aquele item;
 * - a barra do leitor guiado (anterior, pausar, próximo, parar) enquanto algo é lido;
 * - um botão flutuante de acessibilidade, sempre à mão enquanto a página rola.
 */

/* ---------- Ouvir ao tocar ---------- */
const BLOCO = "h1, h2, h3, h4, p, li, blockquote, figcaption, dd, dt, td, label";
let ultimoLink: Element | null = null;

function aoTocar(e: MouseEvent) {
  if (!document.documentElement.dataset.toque) return;
  const alvo = e.target as HTMLElement | null;
  if (!alvo || !alvo.closest("#conteudo")) return;
  if (alvo.closest("button, input, select, textarea, dialog, iframe, .a11y-float")) return;
  const link = alvo.closest<HTMLElement>("a");
  if (link) {
    // Primeiro toque lê o link (o card inteiro, com a descrição da imagem); o segundo, no mesmo link, abre.
    if (ultimoLink === link) {
      ultimoLink = null;
      return;
    }
    e.preventDefault();
    ultimoLink = link;
    lerTexto(`${falaDe(link)} Toque de novo para abrir.`, link);
    return;
  }
  ultimoLink = null;
  const imagem = alvo.closest<HTMLElement>("img, [role='img']");
  if (imagem && (imagem.getAttribute("alt") || imagem.getAttribute("aria-label"))) {
    lerTexto(falaDe(imagem), imagem);
    return;
  }
  const bloco = alvo.closest<HTMLElement>(BLOCO);
  if (bloco) lerTexto(falaDe(bloco), bloco);
}

/* ---------- Componente ---------- */
const useEstadoVoz = () => useSyncExternalStore(subscribeVoz, getEstadoVoz, getEstadoVozServer);

const Ic = ({ d, fill = false }: { d: string; fill?: boolean }) => (
  <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export function SecoesAcessiveis() {
  const path = usePathname();
  const voz = useEstadoVoz();
  const [topoVisivel, setTopoVisivel] = useState(true);

  // Ao trocar de página, a leitura para.
  useEffect(() => () => pararLeitura(), [path]);

  useEffect(() => {
    document.addEventListener("click", aoTocar, true);
    return () => document.removeEventListener("click", aoTocar, true);
  }, []);

  // O botão flutuante aparece quando o topo (com o botão de acessibilidade) sai da tela.
  useEffect(() => {
    const topo = document.querySelector(".site-header");
    if (!topo) return;
    const io = new IntersectionObserver(([e]) => setTopoVisivel(e.isIntersecting), { rootMargin: "-40px 0px 0px 0px" });
    io.observe(topo);
    return () => io.disconnect();
  }, []);

  return (
    <div className="a11y-float" data-topo-oculto={topoVisivel ? undefined : "1"}>
      {voz.falando && (
        <div className="leitor-bar" role="group" aria-label="Controles da leitura em voz alta">
          {voz.guiado && (
            <>
              <button type="button" onClick={itemAnterior} disabled={voz.pos <= 1} aria-label="Item anterior">
                <Ic d="M15 18 9 12l6-6" />
              </button>
              <span className="leitor-pos" aria-live="polite">
                {voz.pos} de {voz.total}
              </span>
            </>
          )}
          <button type="button" onClick={pausarOuContinuar} aria-label={voz.pausado ? "Continuar a leitura" : "Pausar a leitura"}>
            {voz.pausado ? <Ic d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.04-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" fill /> : <Ic d="M7 5h3v14H7zM14 5h3v14h-3z" fill />}
          </button>
          {voz.guiado && (
            <button type="button" onClick={proximoItem} disabled={voz.pos >= voz.total} aria-label="Próximo item">
              <Ic d="m9 18 6-6-6-6" />
            </button>
          )}
          <button type="button" onClick={pararLeitura} className="leitor-parar">
            <Ic d="M6 6h12v12H6z" fill />
            Parar
          </button>
        </div>
      )}
      {/* Fica sempre montado (o painel não fecha sozinho); só aparece quando o topo sai da tela */}
      <A11yButton compact className="a11y-float-btn" />
    </div>
  );
}
