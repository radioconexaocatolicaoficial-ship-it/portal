import type { Metadata } from "next";
import { FormacaoGrid } from "@/components/formacao/FormacaoGrid";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Formação: liturgia, catequese, Bíblia e missas",
  description: "Liturgia diária, catequese, podcasts, Espaço do Músico, horários de missas, pastorais, calendário litúrgico e Bíblia Sagrada, num só lugar.",
  alternates: { canonical: "/formacao" },
};

export default function FormacaoPage() {
  return (
    <main className="max-w-site pt-8 pb-12">
      <PageHeader selo="Conexão Católica"
        title="Formação"
        intro="Para rezar, estudar e servir: a liturgia de cada dia, a catequese, a Bíblia, os cantos da missa e os horários das paróquias."
        color="var(--blue-600)"
      />
      <section aria-label="Áreas de formação" className="mt-8">
        <FormacaoGrid titulo="h2" />
      </section>
    </main>
  );
}
