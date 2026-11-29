import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Kicker, TitleCard } from "@/components/news/Cards";
import { PlayButton } from "@/components/player/PlayButton";
import { ExternalIcon } from "@/components/icons";
import { articleHref, editoriaOf, getAllNews, getArticle, fotoAlt } from "@/lib/news";
import { formatDate } from "@/lib/text";
import { articleLd, JsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { ReadAloudButton } from "@/components/a11y/Acessibilidade";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { VideoDestaque } from "@/components/destaques/VideoDestaque";
import { editoriaHref } from "@/lib/rotas";
import { ImagemCard } from "@/components/ImagemCard";

export async function generateStaticParams() {
  return (await getAllNews()).map((a) => ({ id: a.id, slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/noticia/[id]/[slug]">): Promise<Metadata> {
  const { id } = await params;
  const a = await getArticle(id);
  if (!a) return {};
  return {
    title: a.title.length > 70 ? `${a.title.slice(0, 67).trimEnd()}…` : a.title,
    description: (a.summary || a.title).slice(0, 160),
    alternates: { canonical: articleHref(a) },
    openGraph: { title: a.title, description: a.summary, images: a.image ? [a.image] : ["/modelo/og-radio.jpg"], type: "article", publishedTime: a.date, url: articleHref(a) },
  };
}

export default async function ArticlePage({ params }: PageProps<"/noticia/[id]/[slug]">) {
  const { id } = await params;
  const article = await getArticle(id);
  if (!article) notFound();
  const ed = editoriaOf(article.editoria);
  const related = (await getAllNews()).filter((a) => a.editoria === article.editoria && a.id !== article.id).slice(0, 5);
  const paragraphs = article.body.length ? article.body : [article.summary];

  return (
    <main className="max-w-site pt-8">
      <JsonLd data={articleLd(article, `${SITE.url}/noticia/${article.id}/${article.slug}`)} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[1fr_320px]">
        <article className="min-w-0">
          <nav aria-label="Caminho" className="text-sm">
            <Link href={editoriaHref(ed.slug)} className="hover:underline">
              <Kicker article={article} />
            </Link>
          </nav>
          <h1 className="headline mt-3 max-w-[22ch] text-[2.2rem] font-extrabold leading-[1.02] text-balance sm:text-[3.1rem]">{article.title}</h1>
          <p className="mt-4 max-w-[62ch] text-lg text-[var(--tinta-2)]">{article.summary}</p>
          <p className="mt-4 text-sm text-[var(--tinta-3)]">
            {article.author ? `Por ${article.author}, ` : ""}
            {article.source}. Publicado em {formatDate(article.date, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
          </p>
          <ReadAloudButton label="Ouvir a notícia" className="mt-4" />

          {article.youtube ? (
            <VideoDestaque id={article.youtube} titulo={article.title} capa={article.image} className="mt-6 rounded-lg" />
          ) : (
            article.image && <ImagemCard src={article.image} alt={fotoAlt(article)} loading="eager" className="mt-6 aspect-[16/9] w-full rounded-lg" />
          )}

          <div className="reading mt-8 max-w-[68ch] space-y-5">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <a
            href={article.link}
            target="_blank"
            rel="noopener"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--manto)] px-5 py-3 font-semibold text-white hover:bg-[var(--manto-2)]"
          >
            {article.youtube ? "Assistir no YouTube" : `Ler a matéria completa em ${article.source}`} <ExternalIcon />
          </a>

          <div className="mt-10 flex flex-wrap items-center gap-4 rounded-lg bg-[var(--nevoa)] p-5">
            <PlayButton />
            <p className="flex-1 text-[var(--tinta-2)]">
              <strong className="text-[var(--tinta)]">Leia ouvindo a Conexão Católica.</strong> A rádio segue tocando quando você muda de página.
            </p>
          </div>
        </article>

        <aside>
          <div className="section-title" style={{ "--ed": ed.color } as React.CSSProperties}>
            <h2 className="headline text-xl font-extrabold">Mais de {ed.name}</h2>
            <OuvirSecao />
          </div>
          <div className="divide-y divide-[var(--linha)]">
            {related.map((a) => (
              <TitleCard key={a.id} article={a} />
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}
