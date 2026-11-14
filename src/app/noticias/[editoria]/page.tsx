import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NewsList } from "@/components/news/NewsList";
import { EDITORIAS, getNewsByEditoria } from "@/lib/news";


export function generateStaticParams() {
  return EDITORIAS.map((e) => ({ editoria: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/noticias/[editoria]">): Promise<Metadata> {
  const { editoria } = await params;
  const ed = EDITORIAS.find((e) => e.slug === editoria);
  return ed ? { title: ed.name, description: ed.description } : {};
}

export default async function EditoriaPage({ params }: PageProps<"/noticias/[editoria]">) {
  const { editoria } = await params;
  const ed = EDITORIAS.find((e) => e.slug === editoria);
  if (!ed) notFound();
  const items = await getNewsByEditoria(ed.slug);
  return <NewsList title={ed.name} intro={ed.description} items={items} active={ed.slug} color={ed.color} />;
}
