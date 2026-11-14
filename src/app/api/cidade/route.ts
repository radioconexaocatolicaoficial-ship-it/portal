import { cacheLife } from "next/cache";
import type { NextRequest } from "next/server";
import { SITE } from "@/lib/site";

/**
 * Cidade e bairro a partir das coordenadas (OpenStreetMap/Nominatim).
 * Feito no servidor para respeitar a política de uso do Nominatim: identificação do portal
 * e cache por região (coordenadas arredondadas em ~100 m), então a mesma área não é consultada de novo.
 */
async function buscarCidade(lat: number, lon: number): Promise<{ cidade: string | null; uf: string | null; bairro: string | null }> {
  "use cache";
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=16&accept-language=pt`, {
      headers: { "User-Agent": `conexaocatolica-portal/1.0 (+${SITE.url})` },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const d = await res.json();
    const a = d?.address ?? {};
    const cidade: string | null = a.city || a.town || a.village || a.municipality || a.county || null;
    const uf: string | null = (a["ISO3166-2-lvl4"] as string | undefined)?.split("-")[1] ?? null;
    const bairro: string | null = a.suburb || a.neighbourhood || a.quarter || a.city_district || null;
    if (!cidade) throw new Error("sem cidade");
    cacheLife({ stale: 86400, revalidate: 86400 * 30, expire: 86400 * 90 });
    return { cidade, uf, bairro: bairro && bairro !== cidade ? bairro : null };
  } catch {
    cacheLife({ stale: 60, revalidate: 300, expire: 600 });
    return { cidade: null, uf: null, bairro: null };
  }
}

export async function GET(request: NextRequest) {
  const lat = Number(request.nextUrl.searchParams.get("lat"));
  const lon = Number(request.nextUrl.searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ cidade: null, uf: null }, { status: 400 });
  }
  const r = await buscarCidade(Math.round(lat * 1000) / 1000, Math.round(lon * 1000) / 1000);
  return Response.json(r, { headers: { "Cache-Control": "public, s-maxage=86400" } });
}
