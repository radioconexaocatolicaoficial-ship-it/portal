"use client";

import { usePathname } from "next/navigation";

/** Telas sem cabeçalho, rodapé e players do portal: o painel admin, o terço e a Bíblia (telas de app). */
const semMoldura = (p: string | null) => !!p && (p.startsWith("/admin") || p === "/terco/app" || p === "/biblia/app");

/** Partes do site (cabeçalho, rodapé, players) que não aparecem no painel admin nem nas telas do app. */
export function ForaDoPainel({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (semMoldura(pathname)) return null;
  return <>{children}</>;
}
