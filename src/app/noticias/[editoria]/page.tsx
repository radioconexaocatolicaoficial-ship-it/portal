import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NewsList } from "@/components/news/NewsList";
import { EDITORIAS, getNewsByEditoria } from "@/lib/news";
import { breadcrumbLd, JsonLd } from "@/lib/seo";


export function generateStaticParams() {
  // São Paulo e Santos (litoral) têm páginas próprias (/conexaosaopaulo e a seção Conexão Litoral de /conexaonoticias).
  return EDITORIAS.filter((e) => e.slug !== "sao-paulo" && e.slug !== "litoral").map((e) => ({ editoria: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/noticias/[editoria]">): Promise<Metadata> {
  const { editoria } = await params;
  const ed = EDITORIAS.find((e) => e.slug === editoria);
  if (!ed) notFound();
  const titulo = `Notícias católicas: ${ed.name}`;
  const descricao = `${ed.description} Notícias atualizadas a todo momento na Rádio Conexão Católica.`.slice(0, 160);
  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: `/noticias/${ed.slug}` },
    openGraph: { title: `${titulo} | Rádio Conexão Católica`, description: descricao, url: `/noticias/${ed.slug}`, images: ["/modelo/og-radio.jpg"] },
  };
}

export default async function EditoriaPage({ params }: PageProps<"/noticias/[editoria]">) {
  const { editoria } = await params;
  const ed = EDITORIAS.find((e) => e.slug === editoria);
  if (!ed) notFound();
  const items = await getNewsByEditoria(ed.slug);
  return (
    <>
      <JsonLd data={breadcrumbLd([["Início", "/"], ["Notícias", "/noticias"], [ed.name, `/noticias/${ed.slug}`]])} />
      <NewsList title={ed.name} intro={ed.description} items={items} active={ed.slug} color={ed.color} />
    </>
  );
}
