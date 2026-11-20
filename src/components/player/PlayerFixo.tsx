"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { noAr } from "@/lib/programacao";
import { useRelogio } from "../home/useRelogio";
import { usePlayer } from "./PlayerProvider";

const CHAVE_VOLUME = "cc:vol";

/**
 * Player fixo do modelo: no rodapé de todas as páginas, continua tocando ao navegar
 * (fica no layout, que não recarrega). No celular fica acima da barra de abas.
 * Some quando um podcast está tocando (aí aparece a faixa do podcast).
 */
export function PlayerFixo() {
  const { toggle, isPlaying, isCurrent, status, live, track, nowPlaying, volume, setVolume, pedindoToque } = usePlayer();
  const agora = useRelogio(30_000);
  const volumeLido = useRef(false);

  // Volume salvo neste aparelho
  useEffect(() => {
    if (volumeLido.current) return;
    volumeLido.current = true;
    try {
      const v = Number(localStorage.getItem(CHAVE_VOLUME));
      if (v > 0 && v <= 1) setVolume(v);
    } catch {
      /* sem armazenamento */
    }
  }, [setVolume]);

  if (track?.kind === "episode") return null;

  const tocando = isPlaying(live);
  const carregando = isCurrent(live) && status === "loading";
  const erro = isCurrent(live) && status === "error";
  const programa = agora ? noAr(agora).nome : "Conexão Musical";
  const estado = pedindoToque
    ? "Toque para continuar"
    : carregando
      ? "Conectando…"
      : erro
        ? "Sem sinal: toque para tentar"
        : tocando
          ? "Ao vivo agora"
          : "Ao vivo";

  return (
    <div className={`nd-player ${tocando ? "is-playing" : ""} ${carregando ? "is-loading" : ""}`} role="region" aria-label="Player da rádio">
      <Image className="nd-pl-art" src="/modelo/symbol.webp" alt="" width={44} height={44} />
      <div className="nd-pl-info">
        <span className="nd-pl-state">
          <b aria-hidden="true" />
          {estado}
        </span>
        <strong>{programa}</strong>
        {tocando && nowPlaying?.title && <small aria-live="polite">{nowPlaying.title}</small>}
      </div>
      <input
        className="nd-pl-vol"
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        aria-label="Volume"
        onChange={(e) => {
          const v = Number(e.target.value);
          setVolume(v);
          try {
            localStorage.setItem(CHAVE_VOLUME, String(v));
          } catch {
            /* sem armazenamento */
          }
        }}
      />
      <button type="button" className="nd-pl-btn" onClick={() => toggle(live)} aria-pressed={tocando} aria-label={tocando ? "Pausar a rádio" : "Ouvir a rádio ao vivo"}>
        {tocando ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true" className="nd-pl-play">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
        <span className="nd-pl-spin" aria-hidden="true" />
      </button>
    </div>
  );
}
