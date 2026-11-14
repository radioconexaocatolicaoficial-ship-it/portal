"use client";

import { STATIONS } from "@/lib/site";
import { PauseIcon, PlayIcon } from "../icons";
import { type Track, usePlayer } from "./PlayerProvider";

type Props = {
  /** Sem `track`, toca a rádio escolhida no seletor (São Paulo ou Litoral). */
  track?: Track;
  label?: string;
  size?: "sm" | "md" | "lg";
  variant?: "solid" | "pill";
  className?: string;
};

export function PlayButton({ track, label, size = "md", variant = "solid", className = "" }: Props) {
  const { toggle, isCurrent, isPlaying, status, live } = usePlayer();
  const t = track ?? live;
  const active = isPlaying(t);
  const loading = isCurrent(t) && status === "loading";
  const name = t.kind === "live" ? `a ${STATIONS[t.station].name}` : t.title;
  const dim = size === "lg" ? "size-16" : size === "sm" ? "size-9" : "size-12";
  const icon = size === "lg" ? "size-7" : size === "sm" ? "size-4" : "size-5";
  const glyph = loading ? <span className="spinner" /> : active ? <PauseIcon className={variant === "pill" ? "size-4" : icon} /> : <PlayIcon className={variant === "pill" ? "size-4" : icon} />;

  return (
    <button
      type="button"
      onClick={() => toggle(t)}
      className={variant === "pill" ? `pill-btn ${className}` : `play-btn ${dim} ${className}`}
      aria-label={active ? `Pausar ${name}` : `Ouvir ${name}`}
      aria-pressed={active}
    >
      {glyph}
      {variant === "pill" && <span>{active ? "Pausar" : label ?? "Ouvir"}</span>}
    </button>
  );
}
