import { lerDados } from "@/lib/baixada-dados";

/** O que a página Baixada Santista mostra: só avisos publicados, formulários e enquetes ativos. */
export async function GET() {
  const d = await lerDados();
  return Response.json(
    {
      avisos: d.avisos.filter((a) => a.publicado),
      formularios: d.formularios.filter((f) => f.ativo),
      enquetes: d.enquetes.filter((e) => e.ativa),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
