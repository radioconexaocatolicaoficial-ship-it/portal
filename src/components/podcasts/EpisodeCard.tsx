import Link from "next/link";
import type { Episode } from "@/lib/podcasts";
import { formatDate } from "@/lib/text";
import { PlayButton } from "../player/PlayButton";

const toTrack = (e: Episode) => ({
  kind: "episode" as const,
  id: e.id,
  src: e.audio,
  title: e.title,
  show: e.show,
  artwork: e.artwork,
  href: `/podcasts/${e.showSlug}`,
});

/** Card da prateleira de podcasts (fundo escuro). */
export function EpisodeTile({ episode }: { episode: Episode }) {
  return (
    <article className="w-[220px] shrink-0 sm:w-auto">
      <div className="relative">
        <img src={episode.artwork} alt={`Capa do podcast ${episode.show}`} loading="lazy" className="aspect-square w-full rounded-lg object-cover" />
        <PlayButton track={toTrack(episode)} className="absolute bottom-3 right-3 shadow-lg" />
      </div>
      <Link href={`/podcasts/${episode.showSlug}`} className="mt-3 block text-sm font-semibold text-[var(--ouro)] hover:underline">
        {episode.show}
      </Link>
      <h3 className="mt-1 line-clamp-2 font-semibold leading-snug text-white">{episode.title}</h3>
      <p className="mt-1 text-xs text-white/60">
        {formatDate(episode.date)}
        {episode.duration && `, ${episode.duration}`}
      </p>
    </article>
  );
}

/** Linha de episódio na página do programa. */
export function EpisodeRow({ episode }: { episode: Episode }) {
  return (
    <li className="flex gap-4 border-b border-[var(--linha)] py-5">
      <PlayButton track={toTrack(episode)} className="mt-1 shrink-0" />
      <div className="min-w-0">
        <p className="text-xs text-[var(--tinta-3)]">
          {formatDate(episode.date, { day: "numeric", month: "long", year: "numeric" })}
          {episode.duration && `, ${episode.duration}`}
        </p>
        <h3 className="headline mt-1 text-lg font-bold leading-tight text-[var(--tinta)]">{episode.title}</h3>
        {episode.summary && <p className="mt-1 line-clamp-2 max-w-[70ch] text-sm text-[var(--tinta-2)]">{episode.summary}</p>}
      </div>
    </li>
  );
}
