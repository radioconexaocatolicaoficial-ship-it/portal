"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { SITE } from "@/lib/site";
import { MENU } from "./Header";

const ABAS = [
  { href: "/", label: "Início", d: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z", ativo: (p: string) => p === "/" },
  { href: "/noticias", label: "Notícias", d: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5", ativo: (p: string) => p.startsWith("/noticia") },
  { href: "/radio", label: "Rádio", d: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2", ativo: (p: string) => p.startsWith("/radio") },
  { href: "/eventos", label: "Agenda", d: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 10h18M8 3v4M16 3v4", ativo: (p: string) => p.startsWith("/eventos") },
];

const REDES = [
  { n: "Instagram", u: SITE.social.instagram, d: "M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3ZM12 7.8a4.2 4.2 0 1 0 0 8.4 4.2 4.2 0 0 0 0-8.4ZM17.4 6.6h.01" },
  { n: "YouTube", u: SITE.social.youtube, d: "M3 7.5C3 6 4 5 5.5 5h13C20 5 21 6 21 7.5v9c0 1.5-1 2.5-2.5 2.5h-13C4 19 3 18 3 16.5zM10 9v6l5-3z" },
  { n: "Facebook", u: SITE.social.facebook, d: "M14 21v-8h3l.5-3.5H14V7.6c0-1 .3-1.6 1.7-1.6h1.8V3c-.4 0-1.4-.1-2.7-.1C12.2 2.9 10.5 4.5 10.5 7.3v2.2H7.5V13h3v8" },
  { n: "TikTok", u: SITE.social.tiktok, d: "M16.6 2.5c.4 2.4 1.9 3.9 4.3 4.1v3.4a7.4 7.4 0 0 1-4.3-1.4v6.5a6 6 0 1 1-6-6h1v3.5a2.6 2.6 0 1 0 1.8 2.4V2.5z" },
  { n: "WhatsApp", u: SITE.whatsapp, d: "M20.5 3.5A11.8 11.8 0 0 0 1.9 17.7L.5 23.5l6-1.6A11.8 11.8 0 0 0 20.5 3.5ZM12 21.3c-1.8 0-3.5-.5-5-1.4l-3.6.9 1-3.5A9.4 9.4 0 1 1 12 21.3Z" },
];

/** Barra de abas do celular (modelo): Início, Notícias, Rádio, Agenda e Mais (folha com as outras seções). */
export function AbasCelular() {
  const path = usePathname();
  const folha = useRef<HTMLDialogElement>(null);
  const fechar = () => folha.current?.close();
  const outras = MENU.filter((m) => !["/noticias", "/radio", "/eventos"].includes(m.href));

  return (
    <>
      <nav className="nd-tabbar" aria-label="Navegação do celular">
        {ABAS.map((a) => (
          <Link key={a.href} href={a.href} className={a.ativo(path) ? "on" : undefined} aria-current={a.ativo(path) ? "page" : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={a.d} />
            </svg>
            {a.label}
          </Link>
        ))}
        <button type="button" onClick={() => folha.current?.showModal()} aria-haspopup="dialog">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 10.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2ZM12 10.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2ZM19 10.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z" />
          </svg>
          Mais
        </button>
      </nav>

      <dialog
        ref={folha}
        className="nd-sheet"
        aria-label="Mais seções"
        onClick={(e) => {
          if (e.target === e.currentTarget || (e.target as HTMLElement).closest("a")) fechar();
        }}
      >
        <div className="nd-grip" aria-hidden="true" />
        <div className="nd-sheet-topo">
          <Image src="/modelo/logo.webp" alt="Rádio Conexão Católica" width={488} height={201} />
          <button type="button" onClick={fechar} aria-label="Fechar">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <nav aria-label="Mais seções" className="nd-sheet-menu">
          {outras.map((m) => (
            <div key={m.href}>
              <Link href={m.href}>{m.label}</Link>
              {m.filhos && (
                <ul>
                  {m.filhos
                    .filter((f) => f.href !== m.href)
                    .map((f) => (
                      <li key={f.href}>
                        <Link href={f.href}>{f.label}</Link>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          ))}
          <div>
            <Link href="/app">Abrir o app</Link>
          </div>
        </nav>
        <ul className="nd-sheet-redes" aria-label="Redes sociais da rádio">
          {REDES.map((r) => (
            <li key={r.n}>
              <a href={r.u} target="_blank" rel="noopener" aria-label={r.n}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={r.d} />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
