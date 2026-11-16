"use client";

import { useState } from "react";

/**
 * Vídeo do YouTube que só carrega quando a pessoa aperta o play (a capa aparece antes).
 * Ao tocar: a rádio pausa e o carrossel de destaques para de girar.
 */
export function VideoDestaque({ id, titulo, capa, className = "" }: { id: string; titulo: string; capa?: string | null; className?: string }) {
  const [tocando, setTocando] = useState(false);
  const tocar = () => {
    document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((m) => m.pause());
    window.dispatchEvent(new Event("destaque:travar"));
    setTocando(true);
  };
  return (
    <div className={`video-destaque relative aspect-video w-full overflow-hidden bg-black ${className}`}>
      {tocando ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
          title={titulo}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button type="button" onClick={tocar} className="group absolute inset-0 h-full w-full" aria-label={`Assistir ao vídeo: ${titulo}`}>
          <img src={capa ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="h-full w-full object-cover" />
          <span className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/10" aria-hidden="true" />
          <span className="video-destaque-play" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor" className="size-8">
              <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.04-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
