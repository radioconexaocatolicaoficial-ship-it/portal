import type { Metadata } from "next";
import { PaginaFormacao } from "@/components/formacao/PaginaFormacao";
import { metaDe } from "@/lib/seo-paginas";

export const metadata: Metadata = metaDe("/missascatedrais");

/** Formação › aba missas (src/components/formacao/PaginaFormacao.tsx). */
export default function PaginaMissascatedrais() {
  return <PaginaFormacao aba="missas" />;
}
