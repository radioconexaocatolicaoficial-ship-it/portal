import type { Metadata } from "next";
import { metaDe } from "@/lib/seo-paginas";
import { type MateriaExterna, PaginaConexao, type SecaoConexao } from "@/components/news/PaginaConexao";
import { existsSync } from "node:fs";
import path from "node:path";
import { NOTICIAS_INSTAGRAM_SANTOS, noticiasSiteSantos } from "@/lib/conexao-santos";
import { codigoDoPost } from "@/lib/conexao-sp";

/** Foto salva do post do Instagram da diocese (public/conexao-santos/<código>.jpg), se existir. */
function fotoDoPost(u: string): string | null {
  const codigo = codigoDoPost(u);
  if (!codigo) return null;
  for (const ext of ["webp", "jpg", "jpeg", "png"]) if (existsSync(path.join(process.cwd(), "public", "conexao-santos", `${codigo}.${ext}`))) return `/conexao-santos/${codigo}.${ext}`;
  return null;
}

export const metadata: Metadata = metaDe("/noticias/litoral");

// Diocese de Santos, Vaticano, CNBB e Aparecida: uma linha de 4 cards em carrossel.
const SECOES: SecaoConexao[] = [
  {
    id: "diocese-de-santos",
    eyebrow: "Nossa diocese",
    titulo: "Diocese de Santos",
    fontes: ["Diocese de Santos"],
    site: "https://diocesedesantos.org.br/noticias",
    rotuloSite: "Site da diocese",
    carrossel: true,
  },
  {
    id: "vaticano",
    eyebrow: "Igreja no mundo",
    titulo: "Vatican News",
    fontes: ["Vatican News"],
    site: "https://www.vaticannews.va/pt.html",
    rotuloSite: "Site do Vatican News",
    carrossel: true,
  },
  { id: "cnbb", eyebrow: "Igreja no Brasil", titulo: "CNBB", fontes: ["CNBB"], site: "https://www.cnbb.org.br/", rotuloSite: "Site da CNBB", carrossel: true },
  {
    id: "rcc",
    eyebrow: "RCC em Santos e no Brasil",
    titulo: "Renovação Carismática",
    fontes: ["RCC na Diocese de Santos", "RCC Brasil"],
    site: "https://rccbrasil.org.br/",
    rotuloSite: "Site da RCC Brasil",
    carrossel: true,
    primeiro: ["RCC na Diocese de Santos"],
  },
  { id: "aparecida", eyebrow: "Santuário Nacional", titulo: "Aparecida", fontes: ["A12 Aparecida"], site: "https://www.a12.com/", rotuloSite: "Portal A12", carrossel: true },
];

/** Conexão Santos › Notícias: a Diocese de Santos na manchete, com o Vaticano e a CNBB em foco. */
export default async function NoticiasSantos() {
  // As mais novas do site da diocese, lidas direto da página de notícias (o feed dela atrasa).
  const doSite: MateriaExterna[] = (await noticiasSiteSantos().catch(() => [])).map((n) => ({
    id: `site-${n.id}`,
    slug: "",
    title: n.title,
    summary: n.summary,
    body: [],
    image: n.image,
    link: n.href,
    source: "Diocese de Santos",
    editoria: "litoral",
    tags: ["litoral"],
    isEvent: false,
    date: n.date,
    author: null,
    externo: true,
  }));
  // A RCC na diocese: as notícias do site da diocese que falam da Renovação Carismática.
  const rccSantos: MateriaExterna[] = (await noticiasSiteSantos("carismática", 6).catch(() => [])).map((n) => ({
    id: `rcc-${n.id}`,
    slug: "",
    title: n.title,
    summary: n.summary,
    body: [],
    image: n.image,
    link: n.href,
    source: "RCC na Diocese de Santos",
    editoria: "litoral",
    tags: ["litoral"],
    isEvent: false,
    date: n.date,
    author: null,
    externo: true,
  }));
  // Publicações do Instagram da diocese (com a foto salva no portal): costumam ser mais novas que o site.
  const doInstagram: MateriaExterna[] = NOTICIAS_INSTAGRAM_SANTOS.map((n) => ({
    id: n.id,
    slug: "",
    title: n.title,
    summary: n.summary,
    body: [],
    image: fotoDoPost(n.u),
    link: n.u,
    source: "Diocese de Santos",
    editoria: "litoral",
    tags: ["litoral"],
    isEvent: false,
    date: new Date(n.date).toISOString(),
    author: null,
    externo: true,
  }));
  return (
    <PaginaConexao
      selo="Conexão Santos"
      intro="A Diocese de Santos, o Vaticano e a CNBB em destaque, e também a Renovação Carismática e o Santuário de Aparecida."
      secoes={SECOES}
      manchetePrimeiro="diocese-de-santos"
      lojaDepoisDe="cnbb"
      extras={[...doInstagram, ...doSite, ...rccSantos]}
    />
  );
}
