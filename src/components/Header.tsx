"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { A11yButton, ThemeToggle } from "./a11y/Acessibilidade";
import { SearchIcon } from "./icons";
import { usePlayer } from "./player/PlayerProvider";
import { pedirInstalacao, useAppInstalado } from "./app/instalar";
import { REDES } from "./redes";
import { editoriaHref } from "@/lib/rotas";

type Pagina = { href: string; label: string; d: string; filhos?: Pagina[] };

/**
 * Menu principal (pedido do cliente em 24/11): Início | Conexão São Paulo | Conexão Santos | A Rádio | Eventos | Formação | Loja.
 * As páginas de cada seção aparecem no submenu (computador) e no menu lateral (celular).
 */
export const MENU: Pagina[] = [
  { href: "/", label: "Início", d: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" },
  // Conexão São Paulo e Conexão Santos com o mesmo modelo: Notícias, Missas na Catedral, Espaço do Músico, Espaço Litúrgico
  {
    href: "/conexaosaopaulo",
    label: "Conexão São Paulo",
    d: "M12 2v6M9 5h6M5 22V12l7-4 7 4v10M10 22v-5h4v5",
    filhos: [
      { href: "/conexaosaopaulo", label: "Notícias", d: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5" },
      { href: "/missas", label: "Missas na Catedral", d: "M7 3h10c0 4-2 7-5 7S7 7 7 3ZM12 10v8M8 21h8M10 18h4" },
      { href: "/musicos", label: "Espaço do Músico", d: "M9 18V6l11-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" },
      { href: "/liturgia", label: "Espaço Litúrgico", d: "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4M12 13v5M9.5 15.5h5" },
    ],
  },
  {
    href: "/conexaosantos",
    label: "Conexão Santos",
    d: "M2 18c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M12 2v6M9 5h6M6 15V11l6-3 6 3v4",
    filhos: [
      { href: "/conexaosantos", label: "Notícias", d: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5" },
      { href: "/missassantos", label: "Missas na Catedral", d: "M7 3h10c0 4-2 7-5 7S7 7 7 3ZM12 10v8M8 21h8M10 18h4" },
      { href: "/musicos", label: "Espaço do Músico", d: "M9 18V6l11-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" },
      { href: "/liturgia", label: "Espaço Litúrgico", d: "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4M12 13v5M9.5 15.5h5" },
    ],
  },
  {
    href: "/radio",
    label: "A Rádio",
    d: "M4 9a10 10 0 0 1 16 0M7 12a6 6 0 0 1 10 0M12 15a2 2 0 1 0 0 .01M12 17v5",
  },
  { href: "/eventos", label: "Eventos", d: "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4M8 14h3" },
  {
    href: "/formacao",
    label: "Formação",
    d: "M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5c-3-.5-6 0-8 1.5ZM12 6v14.5",
  },
  { href: "https://loja.conexaocatolica.com", label: "Loja", d: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" },
];

export type NavEditoria = { slug: string; name: string; color: string };

// Endereços das abas da Formação: o item "Formação" do menu fica marcado neles também
const ABAS_FORMACAO = ["/liturgiadiaria", "/bibliacatolica", "/missascatedrais", "/catequese", "/podcasts", "/formacaomusicos"];

const ativoEm = (path: string, link: string) => {
  if (link === "/formacao" && ABAS_FORMACAO.some((a) => path === a || path.startsWith(a + "/"))) return true;
  const href = link.split("#")[0]; // "/baixada-santista#paroquias" vale para a página /baixada-santista
  return href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
};

function Icone({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** Botão dourado "Ouvir rádio": play parado, equalizador tocando. */
export function OuvirAoVivo({ className = "" }: { className?: string }) {
  const { toggle, isPlaying, isCurrent, status, live } = usePlayer();
  const tocando = isPlaying(live);
  const carregando = isCurrent(live) && status === "loading";
  return (
    <button
      type="button"
      onClick={() => toggle(live)}
      className={`nd-live-btn ${tocando ? "is-playing" : ""} ${className}`}
      aria-pressed={tocando}
    >
      {tocando ? (
        <span className="nd-eq" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
      ) : (
        <svg className="nd-live-play" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 5.5v13l10.5-6.5z" />
        </svg>
      )}
      <span>{carregando ? "Conectando…" : tocando ? "Tocando" : "Ouvir rádio"}</span>
    </button>
  );
}

/**
 * Botão do app ao lado do "Ouvir ao vivo" (só no celular): sem o app, instala ou mostra o guia;
 * com o app instalado, abre a rádio.
 */
function BotaoApp({ noMenu = false }: { noMenu?: boolean }) {
  const instalado = useAppInstalado();
  return (
    <a
      className={noMenu ? "nd-mn-app" : "nd-app-btn"}
      href={instalado ? "/app" : "/app#instalar"}
      aria-label={instalado ? "Abrir o app da rádio" : "Baixar o app da rádio"}
      onClick={(e) => {
        if (instalado) return;
        e.preventDefault();
        void pedirInstalacao();
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="6" y="2.5" width="12" height="19" rx="2.6" />
        <path d="M10.5 18.5h3" />
        {instalado ? <path d="M9.5 9.5l5 2.5-5 2.5z" fill="currentColor" /> : <path d="M12 7v6.5M9.3 10.8 12 13.5l2.7-2.7" />}
      </svg>
      <span>{noMenu ? (instalado ? "Abrir o app da rádio" : "Baixar o app da rádio") : "App"}</span>
    </a>
  );
}

/**
 * Menu lateral (celular e tablet), minimalista: as seções em lista, e as que têm páginas internas
 * abrem e fecham numa seta (todas começam fechadas).
 */
function Menu({ editorias }: { editorias: NavEditoria[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const fechar = () => ref.current?.close();

  return (
    <>
      <button type="button" className="nd-icone nd-menu-btn" onClick={() => ref.current?.showModal()} aria-haspopup="dialog" aria-label="Abrir o menu">
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M4 6.5h16M4 12h16M4 17.5h16" />
        </svg>
      </button>
      <dialog
        ref={ref}
        className="cc-menu nd-menu"
        aria-label="Menu do portal"
        onClick={(e) => {
          if (e.target === e.currentTarget || (e.target as HTMLElement).closest("a")) fechar();
        }}
      >
        <div className="cc-menu-inner">
          <div className="flex items-center justify-between">
            <Image src="/modelo/logo.webp" alt="Rádio Conexão Católica" width={488} height={201} className="nd-menu-logo" />
            <button type="button" onClick={fechar} className="nd-menu-fechar" aria-label="Fechar o menu">
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <OuvirAoVivo className="mt-5 w-full justify-center" />
          <BotaoApp noMenu />

          {/* Busca no menu: no celular a lupa do topo dá lugar ao botão do app */}
          <form action="/busca" role="search" className="nd-mn-busca">
            <SearchIcon className="size-5" />
            <input type="search" name="q" placeholder="Buscar no portal" aria-label="Buscar no portal" enterKeyHint="search" />
          </form>

          <nav aria-label="Páginas" className="nd-menu-nav">
            <ul>
              {MENU.map((m, i) => (
                <li key={m.href + m.label} style={{ "--i": i } as React.CSSProperties}>
                  {m.filhos ? (
                    <details className="nd-mn-grupo">
                      <summary className="nd-menu-link" aria-current={ativoEm(path, m.href) || m.filhos.some((f) => ativoEm(path, f.href)) ? "page" : undefined}>
                        <span className="nd-menu-ic">
                          <Icone d={m.d} />
                        </span>
                        <span className="nd-mn-rotulo">{m.label}</span>
                        <svg className="nd-mn-seta" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </summary>
                      <ul className="nd-menu-sub">
                        {m.filhos.map((f) => (
                          <li key={f.href}>
                            <Link href={f.href} aria-current={ativoEm(path, f.href) ? "page" : undefined}>
                              {f.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : (
                    <Link href={m.href} className="nd-menu-link" aria-current={ativoEm(path, m.href) ? "page" : undefined}>
                      <span className="nd-menu-ic">
                        <Icone d={m.d} />
                      </span>
                      <span className="nd-mn-rotulo">{m.label}</span>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <section className="nd-mn-redes" aria-labelledby="nd-mn-redes-t">
            <h2 id="nd-mn-redes-t">Siga a rádio</h2>
            <ul>
              {REDES.map((r) => (
                <li key={r.n}>
                  <a href={r.u} target="_blank" rel="noopener" className={`nd-mn-rede rede-${r.n.toLowerCase()}`}>
                    <span className="nd-mn-rede-ic" aria-hidden="true">
                      <svg viewBox="0 0 24 24" className={r.f ? "f" : undefined}>
                        {r.s}
                      </svg>
                    </span>
                    {r.n}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <details className="nd-menu-editorias">
            <summary>Editorias de notícias</summary>
            <ul>
              {editorias.map((e) => (
                <li key={e.slug}>
                  <Link href={editoriaHref(e.slug)}>
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: e.color }} aria-hidden="true" />
                    {e.name}
                  </Link>
                </li>
              ))}
            </ul>
          </details>

          <div className="nd-menu-ferramentas">
            <ThemeToggle />
            <A11yButton />
          </div>
        </div>
      </dialog>
    </>
  );
}

/** Topo azul-marinho com desfoque (modelo MKTCenter): marca, 6 seções, busca e "Ouvir ao vivo". */
export function Header({ editorias }: { editorias: NavEditoria[]; liturgyLabel?: string }) {
  const path = usePathname();
  // Uma seção acesa por vez: primeiro a que é a própria página; senão, a primeira que tem a página no submenu.
  const secaoAtual = MENU.find((m) => ativoEm(path, m.href) && (m.href !== "/" || path === "/")) ?? MENU.find((m) => m.filhos?.some((f) => ativoEm(path, f.href)));

  return (
    <header className="site-header nd-top">
      <div className="nd-top-in max-w-site">
        <Link href="/" className="nd-brand" aria-label="Rádio Conexão Católica, página inicial">
          <Image src="/modelo/logo.webp" alt="Rádio Conexão Católica" width={488} height={201} priority />
        </Link>

        <nav className="nd-nav" aria-label="Principal">
          <ul>
            {MENU.map((m) => (
              <li key={m.href} className={m.filhos ? "nd-tem-sub" : undefined}>
                <Link href={m.href} aria-current={m === secaoAtual ? "page" : undefined}>
                  {m.label}
                </Link>
                {m.filhos && (
                  <div className="nd-sub">
                    <ul>
                      {m.filhos.map((f) => (
                        <li key={f.href}>
                          <Link href={f.href} aria-current={ativoEm(path, f.href) ? "page" : undefined}>
                            <span className="nd-sub-ic">
                              <Icone d={f.d} />
                            </span>
                            {f.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="nd-tools">
          <Link href="/busca" className="nd-icone" aria-label="Buscar no portal">
            <SearchIcon className="size-5" />
          </Link>
          <span className="nd-so-largo">
            <ThemeToggle className="nd-icone" />
          </span>
          <span className="nd-so-largo">
            <A11yButton compact className="nd-icone" />
          </span>
          <BotaoApp />
          <OuvirAoVivo />
          <Menu editorias={editorias} />
        </div>
      </div>
    </header>
  );
}
