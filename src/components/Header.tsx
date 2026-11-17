"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { A11yButton, ThemeToggle } from "./a11y/Acessibilidade";
import { SearchIcon } from "./icons";
import { PlayButton } from "./player/PlayButton";
import { StationSwitch } from "./player/StationSwitch";
import { InfoBar } from "./InfoBar";
import { NomeMarca } from "./Marca";

/** Páginas do portal na faixa de abas (a cor de cada uma aparece no menu lateral). */
const LINKS = [
  { href: "/eventos", label: "Eventos", cor: "#0f7a52" },
  { href: "/missas", label: "Missas", cor: "#8a6a14" },
  { href: "/catequese", label: "Catequese", cor: "#b45309" },
  { href: "/pastorais", label: "Pastorais", cor: "#be185d" },
  { href: "/radio/sao-paulo", label: "Rádio São Paulo", cor: "#123c9c" },
  { href: "/podcasts", label: "Podcasts", cor: "#7c3aed" },
  { href: "/liturgia", label: "Liturgia", cor: "#0e7490" },
  { href: "/dioceses", label: "Dioceses", cor: "#92400e" },
  { href: "/loja", label: "Loja", cor: "#c2410c" },
];

export type NavEditoria = { slug: string; name: string; color: string };

/** Menu lateral com todas as páginas, editorias e as rádios. */
function Menu({ editorias, liturgyLabel }: { editorias: NavEditoria[]; liturgyLabel: string }) {
  const ref = useRef<HTMLDialogElement>(null);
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

          <div className="mt-6 rounded-xl bg-[var(--nevoa)] p-4">
            <p className="text-sm font-bold">Ouça ao vivo</p>
            <StationSwitch tone="light" className="mt-2 w-full [&>button]:flex-1" />
            <PlayButton variant="pill" label="Ouvir agora" className="mt-3 w-full justify-center" />
          </div>

          <Link href="/liturgia" className="mt-4 flex items-center gap-2 text-sm font-semibold text-[var(--acento)] underline underline-offset-2">
            <span className="size-2.5 shrink-0 rounded-full ring-1 ring-[var(--linha)]" style={{ background: "var(--lit)" }} aria-hidden="true" />
            {liturgyLabel}
          </Link>

          <nav aria-label="Páginas do portal" className="mt-6">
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

          <nav aria-label="Editorias" className="mt-6">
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
            <span className="max-md:hidden">
              <PlayButton variant="pill" label="Ao vivo" className="cc-top-play" />
            </span>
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
