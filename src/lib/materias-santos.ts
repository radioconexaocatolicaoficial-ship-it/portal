import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";
import type { MateriaExterna } from "@/components/news/PaginaConexao";
import { NOTICIAS_INSTAGRAM_SANTOS, noticiasSiteSantos } from "@/lib/conexao-santos";
import { codigoDoPost } from "@/lib/conexao-sp";

/** Foto salva do post do Instagram da diocese (public/conexao-santos/<código>.jpg), se existir. */
function fotoDoPost(u: string): string | null {
  const codigo = codigoDoPost(u);
  if (!codigo) return null;
  for (const ext of ["webp", "jpg", "jpeg", "png"]) if (existsSync(path.join(process.cwd(), "public", "conexao-santos", `${codigo}.${ext}`))) return `/conexao-santos/${codigo}.${ext}`;
  return null;
}

/** Diocese de Santos: Instagram (mais novo), site da diocese (o feed atrasa) e as notícias da RCC na diocese. */
export async function materiasSantos(): Promise<MateriaExterna[]> {
  const [site, rcc] = await Promise.all([noticiasSiteSantos().catch(() => []), noticiasSiteSantos("carismática", 6).catch(() => [])]);
  const base = { slug: "", body: [], editoria: "litoral", tags: ["litoral"], isEvent: false, author: null, externo: true as const };
  return [
    ...NOTICIAS_INSTAGRAM_SANTOS.map((n) => ({ ...base, id: n.id, title: n.title, summary: n.summary, image: fotoDoPost(n.u), link: n.u, source: "Diocese de Santos", date: new Date(n.date).toISOString() })),
    ...site.map((n) => ({ ...base, id: `site-${n.id}`, title: n.title, summary: n.summary, image: n.image, link: n.href, source: "Diocese de Santos", date: n.date })),
    ...rcc.map((n) => ({ ...base, id: `rcc-${n.id}`, title: n.title, summary: n.summary, image: n.image, link: n.href, source: "RCC na Diocese de Santos", date: n.date })),
  ];
}
