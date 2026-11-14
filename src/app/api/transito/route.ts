import { getTransitoCet } from "@/lib/transito";

/** Lentidão na cidade de São Paulo (CET), para o quadro de trânsito. */
export async function GET() {
  const dados = await getTransitoCet();
  return Response.json(dados, { headers: { "Cache-Control": "public, s-maxage=90, stale-while-revalidate=180" } });
}
