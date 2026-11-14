"use client";

import { Bars } from "./icons";
import { usePlayer } from "./player/PlayerProvider";

/** Tocando agora + últimas músicas, direto da AzuraCast da rádio. */
export function RadioNow({ logo }: { logo?: string }) {
  const { nowPlaying, status, isCurrent, live } = usePlayer();
  const playing = isCurrent(live) && status === "playing";

  return (
    <div className="rounded-xl bg-white/8 p-5 ring-1 ring-white/15 backdrop-blur">
      <div className="flex items-center gap-4">
        <img src={logo ?? (nowPlaying?.cover && !nowPlaying.cover.includes("/stations/") ? nowPlaying.cover : "/icon-512.png")} alt={logo || !(nowPlaying?.cover && !nowPlaying.cover.includes("/stations/")) ? "Logo da Rádio Conexão Católica" : `Capa da música que está tocando: ${nowPlaying?.title ?? ""}`} className="size-20 rounded-lg bg-white object-cover" />
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold text-[var(--ouro)]">
            <Bars active={playing} /> Tocando agora
          </p>
          <p className="headline mt-1 truncate text-2xl font-bold text-white">{nowPlaying?.title ?? "Conectando à rádio"}</p>
          <p className="truncate text-white/75">{nowPlaying?.artist ?? "Rádio Conexão Católica"}</p>
        </div>
      </div>
      {nowPlaying && nowPlaying.history.length > 0 && (
        <div className="mt-5 border-t border-white/15 pt-4">
          <p className="text-sm font-semibold text-white">Tocou há pouco</p>
          <ul className="mt-2 space-y-1.5 text-sm text-white/75">
            {nowPlaying.history.slice(1, 5).map((h) => (
              <li key={`${h.title}-${h.at}`} className="truncate">
                <span className="tabular-nums text-white/50">
                  {new Date(h.at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" })}
                </span>{" "}
                {h.title}, {h.artist}
              </li>
            ))}
          </ul>
        </div>
      )}
      {nowPlaying && nowPlaying.listeners > 0 && (
        <p className="mt-4 text-sm text-white/65">{nowPlaying.listeners} pessoas ouvindo com você agora</p>
      )}
    </div>
  );
}
