import type { Metadata } from "next";
import Link from "next/link";
import { PlayButton } from "@/components/player/PlayButton";
import { liveTrack, STATION_LIST } from "@/lib/site";
import { PageHeader } from "@/components/PageHeader";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";

export const metadata: Metadata = {
  title: "Rádios",
  description: "Web Rádio Conexão Católica ao vivo, 24 horas: música católica, oração e a Palavra de Deus.",
  alternates: { canonical: "/radio" },
};

export default function RadiosPage() {
  return (
    <main className="max-w-site pt-8">
      <PageHeader selo="Rádio ao vivo" title="Rádios Conexão Católica" intro="Duas rádios, a mesma missão. Escolha a sua e ouça ao vivo enquanto navega pelo portal." />
      <img
        src="/brand/estudio.webp"
        alt="Os mascotes da Rádio Conexão Católica no estúdio"
        width={1600}
        height={1067}
        className="mt-6 aspect-[21/9] w-full rounded-2xl object-cover object-[50%_35%]"
      />
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {STATION_LIST.map((st) => (
          <article key={st.slug} className="overflow-hidden rounded-xl border border-[var(--linha)]">
            <div className="flex items-center justify-center p-8" style={{ background: st.color }}>
              <span className="inline-flex h-24 items-center rounded-xl bg-white px-4 py-2">
                <img src={st.logo} alt={st.name} className="h-full w-auto" />
              </span>
            </div>
            <div className="p-6">
              <p className="text-sm font-semibold" style={{ "--st": st.color } as React.CSSProperties} data-st="">{st.region}</p>
              <h2 className="headline text-2xl font-extrabold">{st.name}</h2>
              <OuvirSecao />
              <p className="mt-1 text-[var(--tinta-2)]">{st.tagline}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <PlayButton track={liveTrack(st.slug)} variant="pill" label="Ouvir ao vivo" className="pill-gold" />
                <Link href={st.href} className="chip">Conhecer a rádio</Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
