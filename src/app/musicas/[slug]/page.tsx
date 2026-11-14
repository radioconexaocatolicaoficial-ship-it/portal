import type { Metadata } from "next";
import Link from "next/link";
import { MusicaApp } from "@/components/musicas/MusicaApp";
import { tituloDoSlug } from "@/lib/musicas";

/** Página de cada música: o app carrega letra, cifra e vídeo no navegador. */

/** Alguns nomes têm acento, vírgula ou espaço ("dança-da-amizade"): o endereço chega codificado e precisa voltar ao nome original. */
function nomeDaMusica(slug: string) {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}
export async function generateStaticParams() {
  // As páginas das músicas são geradas sob demanda; esta deixa a rota pronta no build.
  return [{ slug: "a-mesa-santa-que-preparamos" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = nomeDaMusica((await params).slug);
  const t = tituloDoSlug(slug);
  return {
    title: `${t}: letra e cifra`,
    description: `Letra, cifra com troca de tom e vídeo de "${t}", para cantar e tocar na Santa Missa.`,
    alternates: { canonical: `/musicas/${encodeURIComponent(slug)}` },
  };
}

export default async function MusicaPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = nomeDaMusica((await params).slug);
  return (
    <main className="max-w-site pt-6">
      <nav aria-label="Caminho" className="text-sm text-[var(--tinta-2)]">
        <Link href="/musicas" className="font-semibold text-[var(--acento)] hover:underline">
          Espaço do Músico
        </Link>
      </nav>
      <MusicaApp slug={slug} />
    </main>
  );
}
