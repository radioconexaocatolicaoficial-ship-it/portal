"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Abas de baixo no celular e no tablet em pé: Início, Notícias, Bíblia, Terço e Agenda (o resto fica no menu ☰ do topo). */
const ABAS = [
  { href: "/", label: "Início", d: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z", ativo: (p: string) => p === "/" },
  { href: "/noticias", label: "Notícias", d: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5", ativo: (p: string) => p.startsWith("/noticia") },
  { href: "/biblia/app", label: "Bíblia", d: "M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11M11.5 7v6M9 9.5h5", ativo: (p: string) => p.startsWith("/biblia") },
  {
    href: "/terco/app",
    label: "Terço",
    d: "M12 3.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM16.5 4.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM18.4 9.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM7.5 4.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM5.6 9.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM16.5 13.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM7.5 13.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM12 15.2v6.3M9.6 18h4.8",
    ativo: (p: string) => p.startsWith("/terco"),
  },
  { href: "/eventos", label: "Agenda", d: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 10h18M8 3v4M16 3v4", ativo: (p: string) => p.startsWith("/eventos") },
];

export function AbasCelular() {
  const path = usePathname();
  return (
    <nav className="nd-tabbar" aria-label="Navegação principal">
      {ABAS.map((a) => (
        <Link key={a.href} href={a.href} className={a.ativo(path) ? "on" : undefined} aria-current={a.ativo(path) ? "page" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={a.d} />
          </svg>
          {a.label}
        </Link>
      ))}
    </nav>
  );
}
