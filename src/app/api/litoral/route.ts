import type { NextRequest } from "next/server";
import { eRegiaoLitoral, gradeLitoral } from "@/lib/conexao-litoral";

/** Notícias e eventos das dioceses do litoral: por região, ou as mais perto do ponto (lat/lon com 1 casa, ~10 km). */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const regiao = q.get("regiao") ?? "perto";
  if (!eRegiaoLitoral(regiao)) return Response.json({ erro: "região inválida" }, { status: 400 });
  const lat = Number(Number(q.get("lat")).toFixed(1));
  const lon = Number(Number(q.get("lon")).toFixed(1));
  const temLocal = q.has("lat") && q.has("lon") && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
  const dados = await gradeLitoral(regiao, temLocal ? lat : undefined, temLocal ? lon : undefined);
  return Response.json(dados, { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" } });
}
