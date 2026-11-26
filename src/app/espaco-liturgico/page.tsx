import type { Metadata } from "next";
import { metaDe } from "@/lib/seo-paginas";
import { EspacoLiturgico } from "@/components/liturgico/EspacoLiturgico";
import { PaginaHero } from "@/components/PaginaHero";
import "../home.css";

export const metadata: Metadata = metaDe("/espaco-liturgico");

export default function EspacoLiturgicoPage() {
  return (
    <main className="nd-home pt-0">
      <PaginaHero
        selo="Formação"
        titulo="Espaço Litúrgico"
        intro="Para quem serve na Liturgia da Palavra: as leituras de cada dia, o santo e a homilia do dia, como tudo aparece no Lecionário e a formação do leitor."
      />
      <EspacoLiturgico />
    </main>
  );
}
