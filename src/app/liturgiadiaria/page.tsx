import type { Metadata } from "next";
import { PaginaFormacao } from "@/components/formacao/PaginaFormacao";
import { metaDe } from "@/lib/seo-paginas";

export const metadata: Metadata = metaDe("/liturgiadiaria");

/** Formação › aba liturgia-do-dia (src/components/formacao/PaginaFormacao.tsx). */
export default function PaginaLiturgiadiaria() {
  return <PaginaFormacao aba="liturgia-do-dia" />;
}
