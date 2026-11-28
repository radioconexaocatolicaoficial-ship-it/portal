"use client";

import { useEffect } from "react";

/**
 * Enquadramento das imagens de prévia dos cards (o portal inteiro), conforme o formato de cada foto:
 * - mais ou menos do formato do quadro: preenche, centralizada;
 * - um pouco mais alta que o quadro (pessoas, grupos): preenche puxando para cima, para não cortar as cabeças;
 * - bem mais alta (cartazes, artes do Instagram, retratos): aparece inteira, sem corte, sobre um fundo
 *   desfocado da própria imagem que preenche o quadro.
 */
const LIMITE_ALTA = 0.78;

function ajustar(img: HTMLImageElement) {
  if (!img.complete || !img.naturalWidth) return;
  const pai = img.parentElement;
  if (img.dataset.ajuste === "alta" && pai) {
    pai.classList.remove("img-fundo", "img-fundo-rel");
    pai.style.removeProperty("--img-fundo");
  }
  delete img.dataset.ajuste;
  if (getComputedStyle(img).objectFit !== "cover") return;
  const largura = img.clientWidth;
  const altura = img.clientHeight;
  // Só imagens de card (não os banners de largura total nem miniaturas e avatares).
  if (largura < 80 || altura < 60 || largura > 900) return;
  const formatoFoto = img.naturalWidth / img.naturalHeight;
  const formatoQuadro = largura / altura;
  if (formatoFoto >= formatoQuadro * 0.98) return;
  // O fundo desfocado vai no quadro da foto; se a imagem não ocupa o quadro inteiro, só puxa para cima.
  const ocupaOQuadro = pai && Math.abs(pai.clientWidth - largura) <= 4 && Math.abs(pai.clientHeight - altura) <= 4;
  if (formatoFoto < formatoQuadro * LIMITE_ALTA && pai && ocupaOQuadro) {
    img.dataset.ajuste = "alta";
    pai.classList.add("img-fundo");
    if (getComputedStyle(pai).position === "static") pai.classList.add("img-fundo-rel");
    pai.style.setProperty("--img-fundo", `url("${(img.currentSrc || img.src).replace(/"/g, "%22")}")`);
  } else {
    img.dataset.ajuste = "topo";
  }
}

export function AjusteImagens() {
  useEffect(() => {
    const todas = () => document.querySelectorAll<HTMLImageElement>("main img").forEach(ajustar);
    const aoCarregar = (e: Event) => {
      if (e.target instanceof HTMLImageElement && e.target.closest("main")) ajustar(e.target);
    };
    document.addEventListener("load", aoCarregar, true);
    todas();
    // Cards que entram depois (carrosséis, "carregar mais") com a imagem já em cache.
    const obs = new MutationObserver((mudancas) => {
      for (const m of mudancas)
        m.addedNodes.forEach((n) => {
          if (n instanceof HTMLImageElement) ajustar(n);
          else if (n instanceof HTMLElement) n.querySelectorAll("img").forEach(ajustar);
        });
    });
    obs.observe(document.body, { childList: true, subtree: true });
    let espera = 0;
    const aoRedimensionar = () => {
      clearTimeout(espera);
      espera = window.setTimeout(todas, 200);
    };
    window.addEventListener("resize", aoRedimensionar);
    return () => {
      document.removeEventListener("load", aoCarregar, true);
      obs.disconnect();
      window.removeEventListener("resize", aoRedimensionar);
      clearTimeout(espera);
    };
  }, []);
  return null;
}
