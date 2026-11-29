"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/site";

/**
 * Abas de baixo no celular e no tablet em pé: Início, Agenda, Bíblia, Terço e Loja (o resto fica no menu ☰ do topo).
 * No tablet a barra vai de margem a margem e ganha as abas marcadas com `tablet`.
 */
const ABAS: { href: string; label: string; d: string; ativo: (p: string) => boolean; tablet?: true }[] = [
  { href: "/", label: "Início", d: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z", ativo: (p: string) => p === "/" },
  {
    href: "/radio/sao-paulo",
    label: "Rádio",
    d: "M4.9 19.1a10 10 0 0 1 0-14.2M19.1 4.9a10 10 0 0 1 0 14.2M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4M12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z",
    ativo: (p: string) => p.startsWith("/radio"),
    tablet: true,
  },
  {
    href: "/noticias",
    label: "Notícias",
    d: "M4 5h13v14a1 1 0 0 0 1 1H6a2 2 0 0 1-2-2zM17 9h3v10a1 1 0 0 1-2 0M7.5 8.5h6M7.5 12h6M7.5 15.5h4",
    ativo: (p: string) => p.startsWith("/noticia") || p.startsWith("/conexao"),
    tablet: true,
  },
  { href: "/eventos", label: "Agenda", d: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 10h18M8 3v4M16 3v4", ativo: (p: string) => p.startsWith("/eventos") },
  {
    href: "/liturgia",
    label: "Liturgia",
    d: "M12 3v18M7.5 8h9M6 21h12",
    ativo: (p: string) => p.startsWith("/liturgia"),
    tablet: true,
  },
  { href: "/biblia/app", label: "Bíblia", d: "M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11M11.5 7v6M9 9.5h5", ativo: (p: string) => p.startsWith("/biblia") },
  {
    href: "/terco/app",
    label: "Terço",
    d: "M12 3.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM16.5 4.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM18.4 9.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM7.5 4.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM5.6 9.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM16.5 13.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM7.5 13.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM12 15.2v6.3M9.6 18h4.8",
    ativo: (p: string) => p.startsWith("/terco"),
  },
  {
    href: "/missas",
    label: "Missas",
    d: "M12 2.5v4M10 4.5h4M5 21V11l7-4.5 7 4.5v10M3 21h18M10 21v-4a2 2 0 0 1 4 0v4",
    ativo: (p: string) => p.startsWith("/missas"),
    tablet: true,
  },
  { href: SITE.loja, label: "Loja", d: "M5 8h14l-1 12.2a1 1 0 0 1-1 .8H7a1 1 0 0 1-1-.8zM9 8V6.5a3 3 0 0 1 6 0V8", ativo: () => false },
];

export function AbasCelular() {
  const path = usePathname();
  return (
    <nav className="nd-tabbar" aria-label="Navegação principal">
      {ABAS.map((a) => {
        const icone = (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={a.d} />
          </svg>
        );
        return a.href.startsWith("http") ? (
          <a key={a.href} href={a.href} className={a.tablet ? "so-tablet" : undefined}>
            {icone}
            {a.label}
          </a>
        ) : (
          <Link key={a.href} href={a.href} className={[a.ativo(path) && "on", a.tablet && "so-tablet"].filter(Boolean).join(" ") || undefined} aria-current={a.ativo(path) ? "page" : undefined}>
            {icone}
            {a.label}
          </Link>
        );
      })}
    </nav>
  );
}
