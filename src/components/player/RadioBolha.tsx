"use client";

import { PauseIcon, PlayIcon } from "../icons";
import { usePlayer } from "./PlayerProvider";

/** Bolinha fixa no canto: liga e pausa a rádio de qualquer página, sem parar ao navegar. */
export function RadioBolha() {
  const { toggle, isPlaying, isCurrent, status, live, track, nowPlaying, pedindoToque } = usePlayer();
  if (track?.kind === "episode") return null;
  const tocando = isPlaying(live);
  const carregando = isCurrent(live) && status === "loading";
  const dica = pedindoToque ? "Toque para continuar ouvindo" : tocando ? (nowPlaying?.title ?? "Ao vivo") : "Ouvir a rádio ao vivo";
  return (
    <div className="radio-bolha" data-tocando={tocando || undefined} data-pedindo={pedindoToque || undefined}>
      <span className="radio-bolha-dica" aria-hidden="true">
        {dica}
      </span>
      <button type="button" onClick={() => toggle(live)} className="radio-bolha-btn" aria-pressed={tocando} aria-label={tocando ? "Pausar a Rádio Conexão Católica" : "Ouvir a Rádio Conexão Católica ao vivo"}>
        {carregando ? <span className="spinner" /> : tocando ? <PauseIcon className="size-7" /> : <PlayIcon className="size-7" />}
      </button>
    </div>
  );
}
