import { cacheLife } from "next/cache";
import type { EventoSP, NoticiaInstagram } from "@/lib/conexao-sp";
import { agendaReservada, guardarAgenda } from "./agenda-santos-reserva";

const SITE = "https://diocesedesantos.org.br";

/**
 * Últimas publicações do Instagram da Diocese de Santos (@diocesedesantossp),
 * lidas em 28/11/2026. O Instagram não entrega os posts para o servidor sem a chave da API oficial
 * (IG_TOKEN_SANTOS em src/lib/instagram.ts); a foto de cada um está em public/conexao-santos/<código>.jpg.
 * Post com data futura na legenda ("dia 12 de dezembro, às 19h") entra sozinho na agenda de eventos de Santos.
 */
export const NOTICIAS_INSTAGRAM_SANTOS: NoticiaInstagram[] = [
  {
    id: "ig-DhSeMWJPytZ",
    date: "2026-12-23T11:00:07.000Z",
    title: "Natal: Deus que se faz homem e vem ao nosso encontro",
    summary:
      "O Natal nos convida a contemplar o mistério da encarnação de Jesus. Mais do que recordar uma data, celebramos Deus que se faz homem e vem ao nosso encontro. Em sua homilia para colaboradores da Mitra Diocesana e outros organismos da diocese, Dom Mol recordou o verdadeiro sentido desta celebração: o nascimento de Jesus e a presença de Deus no meio de nós.",
    u: "https://www.instagram.com/reel/DhSeMWJPytZ/",
  },
  {
    id: "ig-DhQ9-LspeQN",
    date: "2026-12-22T21:00:06.000Z",
    title: "Diocese de Santos prepara novo projeto de comunicação integrada",
    summary:
      "Nos dias 18 e 21 de dezembro, reuniões na Cúria Diocesana e no CEFAS apresentaram uma proposta de integração dos veículos de comunicação e dos organismos diocesanos, com Dom Joaquim Mol, o Pe. Thomas Puzhakkara, da Rádio Boa Nova FM, e o Pe. Cláudio Scherer, da TV Serra do Mar.",
    u: "https://www.instagram.com/p/DhQ9-LspeQN/",
  },
  {
    id: "ig-DhQU6BjyJde",
    date: "2026-12-22T15:01:27.000Z",
    title: "Saudação ao novo Arcebispo de São Paulo, Cardeal Dom Sérgio da Rocha",
    summary:
      "Em comunhão com a Igreja de São Paulo, Dom Joaquim Mol, o clero, os religiosos e todo o povo de Deus da Diocese de Santos manifestam alegria pela nomeação do Cardeal Dom Sérgio da Rocha pelo Papa Leão XIV como novo Arcebispo Metropolitano de São Paulo, e gratidão ao Cardeal Dom Odilo Pedro Scherer.",
    u: "https://www.instagram.com/p/DhQU6BjyJde/",
  },
  {
    id: "ig-DhP5YFoEuHz",
    date: "2026-12-22T11:00:07.000Z",
    title: "Diáconos elegem nova coordenação para o triênio 2027-2029",
    summary:
      "Em 19 de dezembro, no CEFAS, a Assembleia dos Diáconos Permanentes, com Dom Joaquim Mol e o Pe. Thiago Miranda, elegeu a nova Comissão Diocesana: coordenador Diácono Luizinho, vice Diácono Genivaldo, secretário Diácono Anderson, tesoureiro Diácono Isaque e conselheiro Diácono Humberto.",
    u: "https://www.instagram.com/p/DhP5YFoEuHz/",
  },
  {
    id: "ig-DhOKgy2kVy1",
    date: "2026-12-21T18:51:58.000Z",
    title: "Missa em ação de graças encerra o ano de 2026 da Diocese",
    summary:
      "Em 18 de dezembro, a Diocese de Santos e a Rede Educacional Sociedade Visconde de São Leopoldo, mantenedora da UniSantos e do Liceu Santista, celebraram a Santa Missa em Ação de Graças pelo encerramento do ano, na Basílica Menor Nossa Senhora do Rosário de Pompéia, presidida por Dom Joaquim Mol.",
    u: "https://www.instagram.com/p/DhOKgy2kVy1/",
  },
  {
    id: "ig-DgSGyn-B4-W",
    date: "2026-11-28T11:05:34.000Z",
    title: "Preparação para o Natal: a Novena de Natal",
    summary:
      "A Novena de Natal é um tempo especial de oração, encontro e preparação para o nascimento de Jesus. O Pe. Thiago Miranda, coordenador diocesano de Pastoral, convida famílias e comunidades a viverem esse momento juntas.",
    u: "https://www.instagram.com/reel/DgSGyn-B4-W/",
  },
  {
    id: "ig-DgQABvFFQzN",
    date: "2026-11-27T15:27:25.000Z",
    title: "Diocese de Santos anuncia novas nomeações de presbíteros",
    summary: "Rezemos por nossos presbíteros e pelas comunidades que os acolherão, para que este novo tempo seja marcado pela fé, pela comunhão e pelo serviço.",
    u: "https://www.instagram.com/p/DgQABvFFQzN/",
  },
  {
    id: "ig-DgOBYKzPgdc",
    date: "2026-11-26T21:00:09.000Z",
    title: "Plano Diocesano de Evangelização 2026-2032",
    summary:
      "Na Festa de Cristo Rei, a Diocese de Santos lançou o Plano Diocesano de Evangelização 2026–2032, fruto da escuta das paróquias, pastorais e movimentos. O Pe. Thiago Miranda apresenta o novo passo da caminhada missionária.",
    u: "https://www.instagram.com/reel/DgOBYKzPgdc/",
  },
  {
    id: "ig-DgM_NHWBjxE",
    date: "2026-11-26T11:29:06.000Z",
    title: "Aniversário de ordenação do Padre Elcio de Assis Machado",
    summary: "A Diocese de Santos celebra o aniversário de ordenação do Padre Elcio de Assis Machado. Rezemos em ação de graças a Deus.",
    u: "https://www.instagram.com/p/DgM_NHWBjxE/",
  },
  {
    id: "ig-DgKX2f2Pxw0",
    date: "2026-11-25T11:00:06.000Z",
    title: "Santa Catarina de Alexandria, virgem e mártir",
    summary: "A Igreja celebra a memória de Santa Catarina de Alexandria, testemunha de coragem e fidelidade a Cristo no século IV, no Egito.",
    u: "https://www.instagram.com/p/DgKX2f2Pxw0/",
  },
  {
    id: "ig-DgIjHHDFQUr",
    date: "2026-11-24T18:00:00.000Z",
    title: "Assembleia do Museu de Arte Sacra de Santos",
    summary:
      "A Assembleia Geral Ordinária do Museu de Arte Sacra de Santos foi realizada nesta terça-feira (24), na Cúria Diocesana, com Dom Joaquim Mol e a diretoria da instituição.",
    u: "https://www.instagram.com/p/DgIjHHDFQUr/",
  },
  {
    id: "ig-DgH569mQ2-a",
    date: "2026-11-24T12:00:00.000Z",
    title: "Aniversário natalício do padre Roberto",
    summary: "A Diocese de Santos celebrou o aniversário natalício do padre Roberto.",
    u: "https://www.instagram.com/p/DgH569mQ2-a/",
  },
];

export type NoticiaSiteSantos = {
  id: string;
  href: string;
  title: string;
  summary: string;
  image: string | null;
  date: string;
};

const MESES: Record<string, number> = {
  janeiro: 0,
  fevereiro: 1,
  março: 2,
  marco: 2,
  abril: 3,
  maio: 4,
  junho: 5,
  julho: 6,
  agosto: 7,
  setembro: 8,
  outubro: 9,
  novembro: 10,
  dezembro: 11,
};

function decodificar(s: string) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&hellip;/g, "…");
}

function dataPt(texto: string) {
  const m = texto.match(/(\d{1,2}) de ([a-zç]+) de (\d{4})/i);
  if (!m) return new Date().toISOString();
  const mes = MESES[m[2].toLowerCase()];
  if (mes === undefined) return new Date().toISOString();
  return new Date(Date.UTC(Number(m[3]), mes, Number(m[1]), 15, 0, 0)).toISOString();
}

function absoluto(src: string) {
  try {
    return new URL(src, SITE).href;
  } catch {
    return src;
  }
}

async function resumoDaMateria(href: string) {
  try {
    const r = await fetch(href, { signal: AbortSignal.timeout(8000), headers: { Accept: "text/html" } });
    if (!r.ok) return "";
    const html = await r.text();
    const og = html.match(/property="og:description" content="([^"]*)"/);
    const texto = decodificar(og?.[1] ?? "").replace(/\s+/g, " ").trim();
    if (texto.length < 40 || /portal oficial/i.test(texto)) return "";
    return texto.length > 180 ? `${texto.slice(0, 177).trimEnd()}…` : texto;
  } catch {
    return "";
  }
}

/**
 * As notícias mais novas do site da Diocese de Santos (a listagem /noticias).
 * Com `busca`, usa a busca do próprio site (ex.: "carismática" traz as notícias da RCC na diocese).
 */
export async function noticiasSiteSantos(busca?: string, limite = 2): Promise<NoticiaSiteSantos[]> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 120, expire: 3600 });
  try {
    const r = await fetch(`${SITE}/noticias${busca ? `?q=${encodeURIComponent(busca)}` : ""}`, { signal: AbortSignal.timeout(8000), headers: { Accept: "text/html" } });
    if (!r.ok) return [];
    const html = await r.text();
    const vistas = new Set<string>();
    const achadas: NoticiaSiteSantos[] = [];
    for (const bloco of html.matchAll(/<article[\s\S]*?<\/article>/g)) {
      const href = bloco[0].match(/href="(\/noticias\/[^"?#]+)"/)?.[1];
      const titulo = bloco[0].match(/<h[23][^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/)?.[1];
      if (!href || !titulo || vistas.has(href)) continue;
      vistas.add(href);
      const img = bloco[0].match(/<img[^>]+src="([^"]+)"/)?.[1] ?? null;
      const quando = bloco[0].match(/(\d{1,2} de [a-zç]+ de \d{4})/i)?.[1] ?? "";
      achadas.push({
        id: href,
        href: absoluto(href),
        title: decodificar(titulo.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim(),
        summary: "",
        image: img ? absoluto(img) : null,
        date: dataPt(quando),
      });
      if (achadas.length >= limite) break;
    }
    const resumos = await Promise.all(achadas.map((a) => resumoDaMateria(a.href)));
    return achadas.map((a, i) => ({ ...a, summary: resumos[i] }));
  } catch {
    return [];
  }
}

function horaCurta(texto: string) {
  const m = texto.match(/·\s*(\d{1,2}):(\d{2})/);
  if (!m) return "o dia todo";
  const h = Number(m[1]);
  return m[2] === "00" ? `${h}h` : `${h}h${m[2]}`;
}

/** Eventos de um mês da agenda do site da diocese (/eventos?mes=AAAA-MM). */
async function agendaDoMes(ano: number, mes: number): Promise<EventoSP[]> {
  const chave = `${ano}-${String(mes).padStart(2, "0")}`;
  const lidos = await lerAgendaDoMes(chave);
  // Site fora do ar ou barrando o servidor: a última leitura boa desse mês (ou a semente do código)
  if (lidos === null) return agendaReservada(chave);
  guardarAgenda(chave, lidos);
  return lidos;
}

/** Lê a agenda de um mês no site da diocese; null quando o site não entregou a página. */
async function lerAgendaDoMes(chave: string): Promise<EventoSP[] | null> {
  try {
    const r = await fetch(`${SITE}/eventos?mes=${chave}`, { signal: AbortSignal.timeout(8000), headers: { Accept: "text/html" } });
    if (!r.ok) return null;
    const html = await r.text();
    const inicio = html.indexOf("Eventos de");
    if (inicio < 0) return null;
    const fim = html.indexOf("</ul>", inicio);
    const trecho = html.slice(inicio, fim > inicio ? fim : inicio + 20000);
    const itens: EventoSP[] = [];
    for (const bloco of trecho.matchAll(/<li>([\s\S]*?)<\/li>/g)) {
      const item = bloco[1];
      const titulo = item.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1];
      const local = item.match(/text-diocese-gold-dark">([^<]+)</)?.[1];
      const quando = item.match(/text-stone-500">([^<]+)</)?.[1];
      if (!titulo || !quando || !/ de [a-zç]+ de \d{4}/i.test(quando)) continue;
      itens.push({
        d: dataPt(decodificar(quando)).slice(0, 10),
        hora: horaCurta(quando),
        titulo: decodificar(titulo.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim(),
        local: decodificar(local ?? "Diocese de Santos").trim(),
        u: `${SITE}/eventos`,
      });
    }
    return itens;
  } catch {
    return null;
  }
}

const hojeSP = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
/** O mês `desloc` meses antes (negativo) ou depois do atual, como [ano, mês]. */
function mesDeslocado(desloc: number): [number, number] {
  const [a, m] = hojeSP().split("-").map(Number);
  const total = a * 12 + (m - 1) + desloc;
  return [Math.floor(total / 12), (total % 12) + 1];
}
function semRepetir(lista: EventoSP[]) {
  const vistos = new Set<string>();
  return lista.filter((e) => {
    const chave = `${e.d}|${e.titulo}`;
    if (vistos.has(chave)) return false;
    vistos.add(chave);
    return true;
  });
}

/** Próximos eventos da agenda da Diocese de Santos (este mês e o seguinte). */
export async function eventosAgendaSantos(): Promise<EventoSP[]> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 120, expire: 3600 });
  const hoje = hojeSP();
  const meses = await Promise.all([0, 1].map((k) => agendaDoMes(...mesDeslocado(k))));
  return semRepetir(meses.flat())
    .filter((e) => e.d >= hoje)
    .sort((a, b) => a.d.localeCompare(b.d) || a.titulo.localeCompare(b.titulo, "pt"));
}

/** Eventos que já aconteceram na agenda da diocese (este mês e os dois anteriores), do mais recente ao mais antigo. */
export async function eventosRecentesAgendaSantos(): Promise<EventoSP[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86_400 });
  const hoje = hojeSP();
  const meses = await Promise.all([0, -1, -2].map((k) => agendaDoMes(...mesDeslocado(k))));
  return semRepetir(meses.flat())
    .filter((e) => e.d < hoje)
    .sort((a, b) => b.d.localeCompare(a.d));
}
