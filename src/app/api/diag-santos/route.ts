import { getAllNews } from "@/lib/news";
import { getPageMeta } from "@/lib/page-meta";

// Diagnóstico temporário: por que as notícias da Diocese de Santos ficam sem foto no servidor?
const URL_TESTE = "https://www.diocesedesantos.org.br/noticias/presenca-diocesana/noticias/lancamento-do-dicionario-do-papa-francisco";

export async function GET() {
  const inicio = Date.now();
  const meta = await getPageMeta(URL_TESTE).catch((e) => ({ erro: String(e) }));
  const noticias = (await getAllNews()).filter((a) => a.source === "Diocese de Santos");
  return Response.json(
    {
      ms: Date.now() - inicio,
      meta,
      santos: noticias.slice(0, 8).map((a) => ({ titulo: a.title.slice(0, 50), link: a.link, foto: a.image })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
