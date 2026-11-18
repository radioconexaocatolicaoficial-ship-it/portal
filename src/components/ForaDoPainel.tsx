"use client";

import { usePathname } from "next/navigation";

/** Partes do site (cabeçalho, rodapé, players) que não aparecem nas páginas do painel admin. */
export function ForaDoPainel({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return <>{children}</>;
}
