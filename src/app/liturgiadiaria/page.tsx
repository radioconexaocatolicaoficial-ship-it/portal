import type { Metadata } from "next";
import { PaginaFormacao } from "@/components/formacao/PaginaFormacao";
import { metaDe } from "@/lib/seo-paginas";

// Mesmo assunto da /liturgia: a página fica, mas o Google indexa a /liturgia (canônica), sem disputa entre as duas.
export const metadata: Metadata = metaDe("/liturgiadiaria", { alternates: { canonical: "/liturgia" } });

/** Formação › aba liturgia-do-dia (src/components/formacao/PaginaFormacao.tsx). */
export default function PaginaLiturgiadiaria() {
  return <PaginaFormacao aba="liturgia-do-dia" />;
}
