import { SITE } from "@/lib/site";
import { formatDate } from "@/lib/text";
import type { YouTubeVideo } from "@/lib/youtube";
import { SectionTitle } from "./news/Cards";

/** Vídeos do YouTube da rádio: 4 cards na largura do site (abrem no YouTube). */
export function YouTubeSection({ videos }: { videos: YouTubeVideo[] }) {
  if (!videos.length) return null;
  return (
    <section className="mt-14" aria-label="Vídeos da rádio no YouTube">
      <SectionTitle title="Vídeos da rádio" href={SITE.social.youtube} action="Ver o canal no YouTube" color="#ff0033" />
      <ul className="snap-row mt-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {videos.map((v) => (
          <li key={v.id}>
            <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener" className="video-card group">
              <span className="relative block overflow-hidden rounded-xl bg-[var(--noite)]">
                <img
                  src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`}
                  alt={`Capa do vídeo: ${v.title}`}
                  loading="lazy"
                  className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                <span className="absolute inset-0 grid place-items-center">
                  <span className="grid h-11 w-16 place-items-center rounded-xl bg-[#ff0033] text-white shadow-lg transition-transform group-hover:scale-110">
                    <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
                      <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.04-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
                    </svg>
                  </span>
                </span>
              </span>
              <h3 className="headline mt-2.5 line-clamp-2 text-[1.05rem] font-bold leading-tight text-[var(--tinta)] group-hover:text-[var(--acento)]">{v.title}</h3>
              {v.date && <p className="mt-1 text-xs text-[var(--tinta-3)]">{formatDate(v.date, { day: "numeric", month: "long", year: "numeric" })}</p>}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
