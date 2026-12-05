import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { PaginaInicial } from "@/components/home/PaginaInicial";
import { COOKIE, sessaoValida } from "@/lib/baixada-dados";
import { lerRascunho, lerSite } from "@/lib/editor/site-dados";

export const metadata: Metadata = {
  title: "Prévia do rascunho",
  robots: { index: false, follow: false },
};

/** Prévia do painel: a página inicial com o rascunho (o que ainda não foi publicado). Só com o login do painel. */
async function Previa() {
  const jar = await cookies();
  if (!(await sessaoValida(jar.get(COOKIE)?.value))) {
    return <p style={{ padding: 40, textAlign: "center" }}>Entre no painel (/admin) para ver a prévia.</p>;
  }
  const site = (await lerRascunho()) ?? (await lerSite());
  return <PaginaInicial site={site} />;
}

export default function PreviaPage() {
  return (
    <Suspense fallback={null}>
      <Previa />
    </Suspense>
  );
}
