import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NewsList } from "@/components/news/NewsList";
import { EDITORIAS, getNewsByEditoria } from "@/lib/news";
import { breadcrumbLd, JsonLd } from "@/lib/seo";
import { MARCA } from "@/lib/seo-paginas";

/** Assunto de busca de cada editoria (um por página, sem repetir o da lista geral /noticias). */
const SEO_EDITORIA: Record<string, { titulo: string; descricao: string }> = {
  igreja: { titulo: "Notícias da Igreja Católica e do Vaticano", descricao: "Notícias da Igreja Católica: o Papa Leão XIV, o Vaticano, a CNBB e a vida da Igreja no mundo, de fontes como Vatican News, CNBB e A12." },
  brasil: { titulo: "Igreja no Brasil: notícias católicas", descricao: "A Igreja no Brasil e os fatos do país pelo olhar da fé: CNBB, dioceses, Canção Nova, Aparecida e as comunidades católicas." },
  mundo: { titulo: "Notícias católicas do mundo", descricao: "O que acontece no mundo e o que a Igreja diz sobre isso, com notícias do Vatican News e de outras fontes católicas." },
  esporte: { titulo: "Esporte e fé: notícias", descricao: "Esporte pelo olhar da fé: atletas católicos, o Papa e o esporte, padres nos campos e nas quadras, e as principais notícias esportivas." },
  entretenimento: { titulo: "Música católica e cultura: notícias", descricao: "Lançamentos de música católica, shows, festivais, TV e cultura, com as notícias de artistas e ministérios de música." },
  cinema: { titulo: "Filmes e séries católicos: notícias", descricao: "Filmes, séries e documentários sobre fé, santos e a Igreja: estreias e notícias do cinema." },
  educacao: { titulo: "Educação católica: notícias", descricao: "Escolas e universidades católicas, estudantes, professores e as notícias da educação no Brasil pelo olhar da fé." },
  saude: { titulo: "Saúde e vida: notícias", descricao: "Saúde do corpo e da mente, hospitais, Pastoral da Saúde e cuidado com a vida, com as notícias mais recentes." },
};


export function generateStaticParams() {
  // São Paulo e Santos (litoral) têm páginas próprias (/conexaosaopaulo e a seção Conexão Litoral de /conexaonoticias).
  return EDITORIAS.filter((e) => e.slug !== "sao-paulo" && e.slug !== "litoral").map((e) => ({ editoria: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/noticias/[editoria]">): Promise<Metadata> {
  const { editoria } = await params;
  const ed = EDITORIAS.find((e) => e.slug === editoria);
  if (!ed) notFound();
  const seo = SEO_EDITORIA[ed.slug];
  const titulo = seo?.titulo ?? `Notícias católicas: ${ed.name}`;
  const descricao = seo?.descricao ?? `${ed.description} Notícias atualizadas a todo momento na ${MARCA}.`.slice(0, 160);
  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: `/noticias/${ed.slug}` },
    openGraph: { title: `${titulo} | ${MARCA}`, description: descricao, url: `/noticias/${ed.slug}`, images: ["/modelo/og-radio.jpg"] },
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
