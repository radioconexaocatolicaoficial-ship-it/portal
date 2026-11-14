import Link from "next/link";
import { type Article, articleHref, fotoAlt } from "@/lib/news";
import { TimeAgo } from "../TimeAgo";

/**
 * Banner pequeno da capa com a notícia mais recente de uma diocese.
 * A foto é enquadrada pela parte de cima (onde ficam os rostos, inclusive em fotos em pé)
 * e o texto ocupa só a faixa de baixo, para não cobrir as pessoas.
 */
export function DioceseHighlight({ article, diocese, href, color }: { article: Article | undefined; diocese: string; href: string; color: string }) {
  const tag = (
    <span className="absolute left-3 top-3 z-10 rounded-full px-2.5 py-1 text-xs font-bold text-white shadow-md" style={{ background: color }}>
      {diocese}
    </span>
  );

  if (!article) {
    return (
      <Link href={href} className="diocese-card grid place-items-center p-5 text-center text-white" style={{ background: color }}>
        {tag}
        <span className="headline text-xl font-extrabold">Ver as notícias da diocese</span>
      </Link>
    );
  }

  return (
    <Link href={articleHref(article)} className="diocese-card card-link group relative block bg-[var(--noite)] text-white">
      {article.image ? (
        <img
          src={article.image}
          alt={fotoAlt(article)}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-[50%_18%] transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="img-fallback absolute inset-0" aria-hidden="true" />
      )}
      {tag}
      <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[var(--noite)] via-[var(--noite)]/70 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4">
        <h3 className="headline line-clamp-2 text-[1.12rem] font-extrabold leading-[1.1] text-balance">{article.title}</h3>
        <p className="mt-1 text-xs text-white/80">
          <TimeAgo iso={article.date} />
        </p>
      </div>
    </Link>
  );
}
