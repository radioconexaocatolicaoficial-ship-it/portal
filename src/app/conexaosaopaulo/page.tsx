import type { Metadata } from "next";
import { metaDe } from "@/lib/seo-paginas";
import { PaginaConexao, type SecaoConexao } from "@/components/news/PaginaConexao";
import type { Article } from "@/lib/news";

export const metadata: Metadata = metaDe("/conexaosaopaulo");

const SECOES: SecaoConexao[] = [
  { id: "cnbb", eyebrow: "Igreja no Brasil", titulo: "CNBB", fontes: ["CNBB"], site: "https://www.cnbb.org.br/", rotuloSite: "Site da CNBB" },
  { id: "rcc", eyebrow: "Movimentos", titulo: "Renovação Carismática", fontes: ["RCC Brasil"], site: "https://rccbrasil.org.br/", rotuloSite: "Site da RCC Brasil" },
  {
    id: "cancao-nova",
    eyebrow: "Em São Paulo",
    titulo: "Canção Nova São Paulo",
    fontes: ["Canção Nova São Paulo"],
    site: "https://saopaulo.cancaonova.com/",
    rotuloSite: "Site da Canção Nova SP",
    // Sempre as notícias mais recentes (feed de artigos do site) e nunca eventos que já passaram
    semEventosPassados: true,
  },
  { id: "aparecida", eyebrow: "Santuário Nacional", titulo: "Aparecida", fontes: ["A12 Aparecida"], site: "https://www.a12.com/", rotuloSite: "Portal A12" },
  {
    id: "musica",
    eyebrow: "Música católica",
    titulo: "Lançamentos e novidades",
    fontes: ["Canção Nova Música"],
    site: "https://musica.cancaonova.com/",
    rotuloSite: "Canção Nova Música",
  },
];

// Na música, lançamentos (álbuns, clipes, projetos) vêm antes das aulas "Aprenda a cantar o Salmo".
function ajustar(id: string, lista: Article[]) {
  if (id !== "musica") return lista;
  const aula = (a: Article) => /aprenda a cantar|^salmo/i.test(a.title);
  return [...lista.filter((a) => !aula(a)), ...lista.filter(aula)];
}

/** Conexão São Paulo › Notícias. */
export default function NoticiasSaoPaulo() {
  return (
    <PaginaConexao
      selo="Conexão São Paulo"
      intro="CNBB, Renovação Carismática, Canção Nova São Paulo, Santuário de Aparecida e as novidades da música católica."
      secoes={SECOES}
      lojaDepoisDe="cancao-nova"
      ajustar={ajustar}
    />
  );
}
