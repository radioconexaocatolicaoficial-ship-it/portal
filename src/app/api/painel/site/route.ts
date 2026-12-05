import type { NextRequest } from "next/server";
import { COOKIE, sessaoValida } from "@/lib/baixada-dados";
import { lerSite, salvarRascunho, salvarSite } from "@/lib/editor/site-dados";

/**
 * Conteúdo editável do portal (painel /admin).
 * GET: o conteúdo em vigor. POST (só com o login do painel): publica o conteúdo editado;
 * com ?rascunho=1 só guarda o rascunho, que a prévia do painel (/admin/previa) mostra.
 */
export async function GET() {
  return Response.json(await lerSite(), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  if (!(await sessaoValida(request.cookies.get(COOKIE)?.value))) {
    return Response.json({ erro: "Entre com a senha do painel." }, { status: 401 });
  }
  const corpo = await request.json().catch(() => null);
  if (request.nextUrl.searchParams.get("rascunho")) {
    await salvarRascunho(corpo);
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  }
  try {
    return Response.json({ ok: true, site: await salvarSite(corpo) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return Response.json({ erro: e instanceof Error ? e.message : "Não foi possível publicar." }, { status: 400 });
  }
}
