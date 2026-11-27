import type { NextRequest } from "next/server";
import { COOKIE, sessaoValida } from "@/lib/baixada-dados";
import { lerProgramacao, salvarProgramacao } from "@/lib/programacao-dados";

/**
 * Programação da rádio.
 * GET (público, também lido pelo site da rádio e pelo app): a programação em vigor.
 * POST (só com o login do painel): salva a programação editada em /admin/programacao.
 */
export async function GET() {
  return Response.json({ programacao: await lerProgramacao() }, { headers: { "Cache-Control": "public, max-age=60" } });
}

export async function POST(request: NextRequest) {
  if (!(await sessaoValida(request.cookies.get(COOKIE)?.value))) {
    return Response.json({ erro: "Entre com a senha do painel." }, { status: 401 });
  }
  const corpo = (await request.json().catch(() => ({}))) as { programacao?: unknown };
  try {
    const programacao = await salvarProgramacao(corpo.programacao);
    return Response.json({ ok: true, programacao }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return Response.json({ erro: e instanceof Error ? e.message : "Não foi possível salvar." }, { status: 400 });
  }
}
