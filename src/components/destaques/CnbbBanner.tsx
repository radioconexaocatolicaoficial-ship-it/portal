import Link from "next/link";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { type Article, articleHref, fotoAlt } from "@/lib/news";
import { TimeAgo } from "../TimeAgo";

/** Alguns sites mandam só "Leia mais..." como resumo: nesse caso o banner não mostra resumo. */
const resumoUtil = (s?: string) => Boolean(s && s.trim().length > 30 && !/^(leia|saiba|veja) mais/i.test(s.trim()));

/** Banner grande de destaque com uma notícia (CNBB ou dioceses), no mesmo tamanho do banner do ENF. */
export function CnbbBanner({ article, selo = "CNBB" }: { article: Article; selo?: string }) {
  return (
    <section aria-label={`Destaque, ${selo}: ${article.title}`} className="enf-banner cnbb-banner relative overflow-hidden bg-[var(--noite)] text-white max-sm:-mx-4 sm:rounded-lg">
      {article.image && (
        <img src={article.image} alt={fotoAlt(article)} referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover object-[50%_25%]" />
      )}
      <div className="cnbb-sombra absolute inset-0" aria-hidden="true" />
      <div className="cnbb-conteudo relative flex h-full flex-col justify-end lg:max-w-[72%]">
        <p className="w-fit rounded-full bg-[var(--ouro)] px-3 py-1 text-xs font-bold text-[var(--noite)]">Destaque · {selo}</p>
        <h2 className="headline mt-3 line-clamp-3 text-[1.6rem] font-extrabold leading-[1.08] text-balance sm:text-[2.1rem]">{article.title}</h2>
        <OuvirSecao className="text-white" />
        {resumoUtil(article.summary) && <p className="mt-2 line-clamp-2 max-w-[60ch] text-white/90">{article.summary}</p>}
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href={articleHref(article)} className="pill-btn pill-gold">
            Ler a notícia
          </Link>
          <span className="text-sm text-white/85">
            {selo}, <TimeAgo iso={article.date} />
          </span>
        </div>
      </div>
    </section>
  );
}
