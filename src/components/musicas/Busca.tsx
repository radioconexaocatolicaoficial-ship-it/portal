"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

/** Busca entre todas as músicas (por título) e filtro por momento da missa. */
type Item = { s: string; t: string; m: string; v: number };

const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** "Canto de Apresentação das Oferendas" -> "Apresentação das Oferendas" (rótulo curto do filtro). */
const curto = (m: string) =>
  m
    .replace(/^Canto (de|da|do|das|dos)\s+/i, "")
    .replace(/^Música (de|da|do)\s+/i, "");

export function Busca({ cabecalho }: { cabecalho?: React.ReactNode }) {
  const [itens, setItens] = useState<Item[] | null>(null);
  const [q, setQ] = useState("");
  const [momento, setMomento] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    fetch("/musicas/indice.json")
      .then((r) => r.json())
      .then((d: Item[]) => vivo && setItens(d))
      .catch(() => vivo && setItens([]));
    return () => {
      vivo = false;
    };
  }, []);

  const momentos = useMemo(() => {
    if (!itens) return [];
    const conta = new Map<string, number>();
    for (const i of itens) if (i.m) conta.set(i.m, (conta.get(i.m) ?? 0) + 1);
    return [...conta.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 14)
      .map(([m]) => m);
  }, [itens]);

  const resultado = useMemo(() => {
    if (!itens) return [];
    const termos = norm(q).split(/\s+/).filter(Boolean);
    return itens.filter(
      (i) =>
        (!momento || i.m === momento) &&
        termos.every((t) => norm(i.t).includes(t)),
    );
  }, [itens, q, momento]);

  return (
    <div className="mp-busca mp-duas">
      <div className="mp-col-esq">
        {cabecalho}
        <label className="search-pill mt-3">
          <svg
            viewBox="0 0 24 24"
            className="size-5 text-[var(--tinta-3)]"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <span className="sr-only">Nome da música</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Nome da música, por exemplo: Santo, Pai Nosso, Maria…"
            className="w-full bg-transparent text-base outline-none"
          />
        </label>

        {momentos.length > 0 && (
          <div
            className="mt-3 flex flex-wrap gap-2"
            role="group"
            aria-label="Filtrar por momento da missa"
          >
            <button
              type="button"
              className="chip"
              aria-pressed={!momento}
              onClick={() => setMomento(null)}
            >
              Todas
            </button>
            {momentos.map((m) => (
              <button
                key={m}
                type="button"
                className="chip"
                aria-pressed={momento === m}
                onClick={() => setMomento(momento === m ? null : m)}
              >
                {curto(m)}
              </button>
            ))}
          </div>
        )}

        {itens && (
          <p className="mt-4 text-sm text-[var(--tinta-2)]" role="status">
            {resultado.length.toLocaleString("pt-BR")}{" "}
            {resultado.length === 1 ? "música" : "músicas"}
            {resultado.length > 60 ? ", mostrando as 60 primeiras" : ""}
          </p>
        )}
      </div>

      {!itens ? (
        <p className="mt-4 text-[var(--tinta-2)]">Carregando o repertório…</p>
      ) : (
        <>
          <ul className="mp-resultados">
            {resultado.slice(0, 60).map((i) => (
              <li key={i.s}>
                <Link href={`/musicas/${encodeURIComponent(i.s)}`}>
                  <span className="font-semibold">{i.t}</span>
                  {i.m && (
                    <span className="text-sm text-[var(--tinta-2)]">
                      {curto(i.m)}
                    </span>
                  )}
                  {i.v ? <span className="mp-tem-video">com vídeo</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
