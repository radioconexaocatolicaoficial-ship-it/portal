"use client";

import Link from "next/link";
import { currentProgram } from "@/lib/site";
import { useClock } from "@/lib/useClock";
import { Bars } from "./icons";
import { PlayButton } from "./player/PlayButton";
import { usePlayer } from "./player/PlayerProvider";
import { STATIONS } from "@/lib/site";

/** Faixa "no ar agora": programa atual, música tocando e acesso direto ao play. */
export function LiveStrip({ liturgy }: { liturgy: { title: string; colorLabel: string } | null }) {
  const { nowPlaying, status, isCurrent, live, station } = usePlayer();
  const clock = useClock();
  const p = clock ? currentProgram(clock) : null;

  const playing = isCurrent(live) && status === "playing";

  return (
    <section aria-label="No ar agora" className="max-md:hidden border-b border-[var(--linha)] bg-[var(--nevoa)]">
      <div className="grid max-w-site gap-3 py-3 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-6">
        <div className="flex items-center gap-3">
          <PlayButton size="sm" />
          <div className="leading-tight">
            <p className="flex items-center gap-2 text-xs font-bold text-[var(--vivo)]">
              <span className="live-dot" /> No ar na Conexão {STATIONS[station].short}
            </p>
            <p className="text-sm font-bold text-[var(--tinta)]">{p ? p.program.nome : "Conexão Musical"}</p>
          </div>
        </div>

        <div className="flex min-w-0 items-center gap-3 text-sm text-[var(--tinta-2)]">
          <Bars active={playing} />
          <p className="truncate">
            {nowPlaying ? (
              <>
                Tocando <strong className="text-[var(--tinta)]">{nowPlaying.title}</strong>, {nowPlaying.artist}
              </>
            ) : (
              "Música católica, oração e evangelização 24 horas"
            )}
            {p?.next && <span className="hidden lg:inline">. A seguir, às {p.next.hora}: {p.next.nome}</span>}
          </p>
        </div>

        {liturgy && (
          <Link href="/liturgia" className="flex items-center gap-2 text-sm text-[var(--tinta-2)] hover:text-[var(--tinta)]">
            <span className="size-3 shrink-0 rounded-full ring-2 ring-white" style={{ background: "var(--lit)" }} />
            <span className="truncate">
              <span className="font-semibold text-[var(--tinta)]">{liturgy.title}</span>, cor {liturgy.colorLabel}
            </span>
          </Link>
        )}
      </div>
    </section>
  );
}
