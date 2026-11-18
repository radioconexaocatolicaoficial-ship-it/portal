import type { NextRequest } from "next/server";
import { guardarResposta, lerDados } from "@/lib/baixada-dados";

const ultimo = new Map<string, number>();

/** Recebe a resposta de um formulário publicado na página Baixada Santista. */
export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "?";
  if (Date.now() - (ultimo.get(ip) ?? 0) < 5000) return Response.json({ erro: "Aguarde alguns segundos e envie de novo." }, { status: 429 });

  const { formulario, respostas, site } = (await request.json().catch(() => ({}))) as { formulario?: string; respostas?: Record<string, string>; site?: string };
  // Campo escondido: robôs preenchem, pessoas não.
  if (site) return Response.json({ ok: true });
  const f = (await lerDados()).formularios.find((x) => x.id === formulario && x.ativo);
  if (!f || !respostas) return Response.json({ erro: "Formulário encerrado." }, { status: 404 });

  const limpas: Record<string, string> = {};
  for (const c of f.campos) {
    const v = String(respostas[c.id] ?? "").trim().slice(0, 4000);
    if (c.obrigatorio && !v) return Response.json({ erro: `Preencha: ${c.rotulo}` }, { status: 400 });
    if (v && c.tipo === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return Response.json({ erro: `E-mail inválido em: ${c.rotulo}` }, { status: 400 });
    if (v && c.tipo === "escolha" && !(c.opcoes ?? []).includes(v)) return Response.json({ erro: `Escolha uma opção em: ${c.rotulo}` }, { status: 400 });
    limpas[c.rotulo] = v;
  }
  await guardarResposta(f.id, limpas);
  ultimo.set(ip, Date.now());
  return Response.json({ ok: true });
}
