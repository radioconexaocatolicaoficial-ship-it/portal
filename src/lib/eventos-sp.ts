import { existsSync } from "node:fs";
import path from "node:path";
import { cacheLife } from "next/cache";
import { codigoDoPost, EVENTOS_PADRE_PH, EVENTOS_SMP } from "./conexao-sp";
import { eventosAgendaSantos, eventosRecentesAgendaSantos, NOTICIAS_INSTAGRAM_SANTOS } from "./conexao-santos";
import { datasDoEvento, diaSP } from "./data-evento";
import { type ContaInstagram, postsInstagram } from "./instagram";

export type EventoCartao = {
  d: string;
  fim: string;
  hora: string;
  titulo: string;
  local: string;
  /** Cidade usada no "Como chegar" quando o local não traz endereço completo. */
  cidade: string;
  u: string;
  fonte: string;
  foto: string | null;
  /** Descrição da foto quando ela não é o cartaz do evento. */
  fotoAlt?: string;
  /** Evento que já aconteceu (mostrado quando faltam eventos futuros). */
  passado?: boolean;
};

/** Foto salva do post (public/<pasta>/<código>.webp/.jpg/.png), se existir. */
function fotoSalva(u: string, pasta: string): string | null {
  const codigo = codigoDoPost(u);
  if (!codigo) return null;
  for (const ext of ["webp", "jpg", "jpeg", "png"]) {
    if (existsSync(path.join(process.cwd(), "public", pasta, `${codigo}.${ext}`))) return `/${pasta}/${codigo}.${ext}`;
  }
  return null;
}

/** Posts das contas com uma data futura na legenda (só quando a chave da API oficial está configurada). */
async function doInstagram(contas: { conta: ContaInstagram; fonte: string }[], cidade: string, pasta: string): Promise<EventoCartao[]> {
  const listas = await Promise.all(
    contas.map(async ({ conta, fonte }) =>
      (await postsInstagram(conta)).flatMap((p): EventoCartao[] => {
        const datas = datasDoEvento({ title: p.title, summary: p.summary, body: [], date: p.date });
        if (!datas) return [];
        return [{ d: datas.inicio, fim: datas.fim, hora: "", titulo: p.title, local: p.summary, cidade, u: p.u, fonte, foto: fotoSalva(p.u, pasta) ?? p.image }];
      }),
    ),
  );
  return listas.flat();
}

/** Junta as listas sem repetir o mesmo post ou o mesmo evento, tira os que já passaram e ordena por data. */
function proximos(listas: EventoCartao[][]): EventoCartao[] {
  const hoje = diaSP(Date.now());
  const vistos = new Set<string>();
  return listas
    .flat()
    .filter((e) => {
      const chave = codigoDoPost(e.u) ?? `${e.d}|${e.titulo.toLowerCase()}`;
      if (e.fim < hoje || vistos.has(chave)) return false;
      vistos.add(chave);
      return true;
    })
    .sort((a, b) => a.d.localeCompare(b.d));
}

/**
 * Próximos eventos de São Paulo: os cadastrados em conexao-sp.ts e, quando as chaves da API oficial do Instagram
 * estiverem configuradas, os posts da diocese, da rádio e do Padre PH que trazem uma data futura na legenda.
 */
export async function proximosEventosSP(): Promise<EventoCartao[]> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 120, expire: 3600 });

  const cadastrados = [
    ...EVENTOS_SMP.map((e) => ({ ...e, fonte: e.fonte ?? "Diocese de São Miguel Paulista" })),
    ...EVENTOS_PADRE_PH.map((e) => ({ ...e, fonte: e.fonte ?? "Padre PH" })),
  ].map((e) => ({ ...e, fim: e.d, cidade: "São Paulo", foto: fotoSalva(e.u, "conexao-sp") }));

  const instagram = await doInstagram(
    [
      { conta: "diocese", fonte: "Diocese de São Miguel Paulista" },
      { conta: "radio", fonte: "Rádio Conexão Católica" },
      { conta: "padreph", fonte: "Padre PH" },
    ],
    "São Paulo",
    "conexao-sp",
  );
  return proximos([cadastrados, instagram]);
}

/**
 * A agenda do site da diocese não traz imagem: cada evento usa a foto do lugar, tirada do próprio site
 * (public/conexao-santos/agenda). Sem lugar conhecido, fica a Catedral, sede da diocese.
 */
const FOTOS_AGENDA_SANTOS: { re: RegExp; foto: string; fotoAlt: string }[] = [
  { re: /semin[áa]rio/i, foto: "/conexao-santos/agenda/seminario.webp", fotoAlt: "Missa no Seminário São José, da Diocese de Santos" },
  { re: /itanha[ée]m/i, foto: "/conexao-santos/agenda/itanhaem.webp", fotoAlt: "Imagem de Nossa Senhora da Conceição diante da igreja da padroeira, em Itanhaém" },
  { re: /./, foto: "/conexao-santos/agenda/catedral.webp", fotoAlt: "Catedral de Santos, sede da Diocese de Santos" },
];
const fotoDaAgendaSantos = (e: { titulo: string; local: string }) => {
  const { foto, fotoAlt } = FOTOS_AGENDA_SANTOS.find(({ re }) => re.test(`${e.titulo} ${e.local}`)) ?? FOTOS_AGENDA_SANTOS[FOTOS_AGENDA_SANTOS.length - 1];
  return { foto, fotoAlt };
};

/** Reuniões internas do clero e dos conselhos, que não são abertas aos fiéis. */
const SO_INTERNOS = /conselho|coordena[çc][ãa]o diocesana|confraterniza|assembleia|anivers[áa]rio de [A-ZÀ-Ú]/i;

/**
 * Próximos eventos da Diocese de Santos: a agenda do site da diocese e os posts do @diocesedesantossp
 * (os cadastrados em conexao-santos.ts e, com a chave da API oficial, os mais novos) que trazem uma data futura na legenda.
 */
export async function proximosEventosSantos(): Promise<EventoCartao[]> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 120, expire: 3600 });

  const [agenda, instagram] = await Promise.all([
    eventosAgendaSantos(),
    doInstagram([{ conta: "santos", fonte: "Diocese de Santos" }], "Santos", "conexao-santos"),
  ]);
  const cadastrados = NOTICIAS_INSTAGRAM_SANTOS.flatMap((p): EventoCartao[] => {
    const datas = datasDoEvento({ title: p.title, summary: p.summary, body: [], date: p.date });
    return datas ? [{ d: datas.inicio, fim: datas.fim, hora: "", titulo: p.title, local: p.summary, cidade: "Santos", u: p.u, fonte: "Instagram da Diocese de Santos", foto: fotoSalva(p.u, "conexao-santos") }] : [];
  });
  const daAgenda = agenda
    .filter((e) => !SO_INTERNOS.test(e.titulo))
    .map((e) => ({ ...e, hora: e.hora === "o dia todo" ? "" : e.hora, fim: e.d, cidade: "Santos", fonte: "Agenda da Diocese de Santos", ...fotoDaAgendaSantos(e) }));
  return proximos([instagram, cadastrados, daAgenda]);
}

/** Post que fala de um evento (missa, assembleia, festa, encontro...), mesmo sem data futura na legenda. */
const POST_DE_EVENTO = /\b(missa|celebra|assembleia|novena|festa|encontro|retiro|romaria|procissão|lança|ordenação|jornada|congresso|vigília|peregrinação|caminhada|show|concerto|cantata|formação)/i;

/**
 * Eventos da Diocese de Santos para a página de eventos: os próximos (agenda do site e Instagram) e,
 * para a seção nunca ficar vazia, os mais recentes que já aconteceram (agenda dos últimos meses e posts de eventos).
 */
export async function eventosSantosPagina(): Promise<{ proximos: EventoCartao[]; recentes: EventoCartao[] }> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 600, expire: 3600 });
  const hoje = diaSP(Date.now());
  const [proximosLista, agendaPassada, instagramApi] = await Promise.all([proximosEventosSantos(), eventosRecentesAgendaSantos(), postsInstagram("santos")]);
  const posts = [...instagramApi, ...NOTICIAS_INSTAGRAM_SANTOS.map((n) => ({ ...n, image: null as string | null }))];
  const vistos = new Set(proximosLista.map((e) => codigoDoPost(e.u) ?? `${e.d}|${e.titulo.toLowerCase()}`));
  const doInstagramPassado = posts.flatMap((p): EventoCartao[] => {
    const codigo = codigoDoPost(p.u);
    if (!POST_DE_EVENTO.test(`${p.title} ${p.summary}`) || (codigo && vistos.has(codigo))) return [];
    if (codigo) vistos.add(codigo);
    const datas = datasDoEvento({ title: p.title, summary: p.summary, body: [], date: p.date });
    const d = datas && datas.fim < hoje ? datas.inicio : diaSP(p.date);
    if (d >= hoje) return [];
    return [{ d, fim: d, hora: "", titulo: p.title, local: p.summary, cidade: "Santos", u: p.u, fonte: "Instagram da Diocese de Santos", foto: fotoSalva(p.u, "conexao-santos") ?? p.image, passado: true }];
  });
  const daAgenda = agendaPassada
    .filter((e) => !SO_INTERNOS.test(e.titulo))
    .map((e): EventoCartao => ({ ...e, hora: e.hora === "o dia todo" ? "" : e.hora, fim: e.d, cidade: "Santos", fonte: "Agenda da Diocese de Santos", ...fotoDaAgendaSantos(e), passado: true }));
  const recentes = [...doInstagramPassado, ...daAgenda].sort((a, b) => b.d.localeCompare(a.d)).slice(0, 8);
  return { proximos: proximosLista, recentes };
}
