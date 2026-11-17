import { cacheLife } from "next/cache";
import type { NextRequest } from "next/server";
import { SITE } from "@/lib/site";

/**
 * Rodoviárias mais próximas das coordenadas, em qualquer lugar do mundo (OpenStreetMap, pelo buscador Photon).
 * Várias buscas em português, inglês e espanhol, filtradas por distância e sem repetir o mesmo terminal.
 */
export type Rodoviaria = { nome: string; cidade: string | null; uf: string | null; pais: string | null; endereco: string | null; lat: number; lon: number; km: number };

const TERMOS = ["terminal rodoviário", "rodoviária", "bus station", "estación de autobuses", "terminal terrestre"];

function km(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const r = Math.PI / 180;
  const s = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(s));
}

type Feature = { geometry: { coordinates: [number, number] }; properties: Record<string, string | undefined> };

async function buscar(lat: number, lon: number): Promise<Rodoviaria[]> {
  "use cache";
  const respostas = await Promise.allSettled(
    TERMOS.map(async (q) => {
      const u = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=${lat}&lon=${lon}&limit=15&osm_tag=amenity:bus_station`;
      const res = await fetch(u, { headers: { "User-Agent": `conexaocatolica-portal/1.0 (+${SITE.url})` }, signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return ((await res.json()).features ?? []) as Feature[];
    }),
  );
  const todas = respostas.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  if (!todas.length && respostas.every((r) => r.status === "rejected")) {
    cacheLife({ stale: 30, revalidate: 60, expire: 120 });
    return [];
  }
  const lista: Rodoviaria[] = [];
  for (const f of todas) {
    const p = f.properties;
    if (!p.name) continue;
    const [lo, la] = f.geometry.coordinates;
    const d = km({ lat, lon }, { lat: la, lon: lo });
    if (d > 150) continue;
    // O mesmo terminal pode vir mapeado como ponto e como área: fica um só.
    if (lista.some((x) => km(x, { lat: la, lon: lo }) < 0.4 || (x.nome === p.name && x.cidade === (p.city ?? null)))) continue;
    const rua = [p.street, p.housenumber].filter(Boolean).join(", ");
    lista.push({
      nome: p.name,
      cidade: p.city ?? p.county ?? null,
      uf: p.state ?? null,
      pais: p.country ?? null,
      endereco: rua || p.district || null,
      lat: la,
      lon: lo,
      km: Math.round(d * 10) / 10,
    });
  }
  lista.sort((a, b) => a.km - b.km);
  cacheLife({ stale: 86400, revalidate: 86400 * 7, expire: 86400 * 30 });
  return lista.slice(0, 8);
}

export async function GET(request: NextRequest) {
  const lat = Number(request.nextUrl.searchParams.get("lat"));
  const lon = Number(request.nextUrl.searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ rodoviarias: [] }, { status: 400 });
  }
  // Coordenadas arredondadas em ~1 km: a mesma área reaproveita a busca.
  const rodoviarias = await buscar(Math.round(lat * 100) / 100, Math.round(lon * 100) / 100);
  return Response.json({ rodoviarias }, { headers: { "Cache-Control": "public, s-maxage=86400" } });
}
