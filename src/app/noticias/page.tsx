import type { Metadata } from "next";
import { metaDe } from "@/lib/seo-paginas";
import { NewsList } from "@/components/news/NewsList";
import { getAllNews } from "@/lib/news";

export const metadata: Metadata = metaDe("/noticias");

export default async function NoticiasPage() {
  const news = await getAllNews();
  return <NewsList title="Notícias" intro="O que a Igreja está vivendo hoje, no Brasil e no mundo." items={news} active={null} />;
}
