import "server-only";
import { cacheLife } from "next/cache";
import { buscarNoticias } from "@/lib/busca-noticias";
import { distanciaKm, porId } from "@/lib/dioceses";
import { getPageMeta } from "@/lib/page-meta";
import { eventosDoSite, noticiasDoSite, siteDaDiocese } from "@/lib/site-diocese";
import type { CartaoLocal } from "@/lib/sua-diocese";
import type { EventoSP } from "@/lib/conexao-sp";

/**
 * Conexão Litoral: as dioceses do litoral brasileiro (Wikidata ids), por região.
 * Santos só entra no litoral paulista: em "perto" ela já tem o bloco próprio logo acima.
 */
export const REGIOES_LITORAL = [
  { id: "sp", nome: "Litoral paulista", ids: ["Q876196", "Q867649", "Q874928"] },
  { id: "sul", nome: "Sul", ids: ["Q873900", "Q1364493", "Q582915", "Q142459", "Q877562", "Q868206", "Q114679", "Q740053", "Q1365278"] },
  { id: "sudeste", nome: "Rio e Espírito Santo", ids: ["Q250235", "Q1365150", "Q225897", "Q867624", "Q1000240", "Q283949", "Q876986"] },
  {
    id: "nordeste",
    nome: "Nordeste",
    ids: [
      "Q1365662", "Q867572", "Q869701", "Q868736", "Q877178", "Q1364015", "Q868727", "Q1364906", "Q874077", "Q1149429",
      "Q873825", "Q512391", "Q959015", "Q872623", "Q1364502", "Q1574069", "Q873938", "Q1365654", "Q874260",
    ],
  },
  { id: "norte", nome: "Norte", ids: ["Q1364133", "Q867309", "Q874362", "Q871604"] },
] as const;

export type RegiaoLitoral = (typeof REGIOES_LITORAL)[number]["id"] | "perto";
export const eRegiaoLitoral = (r: string): r is RegiaoLitoral => r === "perto" || REGIOES_LITORAL.some((g) => g.id === r);

export type LitoralDados = {
  dioceses: { nome: string; sede: string | null; uf: string | null; site: string | null; km: number | null }[];
  destaque: CartaoLocal | null;
  cartoes: CartaoLocal[];
};

const POR_VEZ = 8;
const SANTOS = "Q876196";
const CARTOES = 6;
const HORA = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
const curto = (nome: string) => nome.replace(/^(Arquidiocese|Diocese) (de |da |do )?/, "");

/** Notícias e próximos eventos de uma diocese: do site oficial dela e, faltando, da busca de notícias. */
async function materiasDaDiocese(id: string): Promise<{ site: string | null; itens: CartaoLocal[] }> {
  "use cache";
  const d = porId(id);
  if (!d) return { site: null, itens: [] };
  const site = await siteDaDiocese(d).catch(() => null);
  const [noticias, agenda] = site
    ? await Promise.all([noticiasDoSite(site).catch(() => []), eventosDoSite(site).catch(() => [])])
    : [[], []];
  const itens: CartaoLocal[] = await Promise.all(
    noticias.slice(0, 5).map(async (n): Promise<CartaoLocal> => {
      const meta = n.foto && n.resumo ? null : await getPageMeta(n.link).catch(() => null);
      return { id: `${id}-${n.id}`, tipo: "noticia", titulo: n.titulo, resumo: n.resumo || meta?.description || "", href: n.link, externo: true, foto: n.foto ?? meta?.image ?? null, fonte: d.nome, data: n.data };
    }),
  );
  for (const e of agenda.slice(0, 2)) {
    itens.push({
      id: `${id}-ag-${e.id}`,
      tipo: "evento",
      titulo: e.titulo,
      resumo: [e.diaInteiro ? "" : HORA.format(new Date(e.inicio)).replace(":", "h"), e.local].filter(Boolean).join(" · "),
      href: e.link,
      externo: true,
      foto: null,
      fonte: `Agenda da ${d.nome}`,
      data: e.inicio,
    });
  }
  if (itens.length === 0) {
    const achadas = await buscarNoticias(d.nome, { pais: "BR", exigir: d.nome.replace(/^Arqui/i, ""), max: 3, dias: 60 }).catch(() => []);
    for (const a of achadas) {
      const meta = await getPageMeta(a.link).catch(() => null);
      itens.push({ id: `${id}-${a.id}`, tipo: "noticia", titulo: a.titulo, resumo: a.resumo, href: a.link, externo: true, foto: meta?.image ?? null, fonte: d.nome, data: a.data });
    }
  }
  // Diocese sem nada agora: tenta de novo logo, em vez de guardar o vazio por horas.
  cacheLife(itens.length ? { stale: 300, revalidate: 3600, expire: 86_400 } : { stale: 60, revalidate: 900, expire: 3600 });
  return { site: site ?? d.site, itens };
}

/**
 * Grade da Conexão Litoral: as dioceses da região (ou, em "perto", as do litoral mais perto de quem acessa),
 * ordenadas pela distância, com uma matéria de cada diocese por vez para a grade misturar o litoral todo.
 */
export async function gradeLitoral(regiao: RegiaoLitoral, lat?: number, lon?: number): Promise<LitoralDados> {
  const ids: string[] = regiao === "perto" ? REGIOES_LITORAL.flatMap((g) => g.ids.filter((id) => id !== SANTOS)) : [...(REGIOES_LITORAL.find((g) => g.id === regiao)?.ids ?? [])];
  const aqui = lat !== undefined && lon !== undefined ? { lat, lon } : null;
  const dioceses = ids
    .map((id) => porId(id))
    .filter((d) => d !== null)
    .map((d) => ({ d, km: aqui && d.lat !== null && d.lon !== null ? distanciaKm(aqui, { lat: d.lat, lon: d.lon }) : null }))
    .sort((a, b) => (a.km ?? 0) - (b.km ?? 0))
    .slice(0, regiao === "perto" ? 6 : POR_VEZ);

  const lidas = await Promise.all(dioceses.map(({ d }) => materiasDaDiocese(d.id).catch(() => ({ site: null, itens: [] as CartaoLocal[] }))));

  // Uma de cada diocese por rodada: primeiro tudo o que tem foto, depois o resto (eventos, notícias sem foto).
  const ordem: CartaoLocal[] = [];
  const vistos = new Set<string>();
  for (const comFoto of [true, false]) {
    const filas = lidas.map((l) => l.itens.filter((c) => !!c.foto === comFoto));
    while (filas.some((f) => f.length)) {
      for (const f of filas) {
        const c = f.shift();
        if (c && !vistos.has(c.titulo)) {
          vistos.add(c.titulo);
          ordem.push({ ...c, fonte: c.tipo === "evento" ? c.fonte : curto(c.fonte) });
        }
      }
    }
  }
  const i = ordem.findIndex((c) => c.foto);
  const destaque = i >= 0 ? ordem.splice(i, 1)[0] : (ordem.shift() ?? null);

  // Até 2 lugares ficam para os próximos eventos, que não têm foto e iriam para o fim da fila.
  const eventos = ordem.filter((c) => c.tipo === "evento").slice(0, 2);
  const cartoes = [...ordem.filter((c) => c.tipo !== "evento").slice(0, CARTOES - eventos.length), ...eventos];

  return {
    dioceses: dioceses.map(({ d, km }, n) => ({ nome: d.nome, sede: d.sede, uf: d.sigla, site: lidas[n].site, km: km === null ? null : Math.round(km) })),
    destaque,
    cartoes,
  };
}

const DIA_SP = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" });

/** Próximos eventos das outras dioceses do litoral paulista (Caraguatatuba e Registro), da agenda do site oficial de cada uma. */
export async function eventosLitoralPaulista(): Promise<EventoSP[]> {
  "use cache";
  cacheLife({ stale: 600, revalidate: 3600, expire: 86_400 });
  const ids = REGIOES_LITORAL[0].ids.filter((id) => id !== SANTOS);
  const listas = await Promise.all(
    ids.map(async (id) => {
      const d = porId(id);
      const site = d ? await siteDaDiocese(d).catch(() => null) : null;
      if (!d || !site) return [];
      return (await eventosDoSite(site).catch(() => [])).map(
        (e): EventoSP => ({
          d: DIA_SP.format(new Date(e.inicio)),
          hora: e.diaInteiro ? "" : HORA.format(new Date(e.inicio)).replace(":", "h").replace(/h00$/, "h"),
          titulo: e.titulo,
          local: [e.local, d.nome].filter(Boolean).join(" · "),
          u: e.link,
          fonte: d.nome,
        }),
      );
    }),
  );
  return listas.flat().sort((a, b) => a.d.localeCompare(b.d));
}

