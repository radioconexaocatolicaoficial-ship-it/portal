import { connection } from "next/server";
import { livesPorSecao } from "@/lib/aovivo-canais";

/** Missas ao vivo agora, por seção da Conexão Notícias (a página pergunta a cada 2 minutos). */
export async function GET() {
  await connection(); // sempre a situação de agora, nunca a do momento do build
  const lives = await livesPorSecao();
  return Response.json(lives, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=60" } });
}
