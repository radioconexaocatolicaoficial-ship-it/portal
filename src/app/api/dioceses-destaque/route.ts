import type { NextRequest } from "next/server";
import { maisProximas } from "@/lib/dioceses";
import { montarDiocese, PADRAO } from "@/lib/dioceses-destaque";

/** À esquerda a diocese da cidade do aparelho; à direita a diocese mais próxima depois dela. */
export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const lat = Number(p.get("lat"));
  const lon = Number(p.get("lon"));
  let pares: { id: string; km: number | null }[];
  if (p.has("lat") && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
    const uf = p.get("uf") ?? undefined;
    const lista = maisProximas(lat, lon, 1, p.get("iso") ?? (uf ? "BR" : undefined), p.get("cidade") ?? undefined, uf);
    pares = lista.map((d) => ({ id: d.id, km: d.km }));
  } else {
    pares = PADRAO.slice(0, 1).map((id) => ({ id, km: null }));
  }
  const dioceses = (await Promise.all(pares.map((x) => montarDiocese(x.id, x.km)))).filter((d) => d !== null);
  return Response.json({ dioceses }, { headers: { "Cache-Control": "public, max-age=600, s-maxage=86400" } });
}
