"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BannerRadio } from "./BannerRadio";
import "../../app/home.css";

/** Bloco com título de verdade (h2 fora de janelas, barras laterais e do banner do topo). */
const temTitulo = (el: Element) => [...el.querySelectorAll("h2")].some((h) => !h.closest("dialog, aside, .hero, .nd-hero-pg, .banner-radio-caixa"));
/** `.fm-depois` é conteúdo que a página quer depois do banner: não conta como seção. */
const blocosDe = (pai: Element) => [...pai.children].filter((el) => !el.matches(".hero, .nd-hero-pg, .banner-radio-caixa, .fm-depois, script, style, aside, dialog") && temTitulo(el));

/**
 * Blocos principais da página (os de primeiro nível com título). Quando todo o conteúdo está dentro
 * de um invólucro só, desce até o nível em que ficam as seções.
 */
function secoesDaPagina() {
  const main = document.querySelector("main");
  if (!main) return [];
  let blocos = blocosDe(main);
  for (let nivel = 0; nivel < 3 && blocos.length === 1 && blocosDe(blocos[0]).length >= 2; nivel++) blocos = blocosDe(blocos[0]);
  return blocos;
}

/**
 * Banner da rádio em todas as páginas, logo depois da segunda seção de conteúdo
 * (com uma seção só, depois dela). Fica no layout e se reposiciona a cada troca de página.
 */
export function BannerNasPaginas() {
  const caminho = usePathname();
  const [alvo, setAlvo] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const caixa = document.createElement("div");
    caixa.className = "nd-home banner-radio-caixa";
    let espera = 0;
    let vigia = 0;
    let verificacoes = 0;

    /** Põe (ou repõe) a caixa do banner depois da 2ª seção; devolve se conseguiu. */
    const posicionar = (aceitarUma: boolean) => {
      const secoes = secoesDaPagina();
      const ref = secoes[1] ?? (aceitarUma ? secoes[0] : undefined);
      if (!ref) return false;
      if (ref.nextElementSibling !== caixa) ref.after(caixa);
      return true;
    };

    // Só depois que a página carregou e o React terminou de montá-la: inserir antes disso
    // faz o React estranhar o HTML e refazer a página inteira.
    const comecar = () => {
      espera = window.setTimeout(() => {
        let tentativas = 0;
        const tentar = () => {
          if (posicionar(tentativas >= 15)) {
            setAlvo(caixa);
            // Se a página trocar de conteúdo (carregamento por partes), o banner volta para o lugar.
            vigia = window.setInterval(() => {
              if (++verificacoes > 20) window.clearInterval(vigia);
              if (!caixa.isConnected) posicionar(true);
            }, 1000);
            return;
          }
          if (++tentativas <= 15) espera = window.setTimeout(tentar, 300);
        };
        tentar();
      }, 400);
    };
    if (document.readyState === "complete") comecar();
    else window.addEventListener("load", comecar, { once: true });

    return () => {
      window.removeEventListener("load", comecar);
      window.clearTimeout(espera);
      window.clearInterval(vigia);
      caixa.remove();
      setAlvo(null);
    };
  }, [caminho]);

  return alvo ? createPortal(<BannerRadio />, alvo) : null;
}
