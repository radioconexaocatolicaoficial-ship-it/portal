import Link from "next/link";
import { type Article, articleHref } from "@/lib/news";
import { formatDate } from "@/lib/text";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { VideoDestaque } from "./VideoDestaque";

/**
 * Banner de destaque da capa com uma matéria em vídeo da própria rádio:
 * o vídeo à esquerda (toca ali mesmo) e a chamada à direita, com a matéria e o link do YouTube.
 */
export function MateriaVideoFeature({ article }: { article: Article }) {
  if (!article.youtube) return null;
  return (
    <section aria-label={`Destaque: ${article.title}`} className="enf-banner mvf relative overflow-hidden bg-[var(--manto)] text-white max-sm:-mx-4 sm:rounded-lg">
      <div className="relative grid h-full grid-cols-[minmax(0,1fr)] content-center gap-5 p-5 md:grid-cols-[1.35fr_1fr] md:gap-7 md:px-16 md:py-7">
        <VideoDestaque id={article.youtube} titulo={article.title} capa={article.image} className="rounded-md shadow-lg" />
        <div className="flex flex-col justify-center">
          <p className="w-fit rounded-full bg-[var(--ouro)] px-3 py-1 text-xs font-bold text-[var(--noite)]">Cobertura da Rádio Conexão Católica</p>
          <h2 className="headline mt-3 text-[1.75rem] font-extrabold leading-[1.02] text-balance sm:text-[2.1rem]">{article.title}</h2>
          <OuvirSecao />
          <p className="mt-2 line-clamp-4 text-white/90">{article.summary}</p>
          <p className="mt-2 text-xs text-white/70">{formatDate(article.date, { day: "numeric", month: "long", year: "numeric" })}</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Link href={articleHref(article)} className="pill-btn pill-gold justify-center px-3 py-3 text-center">
              Ler a matéria
            </Link>
            <a
              href={`https://youtu.be/${article.youtube}`}
              target="_blank"
              rel="noopener"
              className="flex items-center justify-center rounded-full border border-white/45 px-3 py-3 text-center text-sm font-bold hover:bg-white/10"
            >
              Ver no YouTube
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
