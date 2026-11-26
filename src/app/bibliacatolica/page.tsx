import type { Metadata } from "next";
import { PaginaFormacao } from "@/components/formacao/PaginaFormacao";
import { metaDe } from "@/lib/seo-paginas";

export const metadata: Metadata = metaDe("/bibliacatolica");

/** Formação › aba biblia (src/components/formacao/PaginaFormacao.tsx). */
export default function PaginaBibliacatolica() {
  return <PaginaFormacao aba="biblia" />;
}
