"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useTransition } from "react";

type Item = { id: string; date: string };

/**
 * Atualização automática das notícias: consulta as últimas manchetes das fontes a cada 90 s
 * (e quando a aba volta a ficar visível). Se saiu notícia nova, atualiza a página em silêncio,
 * sem aviso, sem rolar a tela e sem perder o que está aberto (rádio, janelas, leitura).
 */
export function NewsUpdates({ knownIds, since, editoria, fontes }: { knownIds: string[]; since?: string; editoria?: string; fontes?: string[] }) {
  const router = useRouter();
  const known = useRef(new Set(knownIds));
  const newestSeen = useRef(since ?? "");
  const [, startTransition] = useTransition();
  const listaFontes = fontes?.join(",") ?? "";

  const check = useCallback(async () => {
    if (document.visibilityState !== "visible") return;
    try {
      const q = new URLSearchParams();
      if (editoria) q.set("editoria", editoria);
      if (listaFontes) q.set("fontes", listaFontes);
      const r = await fetch(`/api/ultimas${q.size ? `?${q}` : ""}`, { cache: "no-store" });
      if (!r.ok) return;
      const { items } = (await r.json()) as { items: Item[] };
      const fresh = items.filter((i) => !known.current.has(i.id) && i.date > newestSeen.current);
      if (!fresh.length) return;
      fresh.forEach((i) => known.current.add(i.id));
      newestSeen.current = fresh.reduce((m, i) => (i.date > m ? i.date : m), newestSeen.current);
      startTransition(() => router.refresh());
    } catch {
      /* sem rede: tenta de novo na próxima rodada */
    }
  }, [editoria, listaFontes, router]);

  useEffect(() => {
    const id = setInterval(check, 90_000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", check);
    };
  }, [check]);

  return null;
}
