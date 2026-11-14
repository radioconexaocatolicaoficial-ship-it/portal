"use client";

import { STATION_LIST, type StationSlug } from "@/lib/site";
import { usePlayer } from "./PlayerProvider";

/** Seletor São Paulo | Litoral. Se a rádio estiver tocando, a troca é imediata. */
export function StationSwitch({ tone = "dark", className = "" }: { tone?: "dark" | "light" | "onColor"; className?: string }) {
  const { station, switchStation } = usePlayer();
  return (
    <div role="radiogroup" aria-label="Escolher a rádio" className={`station-switch station-switch-${tone} ${className}`}>
      {STATION_LIST.map((s) => (
        <button
          key={s.slug}
          type="button"
          role="radio"
          aria-checked={station === s.slug}
          onClick={() => switchStation(s.slug as StationSlug)}
        >
          Conexão {s.short}
        </button>
      ))}
    </div>
  );
}
