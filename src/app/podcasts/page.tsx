import type { Metadata } from "next";
import { PaginaFormacao } from "@/components/formacao/PaginaFormacao";
import { metaDe } from "@/lib/seo-paginas";

export const metadata: Metadata = metaDe("/podcasts");

/** Formação › aba podcasts (src/components/formacao/PaginaFormacao.tsx). */
export default function PaginaPodcasts() {
  return <PaginaFormacao aba="podcasts" />;
}
