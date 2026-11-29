import type { MetadataRoute } from "next";
import { articleHref, EDITORIAS, getAllNews } from "@/lib/news";
import { getCalendario } from "@/lib/musicas";
import { PODCASTS } from "@/lib/podcasts";
import { SITE } from "@/lib/site";
import { editoriaHref } from "@/lib/rotas";

/**
 * Só endereços canônicos que respondem 200 e podem ser indexados.
 * lastModified só onde a data é real: a notícia mais recente (capa, listas e editorias) e a data de cada notícia.
 * Fora daqui: /liturgiadiaria (canônica é /liturgia), /busca e /terco/app (noindex), /radio/litoral (redireciona), /admin e as ~5.600 letras de /musicas/* (repertório importado).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [news, calendario] = await Promise.all([getAllNews(), getCalendario().catch(() => [])]);
  const url = (p: string) => `${SITE.url}${p}`;
  const maisRecente = (lista: { date: string }[]) => lista.reduce<string | undefined>((m, a) => (!m || a.date > m ? a.date : m), undefined);
  const ultima = maisRecente(news);

  const comNoticias = ["/", "/noticias", "/conexaonoticias"].map((p) => ({ url: url(p), ...(ultima ? { lastModified: ultima } : {}) }));
  const paginas = [
    "/radio",
    "/radio/sao-paulo",
    "/eventos",
    "/baixada-santista",
    "/liturgia",
    "/biblia/app",
    "/terco",
    "/dioceses",
    "/missas",
    "/missascatedrais",
    "/musicos",
    "/formacaomusicos",
    "/catequese",
    "/pastorais",
    "/formacao",
    "/podcasts",
    "/sobre",
    "/expediente",
    "/contato",
    "/politica-editorial",
    "/politica-de-privacidade",
  ].map((p) => ({ url: url(p) }));

  const editorias = EDITORIAS.filter((e) => !editoriaHref(e.slug).includes("#")).map((e) => {
    const data = maisRecente(news.filter((a) => a.tags.includes(e.slug) || a.editoria === e.slug));
    return { url: url(editoriaHref(e.slug)), ...(data ? { lastModified: data } : {}) };
  });

  return [
    ...comNoticias,
    ...paginas,
    ...editorias,
    ...PODCASTS.map((p) => ({ url: url(`/podcasts/${p.slug}`) })),
    ...[...new Set(calendario.map((c) => c.s))].map((s) => ({ url: url(`/musicas/dia/${s}`) })),
    ...news.map((a) => ({ url: url(articleHref(a)), lastModified: a.date })),
  ];
}
