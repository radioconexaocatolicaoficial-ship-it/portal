import type { Metadata } from "next";
import Link from "next/link";
import { MascotFigure } from "@/components/Mascot";
import { EDITORIAS } from "@/lib/news";
import { editoriaHref } from "@/lib/rotas";

const ATALHOS = [
  { nome: "Conexão Notícias", href: "/conexaonoticias" },
  { nome: "Eventos", href: "/eventos" },
  { nome: "Liturgia do dia", href: "/liturgia" },
  { nome: "Rádio ao vivo", href: "/radio/sao-paulo" },
  { nome: "Formação", href: "/formacao" },
];

export const metadata: Metadata = { title: "Página não encontrada", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <main className="max-w-site">
      <section className="mt-8 grid grid-cols-1 items-end overflow-hidden rounded-2xl bg-[var(--noite)] text-white md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="p-6 sm:p-8 md:p-12">
          <p className="text-sm font-semibold text-[var(--ouro)]">Erro 404</p>
          <h1 className="headline mt-1 text-[2.1rem] font-extrabold leading-tight text-balance sm:text-4xl md:text-5xl">Essa página saiu do ar</h1>
          <p className="mt-3 max-w-[48ch] text-white/80">
            A notícia pode ter saído da lista de recentes ou o endereço mudou. As rádios continuam no ar: procure o assunto, veja as últimas notícias ou volte para a capa.
          </p>
          <form action="/busca" method="get" role="search" className="mt-6 flex max-w-md gap-2">
            <label htmlFor="busca-404" className="sr-only">
              Buscar no portal
            </label>
            <input id="busca-404" name="q" type="search" placeholder="Buscar notícias, santos, músicas…" className="min-w-0 flex-1 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-white placeholder:text-white/60" />
            <button type="submit" className="pill-btn pill-gold">
              Buscar
            </button>
          </form>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/" className="pill-btn pill-gold">
              Ir para a capa
            </Link>
            <Link href="/noticias" className="rounded-full border border-white/30 px-4 py-2 text-sm font-bold hover:bg-white/10">
              Últimas notícias
            </Link>
          </div>
        </div>
        <MascotFigure who="sorriso" className="mx-auto h-64 w-auto md:h-96 md:pr-8" />
      </section>
      <nav aria-labelledby="nf-editorias" className="mt-8">
        <h2 id="nf-editorias" className="headline text-xl font-extrabold">
          Notícias por assunto
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {[...EDITORIAS.map((e) => ({ nome: e.name, href: editoriaHref(e.slug) })), ...ATALHOS].map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="chip">
                {l.nome}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
