import bruto from "./dioceses-mundo.json";

/**
 * Dioceses e arquidioceses da Igreja Católica Apostólica Romana no mundo.
 * Fonte: Wikidata (jurisdições em vigor; posição pela catedral), com o estado completado pelas coordenadas.
 * Formato compacto do JSON: [qid, nome, tipo, iso, país, estado, sigla, sede, lat, lon, site, catedral]
 */
export type Diocese = {
  id: string;
  nome: string;
  /** Arquidioceses e patriarcados (sedes metropolitanas) vêm antes nas listas. */
  arquidiocese: boolean;
  tipo: "Diocese" | "Arquidiocese" | "Patriarcado";
  iso: string;
  pais: string;
  estado: string | null;
  sigla: string | null;
  sede: string | null;
  lat: number | null;
  lon: number | null;
  site: string | null;
  catedral: string | null;
};
export type DioceseComDistancia = Diocese & { km: number };

type Linha = [string, string, "a" | "d" | "p", string, string, string | null, string | null, string | null, number | null, number | null, string | null, string | null];

export const DIOCESES: Diocese[] = (bruto as Linha[]).map(([id, nome, tipo, iso, pais, estado, sigla, sede, lat, lon, site, catedral]) => ({
  id,
  nome,
  arquidiocese: tipo !== "d",
  tipo: tipo === "p" ? "Patriarcado" : tipo === "a" ? "Arquidiocese" : "Diocese",
  iso,
  pais,
  estado,
  sigla,
  sede,
  lat,
  lon,
  site,
  catedral,
}));

/** As quatro dioceses em destaque no portal. */
export const DESTAQUES = ["Q876992", "Q876196", "Q1365668", "Q1364014"];

const semAcento = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export function distanciaKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r;
  const dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/**
 * Dioceses mais próximas de um ponto, pela catedral (ou pela cidade-sede, quando falta a catedral).
 * Se a cidade buscada é sede de uma diocese, ela vem primeiro.
 */
// A Diocese de Roma está registrada no Vaticano, mas serve a cidade de Roma (Itália).
const MESMA_IGREJA: Record<string, string[]> = { IT: ["IT", "VA", "SM"], VA: ["IT", "VA"], SM: ["IT", "SM"] };

export function maisProximas(lat: number, lon: number, n = 8, iso?: string, cidade?: string): DioceseComDistancia[] {
  const paises = iso ? (MESMA_IGREJA[iso] ?? [iso]) : null;
  const lista = DIOCESES.filter((d) => d.lat !== null && d.lon !== null && (!paises || paises.includes(d.iso)))
    .map((d) => ({ ...d, km: distanciaKm({ lat, lon }, { lat: d.lat!, lon: d.lon! }) }))
    .sort((a, b) => a.km - b.km);
  if (cidade) {
    const c = semAcento(cidade);
    const i = lista.findIndex((d) => d.km < 60 && d.sede && semAcento(d.sede) === c);
    if (i > 0) lista.unshift(...lista.splice(i, 1));
  }
  return lista.slice(0, n);
}

const porNome = (a: Diocese, b: Diocese) => Number(b.arquidiocese) - Number(a.arquidiocese) || a.nome.localeCompare(b.nome, "pt");

export function paises() {
  const m = new Map<string, { iso: string; nome: string; total: number }>();
  for (const d of DIOCESES) {
    const p = m.get(d.iso) ?? { iso: d.iso, nome: d.pais, total: 0 };
    p.total++;
    m.set(d.iso, p);
  }
  return [...m.values()].sort((a, b) => a.nome.localeCompare(b.nome, "pt"));
}

export function estados(iso: string) {
  const m = new Map<string, { nome: string; sigla: string | null; total: number }>();
  for (const d of DIOCESES) {
    if (d.iso !== iso) continue;
    const nome = d.estado ?? "Sem estado informado";
    const e = m.get(nome) ?? { nome, sigla: d.sigla, total: 0 };
    e.total++;
    m.set(nome, e);
  }
  return [...m.values()].sort((a, b) => a.nome.localeCompare(b.nome, "pt"));
}

export function doPais(iso: string, estado?: string) {
  return DIOCESES.filter((d) => d.iso === iso && (!estado || (d.estado ?? "Sem estado informado") === estado)).sort(porNome);
}

/** Busca por nome da diocese, cidade-sede, estado ou país (sem diferenciar acentos). */
export function buscar(q: string, limite = 60) {
  const termos = semAcento(q).split(/\s+/).filter(Boolean);
  if (!termos.length) return [];
  return DIOCESES.filter((d) => {
    const alvo = semAcento(`${d.nome} ${d.sede ?? ""} ${d.estado ?? ""} ${d.sigla ?? ""} ${d.pais}`);
    return termos.every((t) => alvo.includes(t));
  })
    .sort(porNome)
    .slice(0, limite);
}

export function porId(id: string) {
  return DIOCESES.find((d) => d.id === id) ?? null;
}
