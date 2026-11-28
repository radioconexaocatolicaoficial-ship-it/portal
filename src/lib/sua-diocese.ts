import "server-only";
import { cacheLife } from "next/cache";
import { type Achada, buscarNoticias } from "@/lib/busca-noticias";
import { distanciaKm, maisProximas } from "@/lib/dioceses";
import { type EventoCartao, proximosEventosSantos, proximosEventosSP } from "@/lib/eventos-sp";
import { horariosEmTexto, igrejasMassTimes } from "@/lib/masstimes";
import { articleHref, getAllNews } from "@/lib/news";
import { getPageMeta } from "@/lib/page-meta";

/**
 * "Notícias da sua diocese": a diocese de quem está acessando (pela localização, em qualquer país),
 * com a notícia mais recente dela em destaque e 6 cards de eventos, paróquias e notícias por perto.
 */
export type CartaoLocal = {
  id: string;
  tipo: "noticia" | "evento" | "paroquia";
  titulo: string;
  resumo: string;
  href: string;
  externo: boolean;
  foto: string | null;
  fonte: string;
  /** Data da notícia ou do evento (AAAA-MM-DD ou ISO). */
  data: string | null;
  km?: number;
};

export type SuaDioceseDados = {
  diocese: { nome: string; sede: string | null; site: string | null; km: number; pais: string };
  destaque: CartaoLocal | null;
  cartoes: CartaoLocal[];
};

const SP = { lat: -23.55, lon: -46.63 };
const SANTOS = { lat: -23.96, lon: -46.33 };
const CARTOES = 6;

const deAchada = (a: Achada, foto: string | null): CartaoLocal => ({
  id: a.id,
  tipo: /\b(festa|missa|romaria|retiro|encontro|congresso|show|novena|procissão|celebração)\b/i.test(a.titulo) ? "evento" : "noticia",
  titulo: a.titulo,
  resumo: a.resumo,
  href: a.link,
  externo: true,
  foto,
  fonte: a.fonte,
  data: a.data,
});

const deEvento = (e: EventoCartao): CartaoLocal => ({
  id: `ev-${e.u}-${e.d}`,
  tipo: "evento",
  titulo: e.titulo,
  resumo: [e.hora, e.local].filter(Boolean).join(" · "),
  href: e.u,
  externo: true,
  foto: e.foto,
  fonte: e.fonte,
  data: e.d,
});

/** Foto original da matéria (og:image da página), para as notícias achadas na busca. */
async function comFoto(lista: Achada[]): Promise<CartaoLocal[]> {
  return Promise.all(lista.map(async (a) => deAchada(a, (await getPageMeta(a.link).catch(() => null))?.image ?? null)));
}

export async function montarSuaDiocese(lat: number, lon: number, cidade?: string, uf?: string): Promise<SuaDioceseDados | null> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 1800, expire: 86_400 });
  const [d, vizinha] = maisProximas(lat, lon, 2, undefined, cidade, uf);
  if (!d) return null;
  const pais = d.iso || "BR";
  const exigir = d.nome.replace(/^Arqui/i, "");
  const aqui = { lat, lon };
  const perto = (p: { lat: number; lon: number }, km: number) => distanciaKm(aqui, p) < km;

  const [daDiocese, daVizinha, dasParoquias, feeds, eventos, igrejas] = await Promise.all([
    buscarNoticias(d.nome, { pais, exigir, max: 8 }),
    vizinha ? buscarNoticias(vizinha.nome, { pais, exigir: vizinha.nome.replace(/^Arqui/i, ""), max: 4 }) : Promise.resolve([]),
    cidade ? buscarNoticias(`paróquia ${cidade}`, { pais, exigir: cidade, max: 6, dias: 60 }) : Promise.resolve([]),
    getAllNews().catch(() => []),
    perto(SANTOS, 45) ? proximosEventosSantos().catch(() => []) : perto(SP, 70) ? proximosEventosSP().catch(() => []) : Promise.resolve([]),
    igrejasMassTimes(lat, lon).catch(() => []),
  ]);

  // Dioceses que o portal já lê direto do site (Santos, São Miguel Paulista, Arquidiocese de SP) entram primeiro.
  const doFeed: CartaoLocal[] = feeds
    .filter((a) => a.source === d.nome)
    .slice(0, 4)
    .map((a) => ({ id: a.id, tipo: "noticia", titulo: a.title, resumo: a.summary, href: articleHref(a), externo: false, foto: a.image, fonte: a.source, data: a.date }));
  const [comFotoDiocese, vizinhas, paroquias] = await Promise.all([comFoto(daDiocese), comFoto(daVizinha), comFoto(dasParoquias)]);
  const noticias = [...doFeed, ...comFotoDiocese];
  const destaque = noticias.find((n) => n.foto) ?? noticias[0] ?? null;

  const usados = new Set<string>(destaque ? [destaque.titulo] : []);
  const cartoes: CartaoLocal[] = [];
  const por = (lista: CartaoLocal[], max: number) => {
    for (const c of lista) {
      if (cartoes.length >= CARTOES || max <= 0) return;
      if (usados.has(c.titulo)) continue;
      usados.add(c.titulo);
      cartoes.push(c);
      max--;
    }
  };
  // Primeiro as notícias da própria diocese; faltando, as das paróquias, da diocese vizinha, os eventos e as igrejas mais perto.
  por(noticias, CARTOES);
  por(paroquias, CARTOES);
  por(vizinhas, CARTOES);
  por(eventos.slice(0, 3).map(deEvento), 2);
  por(
    igrejas
      .map((i) => ({ i, km: distanciaKm(aqui, i) }))
      .sort((a, b) => a.km - b.km)
      .slice(0, CARTOES)
      .map(({ i, km }) => ({
        id: `ig-${i.id}`,
        tipo: "paroquia" as const,
        titulo: i.nome,
        resumo: horariosEmTexto(i.horarios)[0] ? `Missas: ${horariosEmTexto(i.horarios)[0]}` : (i.endereco ?? "Veja como chegar"),
        href: i.site ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${i.nome} ${i.endereco ?? ""}`)}`,
        externo: true,
        foto: null,
        fonte: i.cidade ?? "Paróquia próxima",
        data: null,
        km: Math.round(km * 10) / 10,
      })),
    CARTOES,
  );

  return { diocese: { nome: d.nome, sede: d.sede, site: d.site, km: Math.round(d.km), pais: d.pais }, destaque, cartoes };
}
