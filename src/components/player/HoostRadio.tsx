"use client";

import { useEffect, useRef } from "react";

/**
 * Player oficial da HoostCast (Rádio Conexão Católica São Paulo).
 *
 * O script da Hoost só inicializa os players que existem quando ele carrega e não
 * expõe função para reiniciar. Por isso criamos UM elemento do player, carregamos o
 * script uma vez, e movemos esse mesmo elemento para o "encaixe" visível da página.
 * Ao trocar de página o player não é recriado e o áudio não é interrompido.
 */
const SCRIPT = "https://cast5.hoost.com.br/p/ogvopund/player.js";

const CONFIG: Record<string, string> = {
  "data-theme": "2",
  "data-accent": "#123C9C",
  "data-bg": "#ffffff",
  "data-text-color": "#141a2b",
  "data-cover": "false",
  "data-fixed-logo": "true",
  "data-title": "true",
  "data-artist": "false",
  "data-album": "false",
  "data-listeners": "false",
};

let widget: HTMLDivElement | null = null;
let park: HTMLDivElement | null = null;
const slots: HTMLElement[] = [];

function ensureWidget() {
  if (widget) return;
  park = document.createElement("div");
  park.hidden = true;
  document.body.appendChild(park);

  widget = document.createElement("div");
  widget.className = "rdios-player";
  for (const [k, v] of Object.entries(CONFIG)) widget.setAttribute(k, v);
  park.appendChild(widget);

  // O player da Hoost cria botões só com ícone: damos nome a eles para os leitores de tela.
  const rotular = () => {
    widget?.querySelectorAll<HTMLElement>("button:not([aria-label])").forEach((b) => {
      if (!b.textContent?.trim()) b.setAttribute("aria-label", b.closest("[class*='vol']") ? "Ativar ou silenciar o som" : "Tocar ou pausar a rádio");
    });
    widget?.querySelectorAll<HTMLInputElement>("input[type='range']:not([aria-label])").forEach((r) => r.setAttribute("aria-label", "Volume da rádio"));
  };
  new MutationObserver(rotular).observe(widget, { childList: true, subtree: true });

  // O script procura os ".rdios-player" já presentes no documento ao carregar.
  const s = document.createElement("script");
  s.src = SCRIPT;
  s.async = true;
  document.body.appendChild(s);
}

function place() {
  if (!widget || !park) return;
  const target = slots[slots.length - 1] ?? park;
  if (widget.parentElement !== target) target.appendChild(widget);
}

function claim(el: HTMLElement) {
  ensureWidget();
  slots.push(el);
  place();
  return () => {
    const i = slots.lastIndexOf(el);
    if (i >= 0) slots.splice(i, 1);
    place();
  };
}

type Props = {
  /** Media query em que este encaixe fica ativo, ex.: "(max-width: 767px)". */
  media?: string;
  className?: string;
};

export function HoostRadio({ media, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mql = media ? window.matchMedia(media) : null;
    let release: (() => void) | null = null;
    const sync = () => {
      const want = !mql || mql.matches;
      if (want && !release) release = claim(el);
      else if (!want && release) {
        release();
        release = null;
      }
    };
    sync();
    mql?.addEventListener("change", sync);
    return () => {
      mql?.removeEventListener("change", sync);
      release?.();
    };
  }, [media]);

  return <div ref={ref} className={`hoost-slot ${className}`} />;
}
