import "server-only";
import { cacheLife } from "next/cache";
import { type Achada, buscarNoticias } from "@/lib/busca-noticias";
import { distanciaKm, maisProximas } from "@/lib/dioceses";
import { type EventoCartao, proximosEventosSantos, proximosEventosSP } from "@/lib/eventos-sp";
import { horariosEmTexto, igrejasMassTimes } from "@/lib/masstimes";
import { articleHref, getAllNews } from "@/lib/news";
import { getPageMeta } from "@/lib/page-meta";
import { type EventoSite, eventosDoSite, type NoticiaSite, noticiasDoSite, siteDaDiocese } from "@/lib/site-diocese";

/**
 * "Notícias da sua diocese": a diocese de quem está acessando (pela localização, em qualquer país),
 * com as notícias lidas direto do site oficial dela (achado e conferido na internet) e, faltando, da busca de notícias.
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

  const { km: _km, pelaLista: _lista, ...dioc } = d;
  const [site, daDiocese, daVizinha, dasParoquias, feeds, eventos, igrejas] = await Promise.all([
    siteDaDiocese(dioc).catch(() => null),
    buscarNoticias(d.nome, { pais, exigir, max: 8 }),
    vizinha ? buscarNoticias(vizinha.nome, { pais, exigir: vizinha.nome.replace(/^Arqui/i, ""), max: 4 }) : Promise.resolve([]),
    cidade ? buscarNoticias(`paróquia ${cidade}`, { pais, exigir: cidade, max: 6, dias: 60 }) : Promise.resolve([]),
    getAllNews().catch(() => []),
    // As agendas que o portal já tem só valem para as dioceses delas (não para a vizinha).
    d.nome === "Diocese de Santos" ? proximosEventosSantos().catch(() => []) : /^(Arquidiocese de São Paulo|Diocese de São Miguel Paulista)$/.test(d.nome) ? proximosEventosSP().catch(() => []) : Promise.resolve([]),
    igrejasMassTimes(lat, lon).catch(() => []),
  ]);

  // Dioceses que o portal já lê direto do site (Santos, São Miguel Paulista, Arquidiocese de SP) entram primeiro.
  const doFeed: CartaoLocal[] = feeds
    .filter((a) => a.source === d.nome)
    .slice(0, 4)
    .map((a) => ({ id: a.id, tipo: "noticia", titulo: a.title, resumo: a.summary, href: articleHref(a), externo: false, foto: a.image, fonte: a.source, data: a.date }));
  const [doSite, agenda] = site
    ? await Promise.all([noticiasDoSite(site).catch(() => [] as NoticiaSite[]), eventosDoSite(site).catch(() => [] as EventoSite[])])
    : [[] as NoticiaSite[], [] as EventoSite[]];
  const HORA = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
  const daAgenda: CartaoLocal[] = agenda.map((e) => ({
    id: `ag-${e.id}`,
    tipo: "evento",
    titulo: e.titulo,
    resumo: [e.diaInteiro ? "" : HORA.format(new Date(e.inicio)).replace(":", "h"), e.local].filter(Boolean).join(" · "),
    href: e.link,
    externo: true,
    foto: null,
    fonte: `Agenda da ${d.nome}`,
    data: e.inicio,
  }));
  const [deSite, comFotoDiocese, vizinhas, paroquias] = await Promise.all([
    Promise.all(
      doSite.slice(0, 10).map(async (n): Promise<CartaoLocal> => ({
        id: n.id,
        tipo: "noticia",
        titulo: n.titulo,
        resumo: n.resumo || ((await getPageMeta(n.link).catch(() => null))?.description ?? ""),
        href: n.link,
        externo: true,
        foto: n.foto ?? (await getPageMeta(n.link).catch(() => null))?.image ?? null,
        fonte: d.nome,
        data: n.data,
      })),
    ),
    comFoto(daDiocese),
    comFoto(daVizinha),
    comFoto(dasParoquias),
  ]);
  // Primeiro o que a diocese publicou no próprio site, depois os feeds do portal e a busca de notícias.
  const noticias = [...deSite, ...doFeed, ...comFotoDiocese];
  let destaque: CartaoLocal | null = noticias.find((n) => n.foto) ?? noticias[0] ?? null;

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
  // Notícias e próximos eventos da própria diocese; faltando, as paróquias, a diocese vizinha e as igrejas mais perto.
  por(noticias, CARTOES - Math.min(2, daAgenda.length + eventos.length));
  por(daAgenda, 2);
  por(eventos.slice(0, 3).map(deEvento), 2);
  por(noticias, CARTOES);
  por(paroquias, CARTOES);
  por(vizinhas, CARTOES);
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

  // Sem notícia da diocese, o primeiro card sobe para o destaque (o espaço grande nunca fica vazio).
  if (!destaque && cartoes.length) destaque = cartoes.shift() ?? null;

  return { diocese: { nome: d.nome, sede: d.sede, site: site ?? d.site, km: Math.round(d.km), pais: d.pais }, destaque, cartoes };
}
