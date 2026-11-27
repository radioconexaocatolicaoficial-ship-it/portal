/**
 * Narração da Bíblia em áudio: os vídeos da Bíblia Ave-Maria narrada do canal "Bíblia Católica Online"
 * (os mesmos do catolicaflix.com), tocados pelo player oficial do YouTube incorporado.
 * Um vídeo por livro; src/lib/biblia-audio.json guarda o início (em segundos) de cada capítulo,
 * tirado da descrição de cada vídeo.
 */
import AUDIO from "@/lib/biblia-audio.json";

type Faixa = { v: string; d: number; c: (number | null)[] };
const faixas = AUDIO as Record<string, Faixa>;

export const CREDITO = { nome: "Bíblia Católica Online", url: "https://www.youtube.com/@bibliacatolica" };

export const temNarracao = (livro: string) => Boolean(faixas[livro]);
export const videoDe = (livro: string) => faixas[livro]?.v ?? null;

/** Início do capítulo no vídeo do livro (o capítulo sem marca começa onde o anterior começa). */
export function inicioDe(livro: string, cap: number): number {
  const f = faixas[livro];
  if (!f) return 0;
  for (let k = cap - 1; k >= 0; k--) if (typeof f.c[k] === "number") return f.c[k] as number;
  return 0;
}

/** Fim do capítulo: o início do próximo capítulo com marca, ou o fim do vídeo. */
export function fimDe(livro: string, cap: number): number {
  const f = faixas[livro];
  if (!f) return 0;
  const ini = inicioDe(livro, cap);
  for (let k = cap; k < f.c.length; k++) if (typeof f.c[k] === "number" && (f.c[k] as number) > ini) return f.c[k] as number;
  return f.d;
}

/** Em que capítulo o vídeo está, pelo tempo (quem arrasta a barra do YouTube muda o capítulo na tela). */
export function capituloNoTempo(livro: string, t: number): number {
  const f = faixas[livro];
  if (!f) return 1;
  let cap = 1;
  f.c.forEach((s, k) => {
    if (typeof s === "number" && t + 0.5 >= s) cap = k + 1;
  });
  return cap;
}

/* ---------- API do player do YouTube ---------- */

export type PlayerYT = {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(s: number, permitirBuscar: boolean): void;
  loadVideoById(o: { videoId: string; startSeconds?: number }): void;
  cueVideoById(o: { videoId: string; startSeconds?: number }): void;
  getCurrentTime(): number;
  getPlayerState(): number;
  getVideoData?(): { video_id?: string };
  setPlaybackRate(r: number): void;
  destroy(): void;
};
type YT = {
  Player: new (
    el: HTMLElement,
    o: {
      host?: string;
      videoId: string;
      width?: string;
      height?: string;
      playerVars?: Record<string, string | number>;
      events?: { onReady?: (e: { target: PlayerYT }) => void; onStateChange?: (e: { data: number; target: PlayerYT }) => void; onError?: (e: { data: number }) => void };
    },
  ) => PlayerYT;
  PlayerState: { ENDED: 0; PLAYING: 1; PAUSED: 2; BUFFERING: 3; CUED: 5 };
};

declare global {
  interface Window {
    YT?: YT;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let api: Promise<YT> | null = null;
/** Carrega a API do player do YouTube uma vez só. */
export function carregarYoutube(): Promise<YT> {
  api ??= new Promise((ok) => {
    if (window.YT?.Player) return ok(window.YT);
    const antes = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      antes?.();
      ok(window.YT!);
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.async = true;
    document.head.appendChild(s);
  });
  return api;
}

/** Avisa a trilha sonora (que abaixa) enquanto a narração toca. */
export function marcarNarrando(on: boolean) {
  if (on) document.documentElement.dataset.bibliaVoz = "1";
  else delete document.documentElement.dataset.bibliaVoz;
}

/** Pede ao app da Bíblia para abrir a aba Ouvir neste capítulo (usado pelo leitor). */
export const EVENTO_OUVIR = "cc-biblia-ouvir";
