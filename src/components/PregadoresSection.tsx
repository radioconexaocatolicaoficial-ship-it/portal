"use client";

import { useRef, useEffect, useState } from "react";
import { VIDEOS_CURADOS, type VideoCard } from "@/lib/pregadores-curados";
import { OuvirSecao } from "./a11y/Acessibilidade";

function VideoModal({ video, onFechar }: { video: VideoCard; onFechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    d.showModal();
    const handler = () => onFechar();
    d.addEventListener("close", handler);
    return () => d.removeEventListener("close", handler);
  }, [onFechar]);
  return (
    <dialog
      ref={ref}
      className="iglmid-dialog"
      onClick={(e) => { if (e.target === e.currentTarget) onFechar(); }}
    >
      <div className="iglmid-corpo">
        <div className="iglmid-cabecalho">
          <span className="iglmid-pregador">{video.pregador}</span>
          <button type="button" onClick={onFechar} className="iglmid-fechar" aria-label="Fechar">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="iglmid-player">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.title}
            allow="autoplay; encrypted-media; fullscreen"
            allowFullScreen
          />
        </div>
        <p className="iglmid-titulo">{video.title}</p>
      </div>
    </dialog>
  );
}

function CardVideo({ v, onClick }: { v: VideoCard; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="video-card group block w-full cursor-pointer text-left"
    >
      <span className="relative block overflow-hidden rounded-xl bg-[var(--noite)]">
        <img
          src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`}
          alt={`Miniatura: ${v.title}`}
          loading="lazy"
          className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid h-10 w-14 place-items-center rounded-xl bg-[#ff0033] text-white shadow-lg transition-transform group-hover:scale-110">
            <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
              <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.04-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
            </svg>
          </span>
        </span>
      </span>
      <h3 className="headline mt-2 line-clamp-2 text-[1rem] font-bold leading-snug text-[var(--tinta)] group-hover:text-[var(--acento)]">
        {v.title}
      </h3>
    </button>
  );
}

export function PregadoresSection({ videos = VIDEOS_CURADOS }: { videos?: VideoCard[] }) {
  const [aberto, setAberto] = useState<VideoCard | null>(null);
  return (
    <>
      {aberto && (
        <VideoModal video={aberto} onFechar={() => setAberto(null)} />
      )}
      <section className="mt-14" aria-label="Igreja na Mídia">
        <div className="section-title" style={{ "--ed": "#ff0033" } as React.CSSProperties}>
          <h2 className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">Igreja na Mídia</h2>
          <OuvirSecao />
        </div>
        <ul className="snap-row mt-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {videos.map((v) => (
            <li key={v.id}>
              <CardVideo v={v} onClick={() => setAberto(v)} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
