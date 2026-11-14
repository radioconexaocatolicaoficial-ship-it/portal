import type { NextRequest } from "next/server";
import { articleHref, getAllNews } from "@/lib/news";

/** Últimas manchetes (opcionalmente de uma editoria), usadas pelo aviso de "notícias novas". */
export async function GET(request: NextRequest) {
  const editoria = request.nextUrl.searchParams.get("editoria");
  const news = (await getAllNews()).filter((a) => !editoria || a.tags.includes(editoria));
  return Response.json(
    { items: news.slice(0, 30).map((a) => ({ id: a.id, title: a.title, href: articleHref(a), date: a.date, source: a.source })) },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=240" } },
  );
}
