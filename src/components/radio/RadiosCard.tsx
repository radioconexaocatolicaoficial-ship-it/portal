"use client";

import Link from "next/link";
import { isRelay, liveTrack, STATIONS } from "@/lib/site";
import { MascotAvatar } from "../Mascot";
import { HoostRadio } from "../player/HoostRadio";
import { PlayButton } from "../player/PlayButton";
import { usePlayer } from "../player/PlayerProvider";
import { StationSwitch } from "../player/StationSwitch";

/**
 * Cartão "Rádios Conexão": abas São Paulo | Litoral.
 * São Paulo usa o player oficial da Hoost; o Litoral usa o player do portal.
 */
export function RadiosCard({ media, compact = false }: { media: string; compact?: boolean }) {
  const { station } = usePlayer();
  const st = STATIONS[station];

  return (
    <section className={`rounded-2xl p-3 text-white shadow-lg md:rounded-lg md:p-4 md:shadow-none`} style={{ background: st.color }} aria-label="Rádios ao vivo">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 font-bold">
          <MascotAvatar who={station === "sao-paulo" ? "fone" : "sorriso"} className="size-9" />
          <span className="live-dot" /> {compact ? "Ao vivo" : "Rádios ao vivo"}
        </p>
        <StationSwitch tone="onColor" />
      </div>

      {station === "sao-paulo" ? (
        <HoostRadio media={media} />
      ) : (
        <div className="flex min-h-[66px] items-center gap-3 rounded-xl bg-[var(--papel)] p-3 text-[var(--tinta)]">
          <PlayButton track={liveTrack("litoral")} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-bold leading-tight">{st.name}</p>
            <p className="truncate text-xs text-[var(--tinta-2)]">{isRelay("litoral") ? "Com a programação da Conexão Católica" : st.region}</p>
          </div>
        </div>
      )}

      <Link href={st.href} className="mt-3 inline-block text-sm font-semibold text-[var(--ouro)] hover:underline">
        Conhecer a Rádio {st.short}
      </Link>
    </section>
  );
}
