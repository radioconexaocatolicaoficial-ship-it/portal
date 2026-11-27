"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { STATIONS } from "@/lib/site";
import { PauseIcon, PlayIcon } from "./icons";
import { usePlayer } from "./player/PlayerProvider";

const I = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  news: "M4 5h13v14H5a1 1 0 0 1-1-1zM17 8h3v10a1 1 0 0 1-1 1h-2M7 9h7M7 12h7M7 15h4",
  event: "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4M8 14h3",
  radio: "M4 9h16v11H4zM8 9l9-5M8 15a1.5 1.5 0 1 0 0-.01M14 13h3M14 16h3",
  bible: "M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11M11.5 7v6M9 9.5h5",
};

function Tab({ href, label, d, active }: { href: string; label: string; d: string; active: boolean }) {
  return (
    <Link href={href} className="app-tab" aria-current={active ? "page" : undefined}>
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
      </svg>
      <span>{label}</span>
    </Link>
  );
}

/** Barra de abas do celular, com o play da rádio escolhida no centro. */
export function BottomNav() {
  const path = usePathname();
  const { toggle, isPlaying, isCurrent, status, live, station } = usePlayer();
  const on = isPlaying(live);

  return (
    <nav className="app-tabbar md:hidden" aria-label="Navegação do app">
      <Tab href="/" label="Início" d={I.home} active={path === "/"} />
      <Tab href="/noticias" label="Notícias" d={I.news} active={path.startsWith("/noticia")} />
      <button
        type="button"
        onClick={() => toggle(live)}
        className="app-tab-live"
        aria-label={on ? `Pausar a ${STATIONS[station].name}` : `Ouvir a ${STATIONS[station].name}`}
        aria-pressed={on}
      >
        <span className="app-tab-live-btn">
          {status === "loading" && isCurrent(live) ? <span className="spinner" /> : on ? <PauseIcon className="size-6" /> : <PlayIcon className="size-6" />}
        </span>
        <span>{STATIONS[station].short}</span>
      </button>
      <Tab href="/biblia/app" label="Bíblia" d={I.bible} active={path.startsWith("/biblia")} />
      <Tab href="/radio" label="Rádios" d={I.radio} active={path.startsWith("/radio")} />
    </nav>
  );
}
