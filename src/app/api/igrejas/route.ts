import { cacheLife } from "next/cache";
import type { NextRequest } from "next/server";
import { fotoPerto } from "@/lib/fotos";
import { igrejasMassTimes } from "@/lib/masstimes";
import type { HorarioMissa } from "@/lib/missas-horarios";
import { SITE } from "@/lib/site";

/** Igreja com horários de missa vinda do MassTimes, no mesmo formato das paróquias do portal. */
export type IgrejaComHorario = {
  nome: string;
  cidade: string;
  bairro: string | null;
  endereco: string | null;
  telefone: string | null;
  lat: number;
  lng: number;
  foto: string | null;
  link: string | null;
  horarios: HorarioMissa[];
  fonte: string;
};

export type IgrejaProxima = { nome: string; lat: number; lon: number; rua: string | null; bairro: string | null; cidade: string | null; km: number; foto: string | null };

// Nomes que indicam igreja católica; o OpenStreetMap quase nunca traz a denominação.
const CATOLICA = /^(igreja cat[oó]lica|par[oó]quia|paroquia|capela|matriz|igreja matriz|catedral|santu[aá]rio|bas[ií]lica|comunidade (nossa|s[aã]o|santa|santo)|igreja (de |do |da )?(nossa senhora|n\.? ?s\.?|s[aã]o|santa|santo|sagrad|imaculad|divino|bom jesus|cristo rei))/i;
const OUTRAS = /evang|batista|assembl|presbit|adventist|quadrangular|universal|congrega[cç][aã]o|metodist|luteran|pentecost|deus [eé] amor|mundial|testemunha|mórmon|mormon|santos dos [uú]ltimos|brasileira|ortodox|anglican|diocese/i;
const BUSCAS = ["paróquia", "igreja", "capela", "matriz"];

function km(a: number, b: number, c: number, d: number) {
  const r = Math.PI / 180;
  const h = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** Igrejas católicas perto de um ponto (OpenStreetMap, via Photon). Cache por região de ~1 km. */
async function igrejasPerto(lat: number, lon: number): Promise<IgrejaProxima[]> {
  "use cache";
  try {
    const respostas = await Promise.all(
      BUSCAS.map(async (q) => {
        const url = `https://photon.komoot.io/api/?${new URLSearchParams({ q, lat: String(lat), lon: String(lon), limit: "50", osm_tag: "amenity:place_of_worship", lang: "default", location_bias_scale: "0.1", zoom: "14" })}`;
        const r = await fetch(url, { headers: { "User-Agent": `conexaocatolica-portal/1.0 (+${SITE.url})` }, signal: AbortSignal.timeout(9000) });
        if (!r.ok) return [];
        const d = (await r.json()) as { features?: { geometry: { coordinates: [number, number] }; properties: Record<string, string> }[] };
        return d.features ?? [];
      }),
    );
    const vistos = new Map<string, IgrejaProxima>();
    for (const f of respostas.flat()) {
      const p = f.properties;
      const nome = p.name?.trim();
      if (!nome || !CATOLICA.test(nome) || OUTRAS.test(nome)) continue;
      const [x, y] = f.geometry.coordinates;
      const dist = km(lat, lon, y, x);
      if (dist > 15) continue;
      const chave = `${p.osm_type}${p.osm_id}`;
      if (!vistos.has(chave)) vistos.set(chave, { nome, lat: y, lon: x, rua: p.street ?? null, bairro: p.district ?? p.locality ?? null, cidade: p.city ?? null, km: dist, foto: null });
    }
    const lista = [...vistos.values()].sort((a, b) => a.km - b.km).slice(0, 24);
    cacheLife({ stale: 86400, revalidate: 86400 * 7, expire: 86400 * 30 });
    return lista;
  } catch {
    cacheLife({ stale: 60, revalidate: 300, expire: 600 });
    return [];
  }
}

export async function GET(request: NextRequest) {
  const lat = Number(request.nextUrl.searchParams.get("lat"));
  const lon = Number(request.nextUrl.searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ igrejas: [] }, { status: 400 });
  }
  // Arredonda (~1 km) para o cache servir a vizinhança inteira; a distância é recalculada a partir do ponto exato.
  const lista = (await igrejasPerto(Math.round(lat * 100) / 100, Math.round(lon * 100) / 100)).map((i) => ({ ...i, km: km(lat, lon, i.lat, i.lon) })).sort((a, b) => a.km - b.km);
  // Foto de cada igreja no Wikimedia Commons (cache de 30 dias por igreja)
  const [igrejas, mt] = await Promise.all([
    Promise.all(lista.map(async (i) => ({ ...i, foto: await fotoPerto(i.lat, i.lon, i.nome) }))),
    igrejasMassTimes(Math.round(lat * 100) / 100, Math.round(lon * 100) / 100, 2),
  ]);
  // Igrejas com horários de missa no MassTimes até 15 km; a foto vem da mesma igreja no mapa, quando houver.
  const comHorario: IgrejaComHorario[] = mt
    .filter((c) => c.horarios.length && km(lat, lon, c.lat, c.lon) <= 15)
    .map((c) => {
      // A mesma igreja no mapa: dá o nome em português (o MassTimes às vezes traz traduzido) e a foto
      const noMapa = igrejas.filter((i) => km(i.lat, i.lon, c.lat, c.lon) < 0.2).sort((x, y) => km(x.lat, x.lon, c.lat, c.lon) - km(y.lat, y.lon, c.lat, c.lon))[0];
      const [ano, mes] = c.atualizado?.split("-") ?? [];
      return {
        nome: noMapa && /^(saint|st\.?|holy|our lady|sanctuary|church|cathedral|parish)\b/i.test(c.nome) ? noMapa.nome : c.nome,
        cidade: c.cidade ?? noMapa?.cidade ?? "",
        bairro: noMapa?.bairro ?? null,
        endereco: c.endereco,
        telefone: c.telefone,
        lat: c.lat,
        lng: c.lon,
        foto: noMapa?.foto ?? null,
        link: c.site,
        horarios: c.horarios,
        fonte: `MassTimes${ano ? `, atualizado em ${mes}/${ano}` : ""}`,
      };
    });
  return Response.json({ igrejas, comHorario }, { headers: { "Cache-Control": "public, max-age=600, s-maxage=86400" } });
}
