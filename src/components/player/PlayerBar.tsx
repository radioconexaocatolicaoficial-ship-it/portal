"use client";

import Link from "next/link";
import { currentProgram, isRelay, STATIONS } from "@/lib/site";
import { useClock } from "@/lib/useClock";
import { Bars, PauseIcon, PlayIcon, VolumeIcon } from "../icons";
import { usePlayer } from "./PlayerProvider";
import { StationSwitch } from "./StationSwitch";

const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${r.toString().padStart(2, "0")}`;
};

export function PlayerBar() {
  const { track, status, nowPlaying, progress, volume, toggle, seek, setVolume, live } = usePlayer();
  const clock = useClock();
  const program = clock ? currentProgram(clock) : null;

  const active = status === "playing" || status === "loading";
  const current = track ?? live;
  const isLive = current.kind === "live";
  const st = isLive ? STATIONS[current.station] : null;
  const programName = program?.program.nome ?? "Conexão Musical";
  const title = isLive ? nowPlaying?.title ?? programName : current.title;
  const subtitle = isLive
    ? `${nowPlaying?.artist ?? "Conexão Católica"}, em ${programName}${isRelay(current.station) ? " (sinal de São Paulo)" : ""}`
    : current.show;
  const art = isLive ? (current.station === "litoral" ? "/brand/litoral.png" : "/icon-192.png") : current.artwork;

  return (
    // No celular vira mini player flutuante acima das abas. Para a rádio, só aparece enquanto
    // toca (o play fica nas abas); para podcast fica visível pausado, para retomar o episódio.
    <div className={`player-bar ${!track || (track.kind === "live" && !active) ? "max-md:hidden" : ""}`} role="region" aria-label="Player de áudio">
      {!isLive && progress.duration > 0 && (
        <div className="mini-progress md:hidden" style={{ width: `${(progress.current / progress.duration) * 100}%` }} />
      )}
      <div className="flex max-w-site items-center gap-3 py-2 sm:gap-4 md:py-2.5">
        <button
          type="button"
          onClick={() => toggle(current)}
          className="play-btn size-11 shrink-0 md:size-12"
          aria-label={active ? "Pausar" : isLive ? `Ouvir a ${st!.name}` : "Continuar episódio"}
        >
          {status === "loading" ? <span className="spinner" /> : active ? <PauseIcon className="size-6" /> : <PlayIcon className="size-6" />}
        </button>

        <img src={art} alt="" className="size-11 shrink-0 rounded-md bg-white object-cover" />

        <Link href={isLive ? st!.href : current.href} className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[0.72rem] font-semibold text-[var(--ouro)]">
            {isLive ? (
              <>
                <span className="live-dot" /> {st!.name.replace("Rádio ", "")}
                {nowPlaying && nowPlaying.listeners > 0 && <span className="hidden font-normal text-white/60 sm:inline">{nowPlaying.listeners} ouvindo</span>}
              </>
            ) : (
              "Podcast"
            )}
          </div>
          <p className="truncate text-[0.95rem] font-semibold leading-tight text-white">{title}</p>
          <p className="truncate text-xs text-white/65">{subtitle}</p>
        </Link>

        {!isLive && progress.duration > 0 && (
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

        {isLive && <Bars active={status === "playing"} className="hidden lg:inline-flex" />}

        {status === "error" && (
          <p className="hidden text-xs text-red-200 xl:block" role="status">
            Não foi possível conectar. Toque no play para tentar de novo.
          </p>
        )}

        <StationSwitch className="hidden shrink-0 md:inline-flex" />

        <label className="hidden items-center gap-2 text-white/80 xl:flex">
          <VolumeIcon muted={volume === 0} />
          <span className="sr-only">Volume</span>
          <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="range w-24" />
        </label>
      </div>
    </div>
  );
}
