"use client";

import { useEffect, useState } from "react";
import { PauseIcon, PlayIcon } from "../icons";
import { usePlayer } from "./PlayerProvider";

const CHAVE = "radio-flutuante-fechado";

/** Player flutuante da rádio: fica no canto em todas as páginas, toca e pausa sem parar ao navegar. */
export function RadioBolha() {
  const { toggle, stop, isPlaying, isCurrent, status, live, track, nowPlaying, pedindoToque } = usePlayer();
  const [fechado, setFechado] = useState(true);
  const tocando = isPlaying(live);
  const carregando = isCurrent(live) && status === "loading";

  useEffect(() => {
    try {
      setFechado(sessionStorage.getItem(CHAVE) === "1");
    } catch {
      setFechado(false);
    }
  }, []);

  // Ao dar play em qualquer botão da rádio, o player volta a aparecer.
  useEffect(() => {
    if (!tocando && !pedindoToque) return;
    setFechado(false);
    try {
      sessionStorage.removeItem(CHAVE);
    } catch {}
  }, [tocando, pedindoToque]);

  if (fechado || track?.kind === "episode") return null;

  const fechar = () => {
    if (tocando) stop();
    setFechado(true);
    try {
      sessionStorage.setItem(CHAVE, "1");
    } catch {}
  };

  const linha = pedindoToque ? "Toque para continuar ouvindo" : tocando || status === "paused" ? (nowPlaying?.title ?? "Rádio Conexão Católica") : "Rádio Conexão Católica";

  return (
    <div className="radio-flutuante" role="region" aria-label="Player da rádio" data-tocando={tocando || undefined} data-pedindo={pedindoToque || undefined}>
      <button type="button" onClick={() => toggle(live)} className="radio-flutuante-play" aria-pressed={tocando} aria-label={tocando ? "Pausar a rádio" : "Ouvir a rádio ao vivo"}>
        {carregando ? <span className="spinner" /> : tocando ? <PauseIcon className="size-5" /> : <PlayIcon className="size-5" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className="radio-flutuante-rotulo">
          <span className={`radio-flutuante-ondas ${tocando ? "tocando" : ""}`} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          {tocando ? "Ao vivo" : "Rádio pausada"}
        </p>
        <p className="radio-flutuante-titulo" aria-live="polite">
          {linha}
        </p>
      </div>
      <button type="button" onClick={fechar} className="radio-flutuante-fechar" aria-label="Fechar o player da rádio">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  );
}
