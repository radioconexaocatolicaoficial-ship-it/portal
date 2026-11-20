import type { Metadata } from "next";
import Link from "next/link";
import { EpisodeRow } from "@/components/podcasts/EpisodeCard";
import { getLatestEpisodes, PODCASTS } from "@/lib/podcasts";
import { PageHeader } from "@/components/PageHeader";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";

export const metadata: Metadata = {
  title: "Podcasts",
  description: "Pregações, meditações, terço e catequese para ouvir quando quiser, sem sair do portal.",
};

export default async function PodcastsPage() {
  const latest = await getLatestEpisodes();
  return (
    <main className="max-w-site pt-8">
      <PageHeader selo="Formação" title="Podcasts" intro="Pregações, meditações, terço e catequese. Aperte o play e continue navegando: o episódio não para." />

      <section className="mt-8">
        <h2 className="headline text-2xl font-extrabold">Programas</h2>
        <OuvirSecao />
        <ul className="pod-programas mt-4 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
          {PODCASTS.map((p) => (
            <li key={p.slug}>
              <Link href={`/podcasts/${p.slug}`} className="card-link group block">
                <img src={p.artwork} alt={`Capa do podcast ${p.name}`} loading="lazy" className="aspect-square w-full rounded-lg object-cover" />
                <h3 className="mt-2 font-semibold leading-snug">{p.name}</h3>
                <p className="text-sm text-[var(--tinta-3)]">{p.author}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 max-w-[860px]">
        <div className="section-title" style={{ "--ed": "var(--lit)" } as React.CSSProperties}>
          <h2 className="headline text-2xl font-extrabold">Episódios novos</h2>
          <OuvirSecao />
        </div>
        <ul>
          {latest.map((e) => (
            <EpisodeRow key={e.id} episode={e} />
          ))}
        </ul>
      </section>
    </main>
  );
}
