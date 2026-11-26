import type { Metadata } from "next";
import { PaginaFormacao } from "@/components/formacao/PaginaFormacao";
import { metaDe } from "@/lib/seo-paginas";

export const metadata: Metadata = metaDe("/formacaomusicos");

/** Formação › aba formacao-musicos (src/components/formacao/PaginaFormacao.tsx). */
export default function PaginaFormacaomusicos() {
  return <PaginaFormacao aba="formacao-musicos" />;
}
