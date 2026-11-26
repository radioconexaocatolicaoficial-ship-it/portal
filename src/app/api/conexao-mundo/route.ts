import { gradeConexaoMundo } from "@/lib/conexao-mundo";

/** Destaque da capa e notícias recentes do Vatican News, para a Conexão Mundo se atualizar sozinha. */
export async function GET() {
  const grade = await gradeConexaoMundo();
  return Response.json(grade, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } });
}
