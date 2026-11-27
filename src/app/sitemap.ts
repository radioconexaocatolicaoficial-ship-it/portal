import type { MetadataRoute } from "next";
import { articleHref, EDITORIAS, getAllNews } from "@/lib/news";
import { PODCASTS } from "@/lib/podcasts";
import { SITE } from "@/lib/site";
import { editoriaHref } from "@/lib/rotas";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const news = await getAllNews();
  const url = (p: string) => `${SITE.url}${p}`;
  const agora = new Date();
  const fixed: MetadataRoute.Sitemap = (
    [
    { url: url("/"), changeFrequency: "hourly", priority: 1 },
    { url: url("/noticias"), changeFrequency: "hourly", priority: 0.9 },
    { url: url("/eventos"), changeFrequency: "daily", priority: 0.8 },
    { url: url("/radio"), changeFrequency: "weekly", priority: 0.8 },
    { url: url("/radio/sao-paulo"), changeFrequency: "daily", priority: 0.9 },
    { url: url("/liturgia"), changeFrequency: "daily", priority: 0.8 },
    { url: url("/podcasts"), changeFrequency: "daily", priority: 0.7 },
    { url: url("/biblia"), changeFrequency: "monthly", priority: 0.8 },
    { url: url("/biblia/app"), changeFrequency: "monthly", priority: 0.8 },
    { url: url("/loja"), changeFrequency: "weekly", priority: 0.7 },
    { url: url("/dioceses"), changeFrequency: "daily", priority: 0.8 },
    { url: url("/missas"), changeFrequency: "daily", priority: 0.8 },
    { url: url("/musicos"), changeFrequency: "daily", priority: 0.8 },
    { url: url("/catequese"), changeFrequency: "weekly", priority: 0.7 },
    { url: url("/pastorais"), changeFrequency: "weekly", priority: 0.7 },
    { url: url("/formacao"), changeFrequency: "weekly", priority: 0.7 },
    ...["/liturgiadiaria", "/bibliacatolica", "/missascatedrais", "/formacaomusicos"].map((p) => ({ url: url(p), changeFrequency: "daily" as const, priority: 0.7 })),
    { url: url("/terco"), changeFrequency: "daily", priority: 0.8 },
    ] as MetadataRoute.Sitemap
  ).map((e) => ({ ...e, lastModified: agora }));
  return [
    ...fixed,
    ...EDITORIAS.map((e) => ({ url: url(editoriaHref(e.slug)), changeFrequency: "hourly" as const, priority: 0.7 })),
    ...PODCASTS.map((p) => ({ url: url(`/podcasts/${p.slug}`), changeFrequency: "weekly" as const, priority: 0.5 })),
    ...news.map((a) => ({ url: url(articleHref(a)), lastModified: a.date, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
