import type { Metadata } from "next";
import { metaDe } from "@/lib/seo-paginas";
import { PaginaConexao, type SecaoConexao } from "@/components/news/PaginaConexao";
import { agora, extrasConexaoNoticias, misturar } from "@/lib/conexao-noticias";

export const metadata: Metadata = metaDe("/conexaonoticias");

// Todas no mesmo formato: uma matéria grande e 6 cards ao lado (a primeira seção, "Minha diocese", vem da localização).
const SECOES: SecaoConexao[] = [
  {
    id: "conexao-sao-paulo",
    eyebrow: "Notícias e eventos",
    titulo: "Conexão São Paulo",
    // As notícias e os eventos mais novos do Instagram da rádio abrem a seção
    fontes: ["Rádio Conexão Católica", "Agenda da Conexão Católica", "Arquidiocese de São Paulo", "Canção Nova São Paulo", "Agenda de São Paulo"],
    primeiro: ["Rádio Conexão Católica"],
    site: "/conexaosaopaulo",
    rotuloSite: "Mais da Conexão São Paulo",
    destaque: true,
    candidatas: 24,
  },
  {
    id: "conexao-catolica",
    eyebrow: "Rádio e Diocese de São Miguel Paulista",
    titulo: "Conexão Católica",
    fontes: ["Rádio Conexão Católica", "Diocese de São Miguel Paulista", "Agenda da Conexão Católica"],
    site: "https://www.diocesesaomiguel.org.br/",
    rotuloSite: "Site da diocese",
    destaque: true,
    candidatas: 24,
  },
  {
    id: "conexao-litoral",
    eyebrow: "Diocese de Santos",
    titulo: "Conexão Litoral",
    fontes: ["Diocese de Santos", "RCC na Diocese de Santos", "Agenda da Diocese de Santos"],
    destaque: true,
    santos: true,
    candidatas: 24,
  },
  {
    id: "conexao-brasil",
    eyebrow: "Igreja no Brasil",
    titulo: "Conexão Brasil",
    fontes: ["CNBB", "A12 Aparecida", "Canção Nova", "RCC Brasil"],
    site: "https://www.cnbb.org.br/",
    rotuloSite: "Site da CNBB",
    destaque: true,
    candidatas: 28,
  },
  {
    id: "conexao-mundo",
    eyebrow: "Igreja no mundo",
    titulo: "Conexão Mundo",
    fontes: ["Vatican News"],
    site: "https://www.vaticannews.va/pt.html",
    rotuloSite: "Site do Vatican News",
    destaque: true,
  },
];

/** Conexão Notícias: a diocese de quem acessa e as notícias de São Paulo, da rádio, do litoral, do Brasil e do mundo. */
export default async function ConexaoNoticias() {
  const [extras, hoje] = await Promise.all([extrasConexaoNoticias(), agora()]);
  return (
    <PaginaConexao
      selo="Conexão Notícias"
      intro="A sua diocese pela localização, e as notícias e eventos de São Paulo, da Rádio Conexão Católica, do litoral, do Brasil e do mundo."
      secoes={SECOES}
      destaques={false}
      aoVivo
      lojaDepoisDe="conexao-litoral"
      ajustar={(_, lista) => misturar(lista, hoje)}
      extras={extras}
    />
  );
}
