import { cacheLife } from "next/cache";

/**
 * Capa de uma música tocada na rádio: /api/capa?a=<artista>&m=<título>.
 * Usada pelo app quando o servidor da rádio (HoostCast) não tem a capa e manda o logo da estação.
 * Limpa o nome (número da faixa, "Cd ...", gravadora no lugar do artista, emojis) e busca no catálogo
 * público do iTunes; sem resultado, no do Deezer. Cada busca fica guardada por uma semana.
 */

// "Artistas" que na verdade são gravadoras, coletâneas ou a própria rádio
const NAO_E_ARTISTA = /playlist|r[aá]dio|conex[aã]o cat|\bcds?\b|paulinas|comep|gravadora|records|music\b|m[uú]sicas? cat[oó]lica|desconhecid|unknown|various|v[aá]rios/i;
// Vinhetas, hora certa e arquivos sem nome de música
const NAO_E_MUSICA = /^vh[-_ ]|vinheta|hora certa|not[ií]cia da hora|boletim|\.(mp3|aac|m4a|wav|ogg)\s*$/i;

const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function limpar(s: string) {
  return s
    .replace(/\.(mp3|aac|m4a|wav|ogg)\s*$/i, "")
    .replace(/[^\p{L}\p{N}\s'&.,\-()[\]]/gu, " ") // emojis e símbolos (ex.: ヅ)
    .replace(/\(.*?\)|\[.*?\]/g, " ") // (CD Seja Luz), (Ao Vivo), [Remaster]
    .replace(/\s+cds?\s+.*$/i, "") // "... Cd Misericórdia Infinita"
    .replace(/^\s*\d{1,3}\s*[.\-_)]?\s+/, "") // número da faixa no começo
    .replace(/\s\d{1,3}\.\s/g, " ") // número da faixa no meio ("Anjos de Resgate 02. Oceano...")
    .replace(/\s+/g, " ")
    .trim();
}

/** Buscas a tentar, da mais específica para a mais simples. */
function buscas(artista: string, titulo: string): string[] {
  const t = limpar(titulo);
  const a = NAO_E_ARTISTA.test(artista) ? "" : limpar(artista);
  const lista: string[] = [];
  if (a) lista.push(`${a} ${t}`);
  // Título no formato "música - artista" ou "artista - música"
  const partes = t.split(/\s+-\s+/).map(limpar).filter(Boolean);
  if (partes.length === 2) lista.push(`${partes[1]} ${partes[0]}`, `${partes[0]} ${partes[1]}`);
  lista.push(t);
  return [...new Set(lista.filter((q) => q.length >= 3))].slice(0, 4);
}

/** A resposta parece ser da música buscada: divide ao menos uma palavra significativa com a busca. */
function confere(busca: string, achado: string) {
  const palavras = new Set(semAcento(busca).split(/\W+/).filter((p) => p.length > 3));
  return semAcento(achado).split(/\W+/).some((p) => palavras.has(p));
}

async function itunes(q: string): Promise<string | null> {
  const r = await fetch(`https://itunes.apple.com/search?${new URLSearchParams({ term: q, media: "music", entity: "song", limit: "5", country: "BR" })}`, {
    signal: AbortSignal.timeout(6000),
  });
  if (!r.ok) return null;
  const d = (await r.json()) as { results?: { trackName?: string; artistName?: string; artworkUrl100?: string }[] };
  const achado = d.results?.find((x) => x.artworkUrl100 && confere(q, `${x.trackName} ${x.artistName}`));
  return achado?.artworkUrl100 ? achado.artworkUrl100.replace(/\/\d+x\d+bb\./, "/600x600bb.") : null;
}

async function deezer(q: string): Promise<string | null> {
  const r = await fetch(`https://api.deezer.com/search?${new URLSearchParams({ q, limit: "5" })}`, { signal: AbortSignal.timeout(6000) });
  if (!r.ok) return null;
  const d = (await r.json()) as { data?: { title?: string; artist?: { name?: string }; album?: { cover_xl?: string } }[] };
  const achado = d.data?.find((x) => x.album?.cover_xl && confere(q, `${x.title} ${x.artist?.name}`));
  return achado?.album?.cover_xl ?? null;
}

/** Nomes de artista possíveis: o campo de artista (se for artista mesmo) e o que vem no título. */
function artistas(artista: string, titulo: string): string[] {
  const lista: string[] = [];
  if (!NAO_E_ARTISTA.test(artista)) lista.push(limpar(artista));
  const antesDoCd = titulo.match(/^(.+?)\s*\((?:cd|[aá]lbum|album)\b/i)?.[1]; // "Anjos de Resgate (CD Seja Luz) ..."
  if (antesDoCd) lista.push(limpar(antesDoCd));
  const partes = limpar(titulo).split(/\s+-\s+/).map(limpar).filter(Boolean);
  if (partes.length === 2) lista.push(partes[0], partes[1]);
  return [...new Set(lista.filter((a) => a.length >= 3 && !NAO_E_ARTISTA.test(a)))].slice(0, 3);
}

/** Sem a capa da faixa: foto do artista no Deezer ou a capa de um álbum dele no iTunes. */
async function capaDoArtista(nome: string): Promise<string | null> {
  const dz = await fetch(`https://api.deezer.com/search/artist?${new URLSearchParams({ q: nome, limit: "3" })}`, { signal: AbortSignal.timeout(6000) });
  if (dz.ok) {
    const d = (await dz.json()) as { data?: { name?: string; picture_xl?: string }[] };
    const a = d.data?.find((x) => x.picture_xl && !/\/artist\/\/|images\/artist\/\//.test(x.picture_xl) && confere(nome, x.name ?? ""));
    if (a?.picture_xl) return a.picture_xl;
  }
  const it = await fetch(`https://itunes.apple.com/search?${new URLSearchParams({ term: nome, media: "music", entity: "album", limit: "3", country: "BR" })}`, {
    signal: AbortSignal.timeout(6000),
  });
  if (it.ok) {
    const d = (await it.json()) as { results?: { artistName?: string; artworkUrl100?: string }[] };
    const a = d.results?.find((x) => x.artworkUrl100 && confere(nome, x.artistName ?? ""));
    if (a?.artworkUrl100) return a.artworkUrl100.replace(/\/\d+x\d+bb\./, "/600x600bb.");
  }
  return null;
}

async function buscarCapa(artista: string, titulo: string): Promise<string | null> {
  "use cache";
  cacheLife({ stale: 86_400, revalidate: 604_800, expire: 2_592_000 });
  if (!titulo || NAO_E_MUSICA.test(titulo)) return null;
  for (const q of buscas(artista, titulo)) {
    for (const fonte of [itunes, deezer]) {
      try {
        const capa = await fonte(q);
        if (capa) return capa;
      } catch {
        /* catálogo fora do ar ou lento: tenta o próximo */
      }
    }
  }
  // A faixa não está nos catálogos: usa a imagem do artista
  for (const nome of artistas(artista, titulo)) {
    try {
      const capa = await capaDoArtista(nome);
      if (capa) return capa;
    } catch {
      /* tenta o próximo nome */
    }
  }
  return null;
}

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const artista = (p.get("a") ?? "").slice(0, 160);
  const titulo = (p.get("m") ?? "").slice(0, 200);
  const capa = await buscarCapa(artista, titulo);
  return Response.json({ capa }, { headers: { "Cache-Control": "public, max-age=86400" } });
}
