"use client";

import { type ReactNode, useEffect, useState } from "react";
import type { AoVivo } from "@/lib/aovivo";
import { TransmissaoAoVivo } from "@/components/news/SuaDiocese";

/** Uma pergunta só por rodada para todas as seções da página. */
let pedido: Promise<Record<string, AoVivo>> | null = null;
let quando = 0;
const INTERVALO = 120_000;

function livesAgora() {
  if (!pedido || Date.now() - quando > INTERVALO / 2) {
    quando = Date.now();
    pedido = fetch("/api/aovivo", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
  }
  return pedido;
}

/**
 * Lado esquerdo de uma seção: a missa ao vivo da diocese quando há transmissão (YouTube do canal oficial ou
 * live cadastrada no painel); quando ela termina, volta o destaque (children). Confere a cada 2 minutos.
 */
export function DestaqueAoVivo({ secao, children }: { secao: string; children: ReactNode }) {
  const [live, setLive] = useState<AoVivo | null>(null);
  useEffect(() => {
    let vivo = true;
    const conferir = () => {
      if (document.visibilityState !== "visible") return;
      livesAgora().then((l) => {
        if (!vivo) return;
        const nova = l[secao] ?? null;
        setLive((atual) => (atual?.url === nova?.url ? atual : nova));
      });
    };
    conferir();
    const id = setInterval(conferir, INTERVALO);
    document.addEventListener("visibilitychange", conferir);
    return () => {
      vivo = false;
      clearInterval(id);
      document.removeEventListener("visibilitychange", conferir);
    };
  }, [secao]);
  return live ? <TransmissaoAoVivo v={live} /> : <>{children}</>;
}
