import type { Metadata } from "next";
import { NewsList } from "@/components/news/NewsList";
import { getAllNews } from "@/lib/news";

export const metadata: Metadata = {
  title: "Notícias",
  description: "Notícias do Vaticano, da Igreja no Brasil, da RCC e da vida de fé, atualizadas ao longo do dia.",
};

export default async function NoticiasPage() {
  const news = await getAllNews();
  return <NewsList title="Notícias" intro="O que a Igreja está vivendo hoje, no Brasil e no mundo." items={news} active={null} />;
}
