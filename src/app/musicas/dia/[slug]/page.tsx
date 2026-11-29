import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { getCalendario, getCelebracao } from "@/lib/musicas";
import { breadcrumbLd, JsonLd } from "@/lib/seo";

/** Uma celebração do calendário: antífonas, leituras e as músicas sugeridas para cada momento da missa. */
export async function generateStaticParams() {
  const cal = await getCalendario();
  const slugs = [...new Set(cal.map((c) => c.s))];
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "33o-domingo-do-tempo-comum-ano-a" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCelebracao(slug);
  if (!c) notFound();
  return {
    title: `Músicas para a missa: ${c.t}`,
    description: `Sugestões de cantos para ${c.t} (${c.data}): entrada, ato penitencial, salmo, ofertório, comunhão e final, com letra e cifra.`,
    alternates: { canonical: `/musicas/dia/${slug}` },
    openGraph: { title: `Músicas para a missa: ${c.t}`, url: `/musicas/dia/${slug}`, images: ["/modelo/og-radio.jpg"] },
  };
}

export default async function DiaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await getCelebracao(slug);
  if (!c) notFound();

  return (
    <main className="max-w-site pt-6">
      <JsonLd data={breadcrumbLd([["Início", "/"], ["Espaço do Músico", "/musicos"], [c.t, `/musicas/dia/${slug}`]])} />
      <nav aria-label="Caminho" className="text-sm">
        <Link href="/musicos" className="font-semibold text-[var(--acento)] hover:underline">
          Espaço do Músico
        </Link>
      </nav>
      <header className="page-header mt-4" style={{ "--ed": "var(--lit)" } as React.CSSProperties}>
        <p className="font-semibold text-[var(--tinta-2)]">{c.data}</p>
        <h1 className="headline mt-1 text-[2.2rem] font-extrabold leading-tight text-balance sm:text-[2.8rem]">{c.t}</h1>
        <OuvirSecao pagina />
        <p className="mt-2 max-w-[62ch] text-[var(--tinta-2)]">
          Sugestões de cantos para cada momento da celebração. Toque numa música para ver a letra e a cifra, mudar o tom e ouvir.
        </p>
      </header>

      <nav aria-label="Momentos da missa" className="scroll-x mt-6 flex gap-2">
        {c.secoes.map((s, i) => (
          <a key={i} href={`#momento-${i}`} className="chip shrink-0">
            {s.n.replace(/\s*\(.*$/, "").replace(/\s*[-:].*$/, "")}
          </a>
        ))}
      </nav>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {c.secoes.map((s, i) => (
          <section key={i} id={`momento-${i}`} className="mp-secao scroll-mt-48" aria-labelledby={`momento-${i}-t`}>
            <h2 id={`momento-${i}-t`} className="headline text-[1.35rem] font-extrabold leading-snug">
              {s.n}
            </h2>
            {s.texto && <p className="mt-2 whitespace-pre-line text-[var(--tinta-2)]">{s.texto}</p>}
            {s.musicas.length > 0 && (
              <ol className="mp-lista mt-3">
                {s.musicas.map(([m, t]) => (
                  <li key={m}>
                    <Link href={`/musicas/${encodeURIComponent(m)}`}>{t}</Link>
                  </li>
                ))}
              </ol>
            )}
          </section>
        ))}
      </div>
      <p className="mt-10 text-xs text-[var(--tinta-2)]">Sugestões de cantos: Músicas para Missa (musicasparamissa.com.br), com autorização.</p>
    </main>
  );
}
