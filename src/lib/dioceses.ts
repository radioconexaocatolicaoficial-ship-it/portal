import bruto from "./dioceses-mundo.json";
import municipiosBr from "./dioceses-municipios-br.json";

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
/** `pelaLista`: a diocese veio da lista de municípios de cada diocese (não só da catedral mais próxima). */
export type DioceseComDistancia = Diocese & { km: number; pelaLista?: boolean };

type Linha = [string, string, "a" | "d" | "p", string, string, string | null, string | null, string | null, number | null, number | null, string | null, string | null];

/** Correções sobre os dados do Wikidata: arquidioceses que faltavam e catedrais com posição errada. */
const FALTANDO: Linha[] = [
  ["Q1364130", "Arquidiocese de Belo Horizonte", "a", "BR", "Brasil", "Minas Gerais", "MG", "Belo Horizonte", -19.9325, -43.9338, "https://arquidiocesebh.org.br/", "Catedral de Nossa Senhora da Boa Viagem"],
  ["Q1149429", "Arquidiocese de Olinda e Recife", "a", "BR", "Brasil", "Pernambuco", "PE", "Olinda", -8.0153, -34.8417, "https://arquidioceseolindarecife.org/", "Catedral da Sé de Olinda"],
];
const CORRECOES: Partial<Record<string, { lat: number; lon: number; catedral: string }>> = {
  // O Wikidata trazia a catedral de Jaú
  Q1364286: { lat: -22.9035, lon: -47.0596, catedral: "Catedral Metropolitana de Campinas" },
  // O Wikidata trazia a antiga Sé (Igreja do Carmo)
  Q250235: { lat: -22.9107, lon: -43.1806, catedral: "Catedral Metropolitana de São Sebastião" },
};
const MUNICIPIOS_CORRIGIDOS: Record<string, Record<string, string>> = {
  MG: { "belo horizonte": "Q1364130" },
  PE: { recife: "Q1149429", olinda: "Q1149429" },
};

export const DIOCESES: Diocese[] = [...(bruto as Linha[]).filter((l) => !FALTANDO.some((f) => f[0] === l[0])), ...FALTANDO].map(([id, nome, tipo, iso, pais, estado, sigla, sede, lat, lon, site, catedral]) => ({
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
  ...CORRECOES[id],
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

// A Diocese de Roma está registrada no Vaticano, mas serve a cidade de Roma (Itália).
const MESMA_IGREJA: Record<string, string[]> = { IT: ["IT", "VA", "SM"], VA: ["IT", "VA"], SM: ["IT", "SM"] };

export const UF_POR_ESTADO: Record<string, string> = {
  acre: "AC", alagoas: "AL", amapa: "AP", amazonas: "AM", bahia: "BA", ceara: "CE", "distrito federal": "DF", "espirito santo": "ES",
  goias: "GO", maranhao: "MA", "mato grosso": "MT", "mato grosso do sul": "MS", "minas gerais": "MG", para: "PA", paraiba: "PB",
  parana: "PR", pernambuco: "PE", piaui: "PI", "rio de janeiro": "RJ", "rio grande do norte": "RN", "rio grande do sul": "RS",
  rondonia: "RO", roraima: "RR", "santa catarina": "SC", "sao paulo": "SP", sergipe: "SE", tocantins: "TO",
};
const MUNICIPIOS: Record<string, Record<string, string>> = { ...(municipiosBr as Record<string, Record<string, string>>) };
for (const [uf, cidades] of Object.entries(MUNICIPIOS_CORRIGIDOS)) MUNICIPIOS[uf] = { ...MUNICIPIOS[uf], ...cidades };
const chave = (s: string) => semAcento(s).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean).join(" ");

/**
 * Dioceses mais próximas de um ponto.
 * No Brasil, com o município e a UF, a primeira é a diocese a que o município pertence
 * (lista de municípios de cada diocese; nas cidades divididas, a catedral mais próxima entre as que têm sede ali).
 * Fora disso, ordena pela catedral mais próxima (ou pela cidade-sede, quando falta a catedral).
 */
export function maisProximas(lat: number, lon: number, n = 8, iso?: string, cidade?: string, uf?: string): DioceseComDistancia[] {
  const paises = iso ? (MESMA_IGREJA[iso] ?? [iso]) : null;
  const lista: DioceseComDistancia[] = DIOCESES.filter((d) => d.lat !== null && d.lon !== null && (!paises || paises.includes(d.iso)))
    .map((d) => ({ ...d, km: distanciaKm({ lat, lon }, { lat: d.lat!, lon: d.lon! }) }))
    .sort((a, b) => a.km - b.km);
  if (!cidade) return lista.slice(0, n);

  const c = chave(cidade);
  const sigla = uf?.toUpperCase();
  const sedes = lista.filter((d) => d.sede && chave(d.sede) === c && (!sigla || d.sigla === sigla) && d.km < 80);
  let primeira: DioceseComDistancia | undefined;
  let pelaLista = false;
  if (sedes.length > 1) {
    primeira = sedes[0];
    pelaLista = true;
  } else if (sigla && MUNICIPIOS[sigla]?.[c]) {
    const id = MUNICIPIOS[sigla][c];
    primeira = lista.find((d) => d.id === id);
    pelaLista = !!primeira;
  } else if (sedes.length === 1) {
    primeira = sedes[0];
    pelaLista = true;
  }
  if (!primeira) return lista.slice(0, n);
  return [{ ...primeira, pelaLista }, ...lista.filter((d) => d.id !== primeira!.id)].slice(0, n);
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
