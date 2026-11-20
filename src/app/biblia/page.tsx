import type { Metadata } from "next";
import { BibleApp } from "@/components/biblia/BibleApp";
import { VerseOfDay } from "@/components/biblia/VerseOfDay";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Bíblia Sagrada católica online",
  description: "Leia a Bíblia Sagrada católica completa, com os 73 livros: escolha o livro e o capítulo, ajuste a letra e compartilhe versículos no WhatsApp.",
  alternates: { canonical: "/biblia" },
};

export default function BibliaPage() {
  return (
    <main className="max-w-site pt-6 md:pt-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_420px] lg:items-start">
        <PageHeader selo="Formação"
          title="Bíblia Sagrada"
          intro="Os 73 livros da Bíblia católica. Toque em um versículo para copiar ou compartilhar; o portal lembra onde você parou."
          color="var(--lit)"
        />
        <VerseOfDay tone="dark" />
      </div>
      <div className="mt-8">
        <BibleApp />
      </div>
      <p className="mt-12 text-xs text-[var(--tinta-3)]">
        Texto bíblico: tradução Ave-Maria, a partir do projeto aberto bibliaAveMariaJSON.
      </p>
    </main>
  );
}
