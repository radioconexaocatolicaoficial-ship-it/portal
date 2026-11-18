import type { VideoPregador } from "@/lib/youtube";
import { PREGADORES_CANAIS } from "@/lib/youtube";
import { SectionTitle } from "./news/Cards";

function PlayIcon() {
  return (
    <span className="absolute inset-0 grid place-items-center">
      <span className="grid h-10 w-14 place-items-center rounded-xl bg-[#ff0033] text-white shadow-lg transition-transform group-hover:scale-110">
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
          <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.04-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
        </svg>
      </span>
    </span>
  );
}

function CardVideoPregador({ v }: { v: VideoPregador }) {
  return (
    <a
      href={`https://www.youtube.com/watch?v=${v.id}`}
      target="_blank"
      rel="noopener"
      className="video-card group block"
      aria-label={`${v.title} — ${v.pregador}`}
    >
      <span className="relative block overflow-hidden rounded-xl bg-[var(--noite)]">
        <img
          src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`}
          alt={`Miniatura: ${v.title}`}
          loading="lazy"
          className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <PlayIcon />
      </span>
      <p className="preg-canal mt-2">
        <svg viewBox="0 0 24 24" className="size-3.5 shrink-0" fill="currentColor" aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8ZM9.7 15.5V8.5l6.3 3.5-6.3 3.5Z" />
        </svg>
        {v.pregador}
      </p>
      <h3 className="headline mt-1 line-clamp-2 text-[1rem] font-bold leading-snug text-[var(--tinta)] group-hover:text-[var(--acento)]">
        {v.title}
      </h3>
    </a>
  );
}

/** Seção de destaques em vídeo dos grandes pregadores católicos. */
export function PregadoresSection({ videos }: { videos: VideoPregador[] }) {
  if (!videos.length) return null;
  return (
    <section className="mt-14" aria-label="Pregadores Católicos">
      <SectionTitle
        title="Pregadores Católicos"
        href="https://www.youtube.com"
        action="Ver no YouTube"
        color="#ff0033"
      />
      {/* chips dos pregadores */}
      <div className="preg-chips mt-3">
        {PREGADORES_CANAIS.map((p) => (
          <a
            key={p.id}
            href={`https://www.youtube.com/@${p.handle}`}
            target="_blank"
            rel="noopener"
            className="preg-chip"
          >
            {p.nome}
          </a>
        ))}
      </div>
      <ul className="snap-row mt-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {videos.map((v) => (
          <li key={v.id}>
            <CardVideoPregador v={v} />
          </li>
        ))}
      </ul>
    </section>
  );
}
