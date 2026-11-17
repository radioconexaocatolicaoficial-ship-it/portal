"use client";

import Link from "next/link";
import { PauseIcon, PlayIcon, VolumeIcon } from "../icons";
import { usePlayer } from "./PlayerProvider";

const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${r.toString().padStart(2, "0")}`;
};

/** Faixa inferior só para podcasts (pausar, avançar e volume); a rádio toca pelos botões de play do portal. */
export function PlayerBar() {
  const { track, status, progress, volume, toggle, seek, setVolume } = usePlayer();
  if (!track || track.kind === "live") return null;
  const active = status === "playing" || status === "loading";

  return (
    <div className="player-bar" role="region" aria-label="Player do podcast">
      {progress.duration > 0 && <div className="mini-progress md:hidden" style={{ width: `${(progress.current / progress.duration) * 100}%` }} />}
      <div className="flex max-w-site items-center gap-3 py-2 sm:gap-4 md:py-2.5">
        <button type="button" onClick={() => toggle(track)} className="play-btn size-11 shrink-0 md:size-12" aria-label={active ? "Pausar" : "Continuar episódio"}>
          {status === "loading" ? <span className="spinner" /> : active ? <PauseIcon className="size-6" /> : <PlayIcon className="size-6" />}
        </button>

        <img src={track.artwork} alt="" className="size-11 shrink-0 rounded-md bg-white object-cover" />

        <Link href={track.href} className="min-w-0 flex-1">
          <div className="text-[0.72rem] font-semibold text-[var(--ouro)]">Podcast</div>
          <p className="truncate text-[0.95rem] font-semibold leading-tight text-white">{track.title}</p>
          <p className="truncate text-xs text-white/65">{track.show}</p>
        </Link>

        {progress.duration > 0 && (
          <div className="hidden w-[30%] items-center gap-2 text-xs tabular-nums text-white/70 md:flex">
            <span>{fmt(progress.current)}</span>
            <input
              type="range"
              min={0}
              max={progress.duration}
              step={1}
              value={progress.current}
              onChange={(e) => seek(Number(e.target.value))}
              className="range flex-1"
              aria-label="Posição do episódio"
            />
            <span>{fmt(progress.duration)}</span>
          </div>
        )}

        {status === "error" && (
          <p className="hidden text-xs text-red-200 xl:block" role="status">
            Não foi possível carregar o episódio. Toque no play para tentar de novo.
          </p>
        )}

        <label className="hidden items-center gap-2 text-white/80 xl:flex">
          <VolumeIcon muted={volume === 0} />
          <span className="sr-only">Volume</span>
          <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="range w-24" />
        </label>
      </div>
    </div>
  );
}
