import "server-only";
import { cacheLife } from "next/cache";
import { porId } from "@/lib/dioceses";
import { SITE } from "@/lib/site";

export type Bispo = { nome: string; foto: string | null };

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
  bispo: Bispo | null;
};

type Conhecida = { catedral: string; endereco: string; horarios: string[]; confissoes?: string; bispo: Bispo; lat?: number; lon?: number };

/** Dados que o portal já tem das catedrais e dos bispos das dioceses que acompanha. */
const CONHECIDAS: Record<string, Conhecida> = {
  Q876992: {
    catedral: "Catedral de São Miguel Arcanjo",
    endereco: "Praça Padre Aleixo Monteiro Mafra, 11, São Miguel Paulista, São Paulo",
    horarios: ["Domingo: 8h, 10h e 19h", "Segunda a sábado: 12h", "Segunda e sexta: 16h", "Quarta: 19h30", "Quinta e sábado: 18h (Capela dos Índios)"],
    confissoes: "Quarta, das 17h às 19h; quinta a sábado, das 9h às 11h30",
    bispo: { nome: "Dom Algacir Munhak", foto: "/destaques/perfil-dom-algacir-munhak.webp" },
    lat: -23.4936,
    lon: -46.4392,
  },
  Q876196: {
    catedral: "Catedral de Santos",
    endereco: "Praça Patriarca José Bonifácio, Centro, Santos",
    horarios: ["Domingo: 7h, 9h, 11h e 19h", "Segunda a sexta: 7h e 18h30", "Sábado: 8h e 18h"],
    confissoes: "Antes das missas",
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
  return {
    id,
    nome: d.nome,
    catedral,
    sede: d.sede,
    estado: d.estado,
    pais: d.pais,
    site: d.site,
    km,
    lat: extra?.lat ?? d.lat,
    lon: extra?.lon ?? d.lon,
    endereco: extra?.endereco ?? [d.sede, d.estado, d.pais].filter(Boolean).join(", "),
    horarios: extra?.horarios ?? [],
    confissoes: extra?.confissoes ?? null,
    bispo: extra?.bispo ?? (await bispoWikidata(id)),
  };
}

export const PADRAO = ["Q876992", "Q876196"];
