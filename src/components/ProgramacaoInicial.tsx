"use client";

import { useEffect } from "react";
import { definirProgramacao, type Programa } from "@/lib/programacao";

/**
 * Põe em uso a programação salva no painel (/admin/programacao): o layout entrega a lista junto com a página
 * (antes dos outros componentes, para não piscar a grade antiga) e o navegador ainda confere /api/programacao,
 * caso a página tenha vindo de um cache mais antigo que a última alteração.
 */
export function ProgramacaoInicial({ lista }: { lista: Programa[] }) {
  definirProgramacao(lista);
  useEffect(() => {
    let vivo = true;
    fetch("/api/programacao", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { programacao?: Programa[] } | null) => {
        if (vivo && d?.programacao) definirProgramacao(d.programacao);
      })
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, []);
  return null;
}
