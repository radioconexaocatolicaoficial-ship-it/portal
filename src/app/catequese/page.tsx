import type { Metadata } from "next";
import { PaginaFormacao } from "@/components/formacao/PaginaFormacao";
import { metaDe } from "@/lib/seo-paginas";

export const metadata: Metadata = metaDe("/catequese");

/** Formação › aba catequese (src/components/formacao/PaginaFormacao.tsx). */
export default function PaginaCatequese() {
  return <PaginaFormacao aba="catequese" />;
}
