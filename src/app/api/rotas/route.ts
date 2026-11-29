import { connection } from "next/server";
import { idsArquivados } from "@/lib/arquivo-noticias";
import { EDITORIAS, getAllNews } from "@/lib/news";
import { getCalendario } from "@/lib/musicas";
import { PODCASTS } from "@/lib/podcasts";

/** Endereços que existem agora, para o proxy responder 404 de verdade e corrigir o slug das notícias. */
export async function GET() {
  // Lida a cada pedido (não no build), com o mesmo cache de notícias das páginas e do sitemap: as listas não se desencontram.
  await connection();
  const [noticias, calendario] = await Promise.all([getAllNews(), getCalendario()]);
  return Response.json(
    {
      noticias: { ...idsArquivados(), ...Object.fromEntries(noticias.map((a) => [a.id, a.slug])) },
      editorias: EDITORIAS.filter((e) => e.slug !== "sao-paulo" && e.slug !== "litoral").map((e) => e.slug),
      podcasts: PODCASTS.map((p) => p.slug),
      dias: [...new Set(calendario.map((c) => c.s))],
    },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
  );
}
