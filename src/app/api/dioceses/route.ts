import type { NextRequest } from "next/server";
import { buscar, doPais, estados, maisProximas, paises, UF_POR_ESTADO } from "@/lib/dioceses";

type Lugar = { nome: string; detalhe: string; lat: number; lon: number; iso: string | null; uf: string | null };

/** Cidades e municípios do mundo pelo nome (OpenStreetMap, via Photon). */
const TIPOS_LUGAR = new Set(["city", "town", "village", "municipality", "hamlet", "suburb", "borough", "quarter", "province", "state", "county", "district", "administrative", "region"]);

/** Cidades e municípios do mundo pelo nome (OpenStreetMap, via Photon). */
async function geocodificar(texto: string): Promise<Lugar[]> {
  const url = `https://photon.komoot.io/api/?${new URLSearchParams({ q: texto, limit: "15", lang: "default" })}`;
  const r = await fetch(url, { headers: { "User-Agent": "conexaocatolica.com (dioceses)" }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) return [];
  const d = (await r.json()) as { features?: { geometry: { coordinates: [number, number] }; properties: Record<string, string> }[] };
  const vistos = new Set<string>();
  const lugares: Lugar[] = [];
  for (const f of d.features ?? []) {
    const p = f.properties;
    const nome = p.name;
    if (!nome || !["place", "boundary"].includes(p.osm_key) || !TIPOS_LUGAR.has(p.osm_value)) continue;
    const detalhe = [p.state, p.country].filter(Boolean).join(", ");
    const chave = `${nome}|${detalhe}`;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    const iso = p.countrycode?.toUpperCase() ?? null;
    const estado = (p.state ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    lugares.push({ nome, detalhe, lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0], iso, uf: iso === "BR" ? (UF_POR_ESTADO[estado] ?? null) : null });
  }
  return lugares.slice(0, 6);
}

const json = (body: unknown, cache = "public, max-age=300, s-maxage=86400") => Response.json(body, { headers: { "Cache-Control": cache } });

export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;

  const lat = Number(p.get("lat"));
  const lon = Number(p.get("lon"));
  if (p.has("lat") && Number.isFinite(lat) && Number.isFinite(lon)) {
    const n = Math.min(24, Math.max(1, Number(p.get("n")) || 8));
    return json({ dioceses: maisProximas(lat, lon, n, p.get("iso") ?? undefined, p.get("cidade") ?? undefined, p.get("uf") ?? undefined) }, "public, max-age=600");
  }

  const local = p.get("local")?.trim();
  if (local) {
    try {
      const lugares = await geocodificar(local.slice(0, 120));
      const l = lugares[0];
      // As dioceses não atravessam fronteiras: procura só no país do lugar encontrado.
      const dioceses = l ? maisProximas(l.lat, l.lon, 8, l.iso ?? undefined, l.nome, l.uf ?? undefined) : [];
      return json({ lugares, dioceses });
    } catch {
      return json({ lugares: [], dioceses: [], erro: "A busca de cidades não respondeu agora. Tente de novo em instantes." }, "no-store");
    }
  }

  const q = p.get("q")?.trim();
  if (q) return json({ dioceses: buscar(q.slice(0, 80)) });

  const iso = p.get("pais")?.toUpperCase();
  if (iso) {
    const estado = p.get("estado") ?? undefined;
    return json({ estados: estados(iso), dioceses: doPais(iso, estado) });
  }

  return json({ paises: paises() });
}
