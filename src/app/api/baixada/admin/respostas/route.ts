import type { NextRequest } from "next/server";
import { COOKIE, lerDados, lerRespostas, sessaoValida } from "@/lib/baixada-dados";

/** Respostas de um formulário, em JSON ou em planilha (CSV, abre no Excel). */
export async function GET(request: NextRequest) {
  if (!(await sessaoValida(request.cookies.get(COOKIE)?.value))) return Response.json({ erro: "Entre com a senha do painel." }, { status: 401 });
  const id = request.nextUrl.searchParams.get("form") ?? "";
  const respostas = await lerRespostas(id);
  if (request.nextUrl.searchParams.get("formato") !== "csv") return Response.json({ respostas }, { headers: { "Cache-Control": "no-store" } });

  const f = (await lerDados()).formularios.find((x) => x.id === id);
  const colunas = ["em", ...(f?.campos.map((c) => c.rotulo) ?? Object.keys(respostas[0] ?? {}).filter((k) => k !== "em"))];
  const cel = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = "﻿" + [colunas.map(cel).join(";"), ...respostas.map((r) => colunas.map((c) => cel(r[c])).join(";"))].join("\r\n");
  const nome = (f?.titulo ?? "respostas").normalize("NFD").replace(/[^\w]+/g, "-");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${nome}.csv"`, "Cache-Control": "no-store" } });
}
