"use client";

import { useSyncExternalStore } from "react";

/**
 * Instalação do app (PWA) sem loja, igual em todo o portal:
 * - Android, Edge e Chrome com o pedido nativo do navegador: instala com um toque;
 * - iPhone/iPad, Mac, Firefox, Samsung Internet e navegadores internos (WhatsApp, Instagram, Facebook…):
 *   abre o guia ilustrado (/app/guia-instalar.js, o mesmo do app) com os passos daquele aparelho;
 * - app já instalado: os botões viram "Abrir a rádio".
 * Qualquer link ou botão com o atributo data-instalar passa a seguir essas regras.
 */
type PedidoInstalacao = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
type Guia = {
  abrir: (o: { destino?: string; instalarAgora?: () => void; aoInstalado?: () => void }) => string;
  detectar: () => { so: string; nav: string; app: string };
};
type JanelaComGuia = Window & { CCGuia?: Guia };

const CHAVE = "cc:app-instalado";
const DESTINO = "/app";
/** O app (/app) é uma página estática fora do roteador do Next.js: precisa de carregamento completo, não de router.push. */
// eslint-disable-next-line @next/next/no-location-assign-relative-destination
const abrirApp = () => window.location.assign(DESTINO);

let pedido: PedidoInstalacao | null = null;
let instalado = false;
const ouvintesInstalado = new Set<() => void>();
const ouvintes = new Set<() => void>();

const avisar = () => ouvintes.forEach((f) => f());
function marcar(v: boolean) {
  try {
    if (v) localStorage.setItem(CHAVE, "1");
    else localStorage.removeItem(CHAVE);
  } catch {
    /* sem armazenamento */
  }
  if (v !== instalado) {
    instalado = v;
    avisar();
  }
}

export const jaInstalado = () =>
  typeof window !== "undefined" && (matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);

if (typeof window !== "undefined") {
  try {
    instalado = jaInstalado() || localStorage.getItem(CHAVE) === "1";
  } catch {
    instalado = jaInstalado();
  }
  if (jaInstalado()) marcar(true);
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    pedido = e as PedidoInstalacao;
    // O navegador só oferece a instalação quando o app NÃO está instalado
    marcar(false);
  });
  addEventListener("appinstalled", () => {
    pedido = null;
    marcar(true);
    ouvintesInstalado.forEach((f) => f());
  });
  // Chrome do Android: pergunta ao sistema se o app deste site já está instalado
  const nav = navigator as Navigator & { getInstalledRelatedApps?: () => Promise<unknown[]> };
  nav
    .getInstalledRelatedApps?.()
    .then((l) => {
      if (l.length) marcar(true);
    })
    .catch(() => {});

  // Links e botões marcados com data-instalar (rodapé, faixas etc.): instalam ou abrem o guia; instalado, abrem a rádio.
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = (e.target as HTMLElement | null)?.closest?.("[data-instalar]");
    if (!el) return;
    e.preventDefault();
    if (instalado) abrirApp();
    else void pedirInstalacao();
  });
}

/** Avisa quando o app acabou de ser instalado (para trocar textos e fechar cartões). */
export const aoInstalar = (f: () => void) => {
  ouvintesInstalado.add(f);
  return () => {
    ouvintesInstalado.delete(f);
  };
};

/** O app está instalado neste aparelho (ou aberto como app). Atualiza sozinho. */
export function useAppInstalado() {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => instalado,
    () => false,
  );
}

/** O navegador já ofereceu a instalação direta (Android/Chrome/Edge). */
export const podeInstalar = () => pedido !== null;

export const ehIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

let carregando: Promise<Guia | undefined> | null = null;
/** Carrega o guia ilustrado só na primeira vez que alguém pede para instalar. */
function carregarGuia(): Promise<Guia | undefined> {
  const w = window as JanelaComGuia;
  if (w.CCGuia) return Promise.resolve(w.CCGuia);
  carregando ??= new Promise((ok) => {
    const s = document.createElement("script");
    s.src = "/app/guia-instalar.js";
    s.async = true;
    s.onload = () => ok(w.CCGuia);
    s.onerror = () => {
      carregando = null;
      ok(undefined);
    };
    document.head.appendChild(s);
  });
  return carregando;
}

async function pedidoNativo(): Promise<boolean> {
  if (!pedido) return false;
  const p = pedido;
  pedido = null;
  await p.prompt();
  const r = await p.userChoice;
  return r.outcome === "accepted";
}

/**
 * O que o botão INSTALAR faz em qualquer lugar do portal.
 * Devolve "instalando" (aceitou o pedido nativo), "cancelado", "guia" (abriu o passo a passo) ou "aberto" (já instalado).
 */
export async function pedirInstalacao(): Promise<"instalando" | "cancelado" | "guia" | "aberto"> {
  if (instalado && !pedido) {
    abrirApp();
    return "aberto";
  }
  const guia = await carregarGuia();
  const interno = guia?.detectar().nav === "interno";
  // Pedido nativo disponível (e fora de app de rede social): instala direto, sem passar pelo guia
  if (pedido && !interno) return (await pedidoNativo()) ? "instalando" : "cancelado";
  if (!guia) {
    abrirApp();
    return "aberto";
  }
  guia.abrir({ destino: `${DESTINO}#instalar`, aoInstalado: () => abrirApp() });
  return "guia";
}

/** Compatibilidade com o código antigo: instala ou abre o guia. */
export async function instalarApp(): Promise<{ ok: boolean; dica?: string }> {
  const r = await pedirInstalacao();
  return { ok: r === "instalando", dica: r === "instalando" ? "Instalando o app…" : undefined };
}
