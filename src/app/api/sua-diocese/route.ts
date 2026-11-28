import type { NextRequest } from "next/server";
import { montarSuaDiocese } from "@/lib/sua-diocese";

/** Notícias da diocese de um ponto (lat/lon com 2 casas: ~1 km, o bastante e reaproveita o cache entre vizinhos). */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const lat = Number(Number(q.get("lat")).toFixed(2));
  const lon = Number(Number(q.get("lon")).toFixed(2));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return Response.json({ erro: "local inválido" }, { status: 400 });
  const cidade = q.get("cidade")?.slice(0, 80) || undefined;
  const uf = q.get("uf")?.slice(0, 4) || undefined;
  const dados = await montarSuaDiocese(lat, lon, cidade, uf);
  return Response.json(dados, { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" } });
}
