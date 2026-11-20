import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { EspacoLiturgico } from "@/components/liturgico/EspacoLiturgico";

export const metadata: Metadata = {
  title: "Espaço Litúrgico: leituras da missa, lecionário e formação do leitor",
  description:
    "Para leitores, salmistas e comentaristas: as leituras e antífonas de cada dia, a página como no Lecionário, formação para proclamar a Palavra e os materiais da paróquia.",
  alternates: { canonical: "/espaco-liturgico" },
};

export default function EspacoLiturgicoPage() {
  return (
    <main className="max-w-site pt-8">
      <PageHeader selo="Formação"
        title="Espaço Litúrgico"
        intro="Para quem serve na Liturgia da Palavra: as leituras de cada dia, como elas aparecem no Lecionário, formação para o leitor e os materiais da sua paróquia."
        color="var(--lit)"
      />
      <div className="mt-6">
        <EspacoLiturgico />
      </div>
    </main>
  );
}
