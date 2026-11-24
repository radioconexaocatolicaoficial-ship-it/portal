import "server-only";
import { cacheLife } from "next/cache";
import bisposBr from "@/lib/bispos-br.json";
import catedraisBr from "@/lib/catedrais-br.json";
import { porId } from "@/lib/dioceses";
import { catedralMassTimes, horariosEmTexto } from "@/lib/masstimes";
import { SITE } from "@/lib/site";

export type Bispo = { nome: string; foto: string | null; desde?: number };

/** Bispo atual de cada diocese do Brasil (GCatholic + Wikidata + Wikipédia), com foto de perfil em /public/bispos. Gerado por scripts/bispos. */
/** Horários das catedrais lidos no site de cada diocese (para as que o MassTimes não tem). Gerado por scripts/bispos. */
const CATEDRAIS_BR = catedraisBr as Record<string, { horarios: string[]; fonte: string; rotulo?: string; confissoes?: string; telefone?: string }>;

const BISPOS_BR = bisposBr as Record<string, { nome: string | null; foto: string | null; vacante?: boolean; administrador?: string; desde?: number }>;

export type DioceseDestaque = {
  id: string;
  nome: string;
  catedral: string;
  sede: string | null;
  estado: string | null;
  pais: string;
  site: string | null;
  km: number | null;
  lat: number | null;
  lon: number | null;
  endereco: string | null;
  horarios: string[];
  confissoes: string | null;
  telefone: string | null;
  /** De onde vêm os horários: "MassTimes, atualizado em 2025-03" */
  fonte: string | null;
  bispo: Bispo | null;
  /** Diocese sem bispo no momento (sé vacante), com o administrador quando se sabe */
  vacante: { administrador: string | null } | null;
};

type Conhecida = { catedral: string; endereco: string; horarios: string[]; confissoes?: string; bispo: Bispo; lat?: number; lon?: number; horariosConfirmados?: boolean; telefone?: string; fonte?: string };

/** Dados que o portal já tem das catedrais e dos bispos das dioceses que acompanha. */
const CONHECIDAS: Record<string, Conhecida> = {
  Q876992: {
    catedral: "Catedral de São Miguel Arcanjo",
    endereco: "Praça Padre Aleixo Monteiro Mafra, 11, São Miguel Paulista, São Paulo",
    horarios: ["Domingo: 8h, 10h e 19h", "Segunda a sábado: 12h", "Segunda e sexta: 16h", "Quarta: 19h30", "Quinta e sábado: 18h (Capela dos Índios)"],
    confissoes: "Quarta, das 17h às 19h; quinta a sábado, das 9h às 11h30",
    bispo: { nome: "Dom Algacir Munhak", foto: "/destaques/perfil-dom-algacir-munhak.webp" },
    horariosConfirmados: true,
    lat: -23.4936,
    lon: -46.4392,
  },
  Q876196: {
    // Horários, telefone e coordenadas do site oficial da Diocese de Santos (página da Catedral, conferida em 24/11/2026):
    // https://diocesedesantos.org.br/paroquias/catedral-nossa-senhora-do-rosario-santos-sp
    catedral: "Catedral Nossa Senhora do Rosário",
    endereco: "Praça Patriarca José Bonifácio, s/nº, Centro, Santos",
    // Mesma ordem da Catedral de São Miguel Paulista: domingo primeiro, depois os dias da semana
    // Dia a dia (pedido do cliente); no sábado não há missa na catedral
    horarios: ["Domingo: 10h", "Segunda: 12h", "Terça: 12h", "Quarta: 12h", "Quinta: 12h", "Sexta: 12h"],
    horariosConfirmados: true,
    telefone: "(13) 3224-1593",
    lat: -23.9368,
    lon: -46.3244,
    bispo: { nome: "Dom Joaquim Giovani Mol Guimarães", foto: "/destaques/perfil-dom-joaquim-mol.webp" },
  },
};

type Claim = { rank: string; mainsnak: { datavalue?: { value: unknown } }; qualifiers?: Record<string, { datavalue?: { value: { time?: string } } }[]> };
type Entidade = { labels?: Record<string, { value: string }>; claims?: Record<string, Claim[]> };

async function entidade(id: string): Promise<Entidade | null> {
  const r = await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${id}&props=labels|claims&languages=pt|en&format=json`, {
    headers: { "User-Agent": `conexaocatolica-portal/1.0 (+${SITE.url})` },
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(String(r.status));
  return ((await r.json()) as { entities?: Record<string, Entidade> }).entities?.[id] ?? null;
}

/** Bispo atual da diocese no Wikidata (P488 sem data de fim) e a foto dele (P18). */
async function bispoWikidata(dioceseId: string): Promise<Bispo | null> {
  "use cache";
  try {
    const d = await entidade(dioceseId);
    const atuais = (d?.claims?.P488 ?? []).filter((c) => c.rank !== "deprecated" && !c.qualifiers?.P582);
    const inicio = (c: Claim) => c.qualifiers?.P580?.[0]?.datavalue?.value.time ?? "";
    const escolhido = atuais.sort((a, b) => Number(b.rank === "preferred") - Number(a.rank === "preferred") || inicio(b).localeCompare(inicio(a)))[0];
    const qid = (escolhido?.mainsnak.datavalue?.value as { id?: string } | undefined)?.id;
    if (!qid) throw new Error("sem bispo");
    const b = await entidade(qid);
    const nome = b?.labels?.pt?.value ?? b?.labels?.en?.value;
    if (!nome) throw new Error("sem nome");
    const arquivo = b?.claims?.P18?.[0]?.mainsnak.datavalue?.value as string | undefined;
    cacheLife({ stale: 86400 * 7, revalidate: 86400 * 30, expire: 86400 * 90 });
    return {
      nome: /^dom\b/i.test(nome) ? nome : `Dom ${nome}`,
      foto: arquivo ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(arquivo)}?width=240` : null,
    };
  } catch {
    cacheLife({ stale: 3600, revalidate: 86400, expire: 86400 * 7 });
    return null;
  }
}

/** Dados da diocese para o destaque. Só busca o bispo na internet para as dioceses que o portal não acompanha. */
export async function montarDiocese(id: string, km: number | null): Promise<DioceseDestaque | null> {
  const d = porId(id);
  if (!d) return null;
  const extra = CONHECIDAS[id];
  const catedral = extra?.catedral ?? d.catedral ?? `Catedral de ${d.sede ?? d.nome.replace(/^(Arqui)?[Dd]iocese de /, "")}`;
  const lat = extra?.lat ?? d.lat;
  const lon = extra?.lon ?? d.lon;
  // Horários: os confirmados pelo portal; senão os da própria catedral no MassTimes; senão os aproximados que o portal tem.
  const doSite = extra?.horariosConfirmados ? undefined : CATEDRAIS_BR[id];
  const mt = !extra?.horariosConfirmados && !doSite && lat !== null && lon !== null ? await catedralMassTimes(lat, lon) : null;
  const [ano, mes] = mt?.atualizado?.split("-") ?? [];
  return {
    id,
    nome: d.nome,
    // Com horários do MassTimes, o nome é o da igreja de lá (a catedral ou, sem ela, a basílica)
    catedral: mt?.nome ?? catedral,
    sede: d.sede,
    estado: d.estado,
    pais: d.pais,
    site: d.site,
    km,
    lat: mt?.lat ?? lat,
    lon: mt?.lon ?? lon,
    endereco: extra?.endereco ?? (mt?.endereco ? [mt.endereco, mt.cidade].filter(Boolean).join(", ") : [d.sede, d.estado, d.pais].filter(Boolean).join(", ")),
    horarios: doSite ? doSite.horarios : mt ? horariosEmTexto(mt.horarios) : (extra?.horarios ?? []),
    confissoes: doSite ? (doSite.confissoes ?? null) : mt ? (mt.confissoes.length ? horariosEmTexto(mt.confissoes).join("; ") : null) : (extra?.confissoes ?? null),
    telefone: extra?.telefone ?? doSite?.telefone ?? mt?.telefone ?? null,
    fonte: extra?.horariosConfirmados && extra.fonte ? extra.fonte : doSite ? (doSite.rotulo ?? `site da ${d.nome}`) : mt ? `MassTimes${ano ? `, atualizado em ${mes}/${ano}` : ""}` : null,
    bispo: extra ? { ...extra.bispo, desde: BISPOS_BR[id]?.desde } : (BISPOS_BR[id] ? (BISPOS_BR[id].nome ? { nome: BISPOS_BR[id].nome, foto: BISPOS_BR[id].foto, desde: BISPOS_BR[id].desde } : null) : await bispoWikidata(id)),
    vacante: !extra && BISPOS_BR[id]?.vacante ? { administrador: BISPOS_BR[id].administrador ?? null } : null,
  };
}

export const PADRAO = ["Q876992", "Q876196"];
