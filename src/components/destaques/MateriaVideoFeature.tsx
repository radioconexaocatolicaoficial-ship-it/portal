import Link from "next/link";
import { type Article, articleHref } from "@/lib/news";
import { formatDate } from "@/lib/text";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { VideoFundo } from "./VideoFundo";

/** Banner de destaque com uma matéria em vídeo da rádio: o vídeo ocupa o fundo e a chamada fica por cima. */
export function MateriaVideoFeature({ article }: { article: Article }) {
  if (!article.youtube) return null;
  return (
    <section aria-label={`Destaque: ${article.title}`} className="enf-banner cnbb-banner relative overflow-hidden bg-[var(--noite)] text-white max-sm:-mx-4 sm:rounded-lg">
      <VideoFundo id={article.youtube} capa={article.image} />
      <div className="cnbb-sombra absolute inset-0" aria-hidden="true" />
      <div className="cnbb-conteudo relative flex h-full flex-col justify-end lg:max-w-[72%]">
        <p className="w-fit rounded-full bg-[var(--ouro)] px-3 py-1 text-xs font-bold text-[var(--noite)]">Cobertura da Rádio Conexão Católica</p>
        <h2 className="headline mt-3 text-[1.9rem] font-extrabold leading-[1.02] text-balance sm:text-[2.3rem]">{article.title}</h2>
        <OuvirSecao className="text-white" />
        <p className="mt-2 line-clamp-2 max-w-[60ch] text-white/90">{article.summary}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link href={articleHref(article)} className="pill-btn pill-gold">
            Ler a matéria
          </Link>
          <a href={`https://youtu.be/${article.youtube}`} target="_blank" rel="noopener" className="rounded-full border border-white/60 px-5 py-2.5 text-sm font-bold hover:bg-white/10">
            Assistir com som no YouTube
          </a>
          <span className="text-sm text-white/85">{formatDate(article.date, { day: "numeric", month: "long" })}</span>
        </div>
      </div>
    </section>
  );
}
