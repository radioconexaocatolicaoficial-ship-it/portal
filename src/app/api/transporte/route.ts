import { connection } from "next/server";
import { getSituacaoMetro } from "@/lib/transporte";

/** Situação das linhas do metrô de São Paulo (fonte oficial), para a barra do topo. */
export async function GET() {
  // Lida na hora do pedido, não no build: o site do Metrô às vezes demora e travava a publicação.
  await connection();
  const dados = await getSituacaoMetro();
  return Response.json(dados, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } });
}
