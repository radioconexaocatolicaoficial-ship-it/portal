import type { Metadata } from "next";
import Link from "next/link";
import { MusicaApp } from "@/components/musicas/MusicaApp";
import { notFound } from "next/navigation";
import { MARCA } from "@/lib/seo-paginas";
import { getMusica, tituloLegivel } from "@/lib/musicas";
import { breadcrumbLd, JsonLd } from "@/lib/seo";

/** Página de cada música: título, letra e cifra já no HTML do servidor; o app cuida do tom, dos modos e do vídeo. */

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
  const m = await getMusica(slug);
  if (!m) notFound();
  const t = tituloLegivel(m.t);
  // Várias gravações da mesma música ("-2", "-3"): o número da versão deixa cada título único.
  const versao = /-(\d+)$/.exec(slug)?.[1];
  const titulo = `${t}${versao ? ` (versão ${versao})` : ""}: letra e cifra`;
  const descricao = `Letra e cifra de "${t}"${m.m ? ` (${m.m.toLowerCase()})` : ""}, com troca de tom, cifra simplificada e vídeo, para cantar e tocar na Santa Missa.`;
  return {
    title: titulo,
    description: descricao.length > 160 ? `${descricao.slice(0, 157).replace(/\s+\S*$/, "")}…` : descricao,
    alternates: { canonical: `/musicas/${encodeURIComponent(slug)}` },
    openGraph: { title: `${titulo} | ${MARCA}`, description: descricao, url: `/musicas/${encodeURIComponent(slug)}`, type: "article" },
  };
}

export default async function MusicaPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = nomeDaMusica((await params).slug);
  const m = await getMusica(slug);
  if (!m) notFound();
  return (
    <main className="max-w-site pt-6">
      <JsonLd data={breadcrumbLd([["Início", "/"], ["Espaço do Músico", "/musicos"], [tituloLegivel(m.t), `/musicas/${encodeURIComponent(slug)}`]])} />
      <nav aria-label="Caminho" className="text-sm text-[var(--tinta-2)]">
        <Link href="/musicos" className="font-semibold text-[var(--acento)] hover:underline">
          Espaço do Músico
        </Link>
      </nav>
      <MusicaApp slug={slug} inicial={m} />
    </main>
  );
}
