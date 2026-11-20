"use client";

/**
 * Instalação do app (PWA) sem loja: guarda o pedido nativo do navegador (Android/Chrome)
 * para usar quando a pessoa tocar em "Instalar"; no iPhone/iPad devolve as instruções.
 */
type PedidoInstalacao = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

let pedido: PedidoInstalacao | null = null;
const ouvintes = new Set<() => void>();

if (typeof window !== "undefined") {
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    pedido = e as PedidoInstalacao;
  });
  addEventListener("appinstalled", () => {
    pedido = null;
    ouvintes.forEach((f) => f());
  });
}

export const aoInstalar = (f: () => void) => {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
};

export const ehIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export const jaInstalado = () =>
  typeof window !== "undefined" && (matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);

/** Abre o pedido nativo; sem ele, devolve o texto com o passo a passo. */
export async function instalarApp(): Promise<{ ok: boolean; dica?: string }> {
  if (pedido) {
    const p = pedido;
    pedido = null;
    await p.prompt();
    const r = await p.userChoice;
    return { ok: r.outcome === "accepted", dica: r.outcome === "accepted" ? "Instalando o app…" : undefined };
  }
  return {
    ok: false,
    dica: ehIos()
      ? "No iPhone ou iPad: toque em Compartilhar (quadrado com seta) e depois em Adicionar à Tela de Início."
      : "No menu do navegador (⋮), toque em Instalar app ou Adicionar à tela inicial.",
  };
}
