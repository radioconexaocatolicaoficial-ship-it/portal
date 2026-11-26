"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { noAr } from "@/lib/programacao";
import { useRelogio } from "../home/useRelogio";
import { usePlayer } from "./PlayerProvider";

const CHAVE_VOLUME = "cc:vol";

/**
 * Player da rádio: uma bolinha discreta no canto direito de todas as páginas, que continua tocando ao navegar
 * (fica no layout, que não recarrega). Ao passar o mouse (ou tocar, no celular) abre o painel com o play.
 * No celular fica acima da barra de abas. Some quando um podcast está tocando (aí aparece a faixa do podcast).
 */
export function PlayerFixo() {
  const { toggle, isPlaying, isCurrent, status, live, track, nowPlaying, volume, setVolume, pedindoToque } = usePlayer();
  const agora = useRelogio(30_000);
  const volumeLido = useRef(false);
  const raiz = useRef<HTMLDivElement>(null);
  const [aberto, setAberto] = useState(false);

  // Aberto pelo toque (celular): fecha ao tocar fora ou no Esc.
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberto(false);
    };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);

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
    <div
      ref={raiz}
      className={`nd-bolha ${tocando ? "is-playing" : ""} ${carregando ? "is-loading" : ""} ${aberto || pedindoToque ? "is-aberto" : ""}`}
      role="region"
      aria-label="Player da rádio"
    >
      <div className="nd-bolha-painel" id="nd-bolha-painel">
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
      <button
        type="button"
        className="nd-bolha-btn"
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        aria-controls="nd-bolha-painel"
        aria-label={tocando ? "Rádio tocando: abrir o player" : "Abrir o player da rádio"}
      >
        <Image src="/modelo/symbol.webp" alt="" width={34} height={34} />
      </button>
    </div>
  );
}
