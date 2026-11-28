import type { Metadata } from "next";
import { metaDe } from "@/lib/seo-paginas";
import { PaginaConexao, type SecaoConexao } from "@/components/news/PaginaConexao";
import { materiasSantos } from "@/lib/materias-santos";

export const metadata: Metadata = metaDe("/conexaosantos");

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
  return (
    <PaginaConexao
      selo="Conexão Santos"
      intro="A Diocese de Santos, o Vaticano e a CNBB em destaque, e também a Renovação Carismática e o Santuário de Aparecida."
      secoes={SECOES}
      manchetePrimeiro="diocese-de-santos"
      lojaDepoisDe="cnbb"
      extras={await materiasSantos()}
    />
  );
}
