import type { Metadata } from "next";
import { PaginaFormacao } from "@/components/formacao/PaginaFormacao";
import { metaDe } from "@/lib/seo-paginas";

export const metadata: Metadata = metaDe("/formacao");

/** Formação (src/components/formacao/PaginaFormacao.tsx). */
export default function FormacaoPage() {
  return <PaginaFormacao />;
}
