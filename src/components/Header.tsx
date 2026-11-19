"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { A11yButton, ThemeToggle } from "./a11y/Acessibilidade";
import { SearchIcon } from "./icons";
import { PlayButton } from "./player/PlayButton";
import { InfoBar } from "./InfoBar";
import { NomeMarca } from "./Marca";
import { SITE } from "@/lib/site";

/** Atalhos ao lado do play: app, página da rádio, canal do YouTube e loja. */
const ATALHOS = [
  { href: SITE.app, label: "App", d: "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2M12 8v6M9.5 11.5 12 14l2.5-2.5" },
  { href: "https://radio.conexaocatolica.com", label: "Rádio", d: "M4 9h16v11H4zM8 9l9-5M8 15a1.5 1.5 0 1 0 0-.01M14 13h3M14 16h3" },
  { href: SITE.social.youtube, label: "TV", d: "M3 6h18v11H3zM8 21h8M10 9.5v4l3.5-2z" },
  { href: "https://loja.conexaocatolica.com", label: "Loja", d: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" },
];

/** Páginas do portal na faixa de abas (a cor de cada uma aparece no menu lateral). */
const LINKS = [
  { href: "/dioceses", label: "Dioceses", cor: "#92400e", d: "M12 3v18M7 8h10" },
  { href: "/baixada-santista", label: "Diocese de Santos", cor: "#0e7490", d: "M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM12 8v13M5 13H3a9 8 0 0 0 18 0h-2M8 11h8" },
  { href: "/missas", label: "Missas", cor: "#8a6a14", d: "M7 3h10c0 4-2 7-5 7S7 7 7 3ZM12 10v8M8 21h8M10 18h4" },
  { href: "/catequese", label: "Catequese", cor: "#b45309", d: "M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5c-3-.5-6 0-8 1.5ZM12 6v14.5" },
  { href: "https://radio.conexaocatolica.com/?play=1", label: "Web Rádio", cor: "#d61f1f", d: "M4 9h16v11H4zM8 9l9-5M8 15a1.5 1.5 0 1 0 0-.01M14 13h3M14 16h3" },
  { href: "/eventos", label: "Eventos", cor: "#0f7a52", d: "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4M8 14h3" },
  { href: "/pastorais", label: "Pastorais", cor: "#be185d", d: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3 20a6 6 0 0 1 12 0M16 5.2a3 3 0 0 1 0 5.6M21 20a6 6 0 0 0-3.5-5.5" },
  { href: "/liturgia", label: "Liturgia", cor: "#0e7490", d: "M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11M11.5 7v6M9 9.5h5" },
  { href: "/loja", label: "Loja", cor: "#c2410c", d: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" },
];
const INICIO = { href: "/", label: "Início", cor: "#123c9c", d: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" };

export type NavEditoria = { slug: string; name: string; color: string };

/** Menu lateral com todas as páginas, editorias e as rádios. */
function Menu({ editorias, liturgyLabel }: { editorias: NavEditoria[]; liturgyLabel: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const fechar = () => ref.current?.close();
  return (
    <>
      <button type="button" className="cc-menu-btn" onClick={() => ref.current?.showModal()} aria-haspopup="dialog">
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M4 6.5h16M4 12h10M4 17.5h13" />
        </svg>
        <span className="max-lg:sr-only">Seções</span>
      </button>
      <dialog
        ref={ref}
        className="cc-menu"
        aria-label="Menu do portal"
        onClick={(e) => {
          // Fecha ao tocar fora do painel ou ao escolher um link.
          if (e.target === e.currentTarget || (e.target as HTMLElement).closest("a")) fechar();
        }}
      >
        <div className="cc-menu-inner">
          <div className="flex items-center justify-between">
            <NomeMarca className="cc-wordmark-menu" />
            <button type="button" onClick={fechar} className="a11y-close" aria-label="Fechar o menu">
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          {/* Celular: só as 10 páginas do menu do site, numa lista com ícones */}
          <nav aria-label="Páginas" className="cc-menu-cel">
            <ul>
              {[INICIO, ...LINKS].map((l, i) => {
                const atual = l.href === "/" ? path === "/" : path.startsWith(l.href);
                return (
                  <li key={l.href} style={{ "--i": i, "--cor": l.cor } as React.CSSProperties}>
                    <Link href={l.href} className="cc-menu-cel-link" aria-current={atual ? "page" : undefined}>
                      <span className="cc-menu-cel-icone" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                          <path d={l.d} />
                        </svg>
                      </span>
                      <span className="cc-menu-cel-nome">{l.label}</span>
                      <svg viewBox="0 0 24 24" className="cc-menu-cel-seta" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m9 6 6 6-6 6" />
                      </svg>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="cc-menu-aovivo mt-6 rounded-xl bg-[var(--nevoa)] p-4">
            <p className="text-sm font-bold">Ouça ao vivo</p>
            <PlayButton variant="pill" label="Ouvir agora" className="mt-3 w-full justify-center" />
          </div>

          <Link href="/liturgia" className="cc-menu-liturgia mt-4 flex items-center gap-2 text-sm font-semibold text-[var(--acento)] underline underline-offset-2">
            <span className="size-2.5 shrink-0 rounded-full ring-1 ring-[var(--linha)]" style={{ background: "var(--lit)" }} aria-hidden="true" />
            {liturgyLabel}
          </Link>

          <nav aria-label="Páginas do portal" className="cc-menu-paginas mt-6">
            <p className="cc-menu-title">Páginas</p>
            <ul>
              <li>
                <Link href="/" className="cc-menu-link">
                  Início
                </Link>
              </li>
              <li>
                <Link href="/noticias" className="cc-menu-link">
                  <span className="size-2.5 rounded-full bg-[#c81e1e]" aria-hidden="true" />
                  Notícias
                </Link>
              </li>
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="cc-menu-link">
                    <span className="size-2.5 rounded-full" style={{ background: l.cor }} aria-hidden="true" />
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/podcasts" className="cc-menu-link">
                  <span className="size-2.5 rounded-full bg-[#7c3aed]" aria-hidden="true" />
                  Podcasts
                </Link>
              </li>
              <li>
                <Link href="/musicas" className="cc-menu-link">
                  <span className="size-2.5 rounded-full bg-[#1e5fd8]" aria-hidden="true" />
                  Espaço do Músico
                </Link>
              </li>
              <li>
                <Link href="/espaco-liturgico" className="cc-menu-link">
                  <span className="size-2.5 rounded-full bg-[#1f7a4d]" aria-hidden="true" />
                  Espaço Litúrgico
                </Link>
              </li>
              <li>
                <Link href="/biblia" className="cc-menu-link">
                  <span className="size-2.5 rounded-full bg-[#5b4636]" aria-hidden="true" />
                  Bíblia
                </Link>
              </li>
              <li>
                <Link href="/radio" className="cc-menu-link">
                  Rádios
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Editorias" className="cc-menu-editorias mt-6">
            <p className="cc-menu-title">Editorias</p>
            <ul className="grid grid-cols-2 gap-x-4">
              {editorias.map((e) => (
                <li key={e.slug}>
                  <Link href={`/noticias/${e.slug}`} className="cc-menu-link">
                    <span className="size-2.5 rounded-full" style={{ background: e.color }} aria-hidden="true" />
                    {e.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
    </>
  );
}

/**
 * Topo fixo como na globo.com: ao rolar a página, a faixa de cima encolhe e ganha sombra.
 * O estado vira o atributo data-topo-compacto no <html> (o CSS faz o resto, sem re-render).
 * Há uma folga entre encolher (100px) e voltar (40px) para o topo não "piscar".
 */
function useTopoCompacto() {
  useEffect(() => {
    const html = document.documentElement;
    let compacto = false;
    const aplicar = () => {
      const y = window.scrollY;
      const novo = compacto ? y > 40 : y > 100;
      if (novo === compacto) return;
      compacto = novo;
      if (novo) html.dataset.topoCompacto = "1";
      else delete html.dataset.topoCompacto;
    };
    aplicar();
    window.addEventListener("scroll", aplicar, { passive: true });
    return () => window.removeEventListener("scroll", aplicar);
  }, []);
}

export function Header({ editorias, liturgyLabel }: { editorias: NavEditoria[]; liturgyLabel: string }) {
  useTopoCompacto();
  const path = usePathname();
  const ativo = (href: string) => path.startsWith(href);

  return (
    <>
      {/* Espaço que o topo fixo (marca + faixa de links) ocupa na página */}
      <div className="cc-top-espaco" aria-hidden="true" />
      <header className="site-header cc-top">
        <div className="cc-top-row max-w-site">
          {/* Esquerda: menu e marca */}
          <div className="flex min-w-0 items-center gap-1 md:gap-2">
            <Menu editorias={editorias} liturgyLabel={liturgyLabel} />
            <Link href="/" className="cc-marca" aria-label="conexaocatolica.com, página inicial">
              <NomeMarca />
            </Link>
          </div>

          {/* Centro: busca sempre à vista no computador */}
          <form action="/busca" role="search" className="cc-busca-campo">
            <label className="search-pill">
              <SearchIcon className="size-4 text-[var(--tinta-3)]" />
              <span className="sr-only">Buscar no portal</span>
              <input name="q" placeholder="Buscar notícias, santos, eventos" className="w-full bg-transparent text-[0.95rem] outline-none placeholder:text-[var(--tinta-3)]" />
            </label>
          </form>

          {/* Direita: ferramentas e a rádio ao vivo */}
          <div className="flex items-center justify-end gap-1 md:gap-1.5">
            <span className="lg:hidden">
              <Link href="/busca" className="cc-icone" aria-label="Buscar">
                <SearchIcon className="size-5" />
              </Link>
            </span>
            <span className="max-md:hidden">
              <ThemeToggle />
            </span>
            <A11yButton compact className="cc-icone" />
            <nav aria-label="Atalhos da rádio" className="cc-atalhos">
              {ATALHOS.map((a) => (
                <a key={a.label} href={a.href} target="_blank" rel="noopener" className="cc-atalho">
                  <svg viewBox="0 0 24 24" className="size-[1.15rem]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={a.d} />
                  </svg>
                  <span>{a.label}</span>
                </a>
              ))}
            </nav>
          </div>
        </div>
        <nav aria-label="Principal" className="cc-links">
          <ul className="scroll-x max-w-site flex md:justify-between">
            <li className="shrink-0">
              <Link href="/" aria-current={path === "/" ? "page" : undefined} className="cc-link">
                Início
              </Link>
            </li>
            {LINKS.map((l) => (
              <li key={l.href} className="shrink-0">
                <Link href={l.href} aria-current={ativo(l.href) ? "page" : undefined} className="cc-link">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>


      <InfoBar liturgyLabel={liturgyLabel} />
    </>
  );
}
