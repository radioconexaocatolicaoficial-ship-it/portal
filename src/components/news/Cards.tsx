import Link from "next/link";
import { type Article, articleHref, editoriaOf, fotoAlt } from "@/lib/news";
import { TimeAgo } from "../TimeAgo";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { ImagemCard } from "@/components/ImagemCard";

/** Só foto real da matéria: sem foto, o card fica apenas com o texto. */
function Img({ src, alt = "", className = "" }: { src: string | null; alt?: string; className?: string }) {
  if (!src) return null;
  return <ImagemCard src={src} alt={alt} className={className} />;
}

/** Rótulo colorido do card; `rotulo` troca o nome da editoria por um destaque (ex.: "Baixada Santista"). */
export function Kicker({ article, rotulo }: { article: Article; rotulo?: { nome: string; cor: string } }) {
  const ed = editoriaOf(article.editoria);
  return (
    <span className="kicker" style={{ "--ed": rotulo?.cor ?? ed.color } as React.CSSProperties}>
      {rotulo?.nome ?? ed.name}
    </span>
  );
}

function Meta({ article, light = false }: { article: Article; light?: boolean }) {
  return (
    <p className={`mt-2 text-xs ${light ? "text-white/75" : "text-[var(--tinta-3)]"}`}>
      <TimeAgo iso={article.date} />, em {article.source}
    </p>
  );
}

/** Manchete principal: imagem grande com título sobreposto. */
export function LeadCard({ article }: { article: Article }) {
  return (
    <Link href={articleHref(article)} className="card-link cartao-modal group relative block overflow-hidden bg-[var(--noite)] max-sm:-mx-4 sm:rounded-lg lg:min-h-[540px] 2xl:min-h-[600px]">
      <Img src={article.image} alt={fotoAlt(article)} className="aspect-[4/5] w-full sm:aspect-[16/10] transition-transform duration-500 group-hover:scale-[1.02] lg:absolute lg:inset-0 lg:aspect-auto lg:h-full" />
      <div className="lead-shade cm-oculto absolute inset-0" />
      <div className="cm-texto absolute inset-x-0 bottom-0 p-5 sm:p-7">
        <Kicker article={article} />
        <h2 className="headline mt-2 text-[1.75rem] font-extrabold leading-[1.02] text-white text-balance sm:text-[2.6rem]">
          {article.title}
        </h2>
        <p className="mt-3 hidden max-w-[60ch] text-[0.95rem] text-white/85 sm:block">{article.summary}</p>
        <Meta article={article} light />
      </div>
    </Link>
  );
}

/** Card de destaque com imagem em cima. */
export function TopCard({ article, size = "md", rotulo }: { article: Article; size?: "md" | "lg"; rotulo?: { nome: string; cor: string } }) {
  return (
    <Link href={articleHref(article)} className="card-link cartao-modal cartao-natural group block">
      <Img src={article.image} alt={fotoAlt(article)} className="aspect-[16/9] w-full rounded-lg" />
      <div className="cm-texto pt-3">
        <Kicker article={article} rotulo={rotulo} />
        <h3
          className={`headline mt-1.5 font-bold leading-[1.1] text-[var(--tinta)] text-balance group-hover:text-[var(--acento)] ${
            size === "lg" ? "text-[1.45rem]" : "text-[1.15rem]"
          }`}
        >
          {article.title}
        </h3>
        {size === "lg" && <p className="mt-2 line-clamp-3 text-sm text-[var(--tinta-2)]">{article.summary}</p>}
        <Meta article={article} />
      </div>
    </Link>
  );
}

/** Linha de lista: miniatura à esquerda. */
export function RowCard({ article, showKicker = true }: { article: Article; showKicker?: boolean }) {
  return (
    <Link href={articleHref(article)} className="card-link row-card group flex gap-4 py-4">
      <Img src={article.image} alt={fotoAlt(article)} className="aspect-[4/3] w-28 shrink-0 rounded-md sm:w-40" />
      <div className="min-w-0">
        {showKicker && <Kicker article={article} />}
        <h3 className="headline mt-1 text-[1.05rem] font-bold leading-[1.15] text-[var(--tinta)] group-hover:text-[var(--acento)] sm:text-[1.15rem]">
          {article.title}
        </h3>
        <p className="mt-1 line-clamp-2 hidden text-sm text-[var(--tinta-2)] sm:block">{article.summary}</p>
        <Meta article={article} />
      </div>
    </Link>
  );
}

/** Só o título, para listas compactas. */
export function TitleCard({ article, index }: { article: Article; index?: number }) {
  return (
    <Link href={articleHref(article)} className="card-link group flex gap-3 py-3">
      {index !== undefined && <span className="headline w-7 shrink-0 text-2xl font-extrabold text-[var(--lit-texto)]">{index}</span>}
      <div>
        <h3 className="text-[0.95rem] font-semibold leading-snug text-[var(--tinta)] group-hover:text-[var(--acento)]">{article.title}</h3>
        <p className="mt-1 text-xs text-[var(--tinta-3)]">
          <TimeAgo iso={article.date} />
        </p>
      </div>
    </Link>
  );
}

export function SectionTitle({ title, href, color, action = "Ver tudo" }: { title: string; href?: string; color?: string; action?: string }) {
  return (
    <div className="section-title" style={color ? ({ "--ed": color } as React.CSSProperties) : undefined}>
      <h2 className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">{title}</h2>
      <OuvirSecao />
      {href && (
        <Link href={href} className="ml-auto whitespace-nowrap text-sm font-semibold text-[var(--acento)] hover:underline">
          {action}
        </Link>
      )}
    </div>
  );
}
