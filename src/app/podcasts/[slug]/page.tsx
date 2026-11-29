import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EpisodeRow } from "@/components/podcasts/EpisodeCard";
import { findShow, getPodcast, PODCASTS } from "@/lib/podcasts";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { breadcrumbLd, JsonLd } from "@/lib/seo";


export function generateStaticParams() {
  return PODCASTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/podcasts/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const show = findShow(slug);
  if (!show) notFound();
  const descricao = `Ouça o podcast católico ${show.name}, de ${show.author}: todos os episódios para ouvir agora, sem sair do portal da Rádio Conexão Católica.`;
  return {
    title: `${show.name}: podcast católico`,
    description: descricao,
    alternates: { canonical: `/podcasts/${show.slug}` },
    openGraph: { title: `${show.name} | Rádio Conexão Católica`, description: descricao, url: `/podcasts/${show.slug}`, images: [show.artwork] },
  };
}

export default async function ShowPage({ params }: PageProps<"/podcasts/[slug]">) {
  const { slug } = await params;
  const show = findShow(slug);
  if (!show) notFound();
  const pod = await getPodcast(show);

  return (
    <main className="mx-auto max-w-[1000px] px-4 pt-8">
      <JsonLd data={breadcrumbLd([["Início", "/"], ["Podcasts", "/podcasts"], [show.name, `/podcasts/${show.slug}`]])} />
      <Link href="/podcasts" className="text-sm font-semibold text-[var(--acento)] hover:underline">Todos os podcasts</Link>
      <header className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-end">
        <img src={pod.artwork} alt={`Capa do podcast ${pod.name}`} className="size-44 rounded-xl object-cover shadow-md" />
        <div>
          <p className="text-sm text-[var(--tinta-3)]">{pod.author}</p>
          <h1 className="headline text-[2.2rem] font-extrabold leading-none sm:text-[2.8rem]">{pod.name}</h1>
          {pod.description && <p className="mt-3 max-w-[62ch] text-[var(--tinta-2)]">{pod.description}</p>}
        </div>
      </header>

      <section className="mt-10">
        <h2 className="headline text-2xl font-extrabold">Episódios</h2>
        <OuvirSecao />
        {pod.episodes.length === 0 ? (
          <p className="mt-4 text-[var(--tinta-2)]">Os episódios não carregaram agora. Recarregue a página em alguns minutos.</p>
        ) : (
          <ul>
            {pod.episodes.map((e) => (
              <EpisodeRow key={e.id} episode={e} />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
