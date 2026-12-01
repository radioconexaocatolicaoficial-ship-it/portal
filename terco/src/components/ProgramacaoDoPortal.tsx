"use client";

import { useEffect } from "react";
import { definirProgramacao } from "@/lib/programacao";
import { SITE } from "@/lib/site";

/** Busca no portal a programação salva no painel (horários do terço ao vivo na rádio). Sem rede, fica a lista padrão. */
export function ProgramacaoDoPortal() {
  useEffect(() => {
    fetch(`${SITE.url}/api/programacao`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j && definirProgramacao(Array.isArray(j) ? j : j.programacao ?? j.lista ?? []))
      .catch(() => {});
  }, []);
  return null;
}
