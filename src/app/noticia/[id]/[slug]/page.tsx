import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Kicker, TitleCard } from "@/components/news/Cards";
import { PlayButton } from "@/components/player/PlayButton";
import { ExternalIcon } from "@/components/icons";
import {
  articleHref,
  editoriaOf,
  getAllNews,
  getArticle,
  fotoAlt,
} from "@/lib/news";
import { formatDate } from "@/lib/text";
import { articleLd, breadcrumbLd, JsonLd } from "@/lib/seo";
import { MATERIAS } from "@/lib/materias";
import { SITE } from "@/lib/site";
import { MARCA } from "@/lib/seo-paginas";
import { ReadAloudButton } from "@/components/a11y/Acessibilidade";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { VideoDestaque } from "@/components/destaques/VideoDestaque";
import { editoriaHref } from "@/lib/rotas";
import { ImagemCard } from "@/components/ImagemCard";

// Só as matérias da própria rádio saem prontas do build. As das fontes mudam a cada poucos minutos:
// geradas no build, uma fonte fora do ar na hora deixava a página "não encontrada" até o próximo build.
export async function generateStaticParams() {
  return MATERIAS.map((a) => ({ id: a.id, slug: a.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/noticia/[id]/[slug]">): Promise<Metadata> {
  const { id } = await params;
  const a = await getArticle(id);
  if (!a) notFound();
  const descricao = resumoCurto(a.summary || a.title);
  const imagens = a.image
    ? [{ url: a.image, alt: fotoAlt(a) }]
    : [{ url: "/modelo/og-radio.jpg", width: 1200, height: 630, alt: MARCA }];
  return {
    title: a.title.length > 70 ? `${a.title.slice(0, 67).trimEnd()}…` : a.title,
    description: descricao,
    alternates: { canonical: articleHref(a) },
    openGraph: {
      title: a.title,
      description: descricao,
      images: imagens,
      type: "article",
      publishedTime: a.date,
      modifiedTime: a.date,
      section: editoriaOf(a.editoria).name,
      ...(a.author ? { authors: [a.author] } : {}),
      url: articleHref(a),
      siteName: MARCA,
      locale: "pt_BR",
    },
    twitter: {
      card: "summary_large_image",
      site: SITE.perfilX,
      title: a.title,
      description: descricao,
      images: imagens.map((i) => i.url),
    },
  };
}

/** Resumo para a descrição: até 160 caracteres, cortado no fim de uma palavra. */
function resumoCurto(t: string) {
  const limpo = t.replace(/\s+/g, " ").trim();
  return limpo.length <= 160
    ? limpo
    : `${limpo.slice(0, 157).replace(/\s+\S*$/, "")}…`;
}

export default async function ArticlePage({
  params,
}: PageProps<"/noticia/[id]/[slug]">) {
  const { id } = await params;
  const article = await getArticle(id);
  if (!article) notFound();
  const ed = editoriaOf(article.editoria);
  const related = (await getAllNews())
    .filter((a) => a.editoria === article.editoria && a.id !== article.id)
    .slice(0, 5);
  const paragraphs = (
    article.body.length ? article.body : [article.summary]
  ).filter((p) => p.trim());
  const proprio = article.source === "Rádio Conexão Católica";

  return (
    <main className="max-w-site pt-8">
      <JsonLd
        data={articleLd(article, `${SITE.url}${articleHref(article)}`, ed.name)}
      />
      <JsonLd
        data={breadcrumbLd([
          ["Início", "/"],
          ["Notícias", "/noticias"],
          [ed.name, editoriaHref(ed.slug).split("#")[0]],
          [article.title, articleHref(article)],
        ])}
      />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[1fr_320px]">
        <article className="min-w-0">
          <nav aria-label="Caminho" className="text-sm text-[var(--tinta-2)]">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <li>
                <Link href="/" className="hover:underline">
                  Início
                </Link>
              </li>
              <li aria-hidden="true">›</li>
              <li>
                <Link href="/noticias" className="hover:underline">
                  Notícias
                </Link>
              </li>
              <li aria-hidden="true">›</li>
              <li>
                <Link href={editoriaHref(ed.slug)} className="hover:underline">
                  <Kicker article={article} />
                </Link>
              </li>
            </ol>
          </nav>
          <h1 className="headline mt-3 max-w-[22ch] text-[2.2rem] font-extrabold leading-[1.02] text-balance sm:text-[3.1rem]">
            {article.title}
          </h1>
          {article.summary && (
            <p className="mt-4 max-w-[62ch] text-lg text-[var(--tinta-2)]">
              {article.summary}
            </p>
          )}
          <p className="mt-4 text-sm text-[var(--tinta-3)]">
            {article.author ? `Por ${article.author}, ` : ""}
            {article.source}. Publicado em{" "}
            <time dateTime={article.date}>
              {formatDate(article.date, {
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </time>
          </p>
          <ReadAloudButton label="Ouvir a notícia" className="mt-4" />

          {article.youtube ? (
            <VideoDestaque
              id={article.youtube}
              titulo={article.title}
              capa={article.image}
              className="mt-6 rounded-lg"
            />
          ) : (
            article.image && (
              <ImagemCard
                src={article.image}
                alt={fotoAlt(article)}
                loading="eager"
                className="mt-6 aspect-[16/9] w-full rounded-lg"
              />
            )
          )}

          {proprio ? (
            <p className="mt-6 max-w-[68ch] text-sm font-semibold text-[var(--tinta-2)]">
              Reportagem da Rádio Conexão Católica.
            </p>
          ) : (
            <aside
              role="note"
              aria-label="Origem da notícia"
              className="mt-6 max-w-[68ch] rounded-lg border border-[var(--linha)] bg-[var(--nevoa)] p-4 text-sm text-[var(--tinta-2)]"
            >
              <strong className="text-[var(--tinta)]">
                Conteúdo de {article.source}.
              </strong>{" "}
              Esta página traz o título, um resumo e trechos da matéria
              publicada originalmente por {article.source}
              {article.author ? `, escrita por ${article.author}` : ""}. A
              reportagem não é da Conexão Católica:{" "}
              <a
                href={article.link}
                target="_blank"
                rel="noopener"
                className="font-semibold underline underline-offset-2"
              >
                leia a íntegra na fonte
              </a>
              . Veja a nossa{" "}
              <Link
                href="/politica-editorial"
                className="underline underline-offset-2"
              >
                política editorial
              </Link>
              .
            </aside>
          )}

          {proprio ? (
            <div className="reading mt-8 max-w-[68ch] space-y-5">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          ) : (
            paragraphs.length > 0 && (
              <blockquote
                cite={article.link}
                className="reading mt-8 max-w-[68ch] space-y-5 border-l-4 border-[var(--linha)] pl-5"
              >
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </blockquote>
            )
          )}

          <a
            href={article.link}
            target="_blank"
            rel="noopener"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--manto)] px-5 py-3 font-semibold text-white hover:bg-[var(--manto-2)]"
          >
            {article.youtube
              ? "Assistir no YouTube"
              : `Ler a matéria completa em ${article.source}`}{" "}
            <ExternalIcon />
          </a>

          <div className="mt-10 flex flex-wrap items-center gap-4 rounded-lg bg-[var(--nevoa)] p-5">
            <PlayButton />
            <p className="flex-1 text-[var(--tinta-2)]">
              <strong className="text-[var(--tinta)]">
                Leia ouvindo a Conexão Católica.
              </strong>{" "}
              A rádio segue tocando quando você muda de página.
            </p>
          </div>
        </article>

        <aside>
          <div
            className="section-title"
            style={{ "--ed": ed.color } as React.CSSProperties}
          >
            <h2 className="headline text-xl font-extrabold">
              Mais de {ed.name}
            </h2>
            <OuvirSecao />
          </div>
          <div className="divide-y divide-[var(--linha)]">
            {related.map((a) => (
              <TitleCard key={a.id} article={a} />
            ))}
          </div>
          <Link
            href={editoriaHref(ed.slug)}
            className="mt-4 inline-block text-sm font-semibold text-[var(--acento)] hover:underline"
          >
            Todas as notícias de {ed.name}
          </Link>
        </aside>
      </div>
    </main>
  );
}
