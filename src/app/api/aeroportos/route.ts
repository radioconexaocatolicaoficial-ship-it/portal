import { cacheLife } from "next/cache";
import type { NextRequest } from "next/server";
import AEROPORTOS from "@/lib/aeroportos.json";

/**
 * Aeroportos com voos comerciais mais próximos das coordenadas (base OurAirports),
 * com a condição meteorológica atual de cada um (METAR do aviationweather.gov),
 * que indica quando pousos e decolagens tendem a atrasar.
 */
type Linha = [iata: string, icao: string, nome: string, cidade: string, pais: string, lat: number, lon: number, grande: boolean];

export type Metar = {
  categoria: "VFR" | "MVFR" | "IFR" | "LIFR" | null;
  temp: number | null;
  vento: number | null;
  rajada: number | null;
  visibilidade: string | null;
  fenomeno: string | null;
  bruto: string;
  hora: number | null;
};
export type Aeroporto = { iata: string; icao: string; nome: string; cidade: string; pais: string; lat: number; lon: number; km: number; grande: boolean; metar: Metar | null };

function km(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const r = Math.PI / 180;
  const s = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(s));
}

async function buscarMetar(icaos: string[]): Promise<Record<string, Metar>> {
  "use cache";
  try {
    const res = await fetch(`https://aviationweather.gov/api/data/metar?ids=${icaos.join(",")}&format=json`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const lista = (await res.json()) as Array<Record<string, unknown>>;
    const out: Record<string, Metar> = {};
    for (const m of lista) {
      const cat = m.fltCat as string | undefined;
      out[m.icaoId as string] = {
        categoria: cat === "VFR" || cat === "MVFR" || cat === "IFR" || cat === "LIFR" ? cat : null,
        temp: typeof m.temp === "number" ? m.temp : null,
        vento: typeof m.wspd === "number" ? m.wspd : null,
        rajada: typeof m.wgst === "number" ? m.wgst : null,
        visibilidade: m.visib != null ? String(m.visib) : null,
        fenomeno: typeof m.wxString === "string" ? m.wxString : null,
        bruto: String(m.rawOb ?? ""),
        hora: typeof m.obsTime === "number" ? m.obsTime : null,
      };
    }
    cacheLife({ stale: 300, revalidate: 600, expire: 1800 });
    return out;
  } catch {
    cacheLife({ stale: 30, revalidate: 60, expire: 120 });
    return {};
  }
}

export async function GET(request: NextRequest) {
  const lat = Number(request.nextUrl.searchParams.get("lat"));
  const lon = Number(request.nextUrl.searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ aeroportos: [] }, { status: 400 });
  }
  const aqui = { lat, lon };
  const perto = (AEROPORTOS as Linha[])
    .map(([iata, icao, nome, cidade, pais, la, lo, grande]) => ({ iata, icao, nome, cidade, pais, lat: la, lon: lo, grande, km: Math.round(km(aqui, { lat: la, lon: lo })) }))
    .sort((a, b) => a.km - b.km);
  // Os 5 mais próximos num raio de 400 km; se não houver nenhum, os 3 mais próximos onde estiverem.
  const escolhidos = perto.filter((a) => a.km <= 400).slice(0, 5);
  const lista = escolhidos.length ? escolhidos : perto.slice(0, 3);
  const metar = await buscarMetar(lista.map((a) => a.icao).sort());
  const aeroportos: Aeroporto[] = lista.map((a) => ({ ...a, metar: metar[a.icao] ?? null }));
  return Response.json({ aeroportos }, { headers: { "Cache-Control": "public, s-maxage=300" } });
}
