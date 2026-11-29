import { type NextRequest, NextResponse } from "next/server";
import { pacoteDe } from "@/components/musicas/pacote";

/**
 * As páginas são transmitidas em partes: um notFound() dentro delas sai com HTTP 200 ("soft 404" para o Google).
 * O proxy confere antes se o endereço existe e responde 404 de verdade, com a página de erro do portal:
 * - /noticia/<id>/<slug>: notícia que saiu da lista; slug errado ou faltando vai, com 308, para o endereço oficial;
 * - /noticias/<editoria>, /podcasts/<slug>, /musicas/dia/<slug> e /musicas/<slug>.
 * Navegação interna (RSC) e falha ao ler as listas seguem normalmente: a página trata o caso.
 */
type Rotas = { noticias: Record<string, string>; editorias: string[]; podcasts: string[]; dias: string[] };

let rotas: { dados: Rotas; em: number } | null = null;
let pagina404: { html: string; em: number } | null = null;
const pacotes = new Map<string, { slugs: Set<string>; em: number }>();

async function lerRotas(origem: string) {
  if (rotas && Date.now() - rotas.em < 60_000) return rotas.dados;
  try {
    const r = await fetch(`${origem}/api/rotas`, { signal: AbortSignal.timeout(8000) });
    if (r.ok) rotas = { dados: (await r.json()) as Rotas, em: Date.now() };
  } catch {
    /* mantém a última lista boa */
  }
  return rotas?.dados ?? null;
}

async function musicaExiste(origem: string, slug: string) {
  const p = pacoteDe(slug);
  const salvo = pacotes.get(p);
  if (salvo && Date.now() - salvo.em < 3_600_000) return salvo.slugs.has(slug);
  try {
    const r = await fetch(`${origem}/musicas/p/${p}.json`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const slugs = new Set(Object.keys((await r.json()) as Record<string, unknown>));
    pacotes.set(p, { slugs, em: Date.now() });
    return slugs.has(slug);
  } catch {
    return null;
  }
}

async function naoEncontrada(req: NextRequest) {
  if (!pagina404 || Date.now() - pagina404.em > 600_000) {
    try {
      const r = await fetch(`${req.nextUrl.origin}/nao-encontrada`, { signal: AbortSignal.timeout(8000) });
      if (r.ok) pagina404 = { html: await r.text(), em: Date.now() };
    } catch {
      /* usa a última cópia */
    }
  }
  if (!pagina404) return NextResponse.next();
  return new NextResponse(pagina404.html, { status: 404, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store" } });
}

export async function proxy(req: NextRequest) {
  if (req.headers.has("rsc") || req.headers.has("next-router-prefetch")) return NextResponse.next();
  const caminho = req.nextUrl.pathname.replace(/\/$/, "");
  const origem = req.nextUrl.origin;

  const musica = /^\/musicas\/([^/]+)$/.exec(caminho);
  if (musica && musica[1] !== "dia") {
    const existe = await musicaExiste(origem, decodeURIComponent(musica[1]));
    return existe === false ? naoEncontrada(req) : NextResponse.next();
  }

  const lista = await lerRotas(origem);
  if (!lista) return NextResponse.next();

  const noticia = /^\/noticia\/([^/]+)(?:\/([^/]*))?$/.exec(caminho);
  if (noticia) {
    const slug = lista.noticias[noticia[1]];
    if (slug === undefined) return naoEncontrada(req);
    if (noticia[2] !== slug) {
      const certo = req.nextUrl.clone();
      certo.pathname = `/noticia/${noticia[1]}/${slug}`;
      return NextResponse.redirect(certo, 308);
    }
    return NextResponse.next();
  }

  const outro = /^\/(noticias|podcasts|musicas\/dia)\/([^/]+)$/.exec(caminho);
  if (outro) {
    const validos = outro[1] === "noticias" ? lista.editorias : outro[1] === "podcasts" ? lista.podcasts : lista.dias;
    if (!validos.includes(decodeURIComponent(outro[2]))) return naoEncontrada(req);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/noticia/:path*", "/noticias/:path+", "/podcasts/:path+", "/musicas/:path+"] };
