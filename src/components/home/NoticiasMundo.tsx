"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CartaoMundo } from "@/lib/conexao-mundo";
import { ImagemCard } from "@/components/ImagemCard";

/** Uma linha só de cards (pedido de 05/12/2026), sorteados a cada visita entre as notícias da seção. */
const LADO = 5;
const INTERVALO = 90_000;

function sortear(lista: CartaoMundo[], n: number) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia.slice(0, Math.min(n, copia.length));
}

function mesmaLista(a: CartaoMundo[], b: CartaoMundo[]) {
  if (a.length !== b.length) return false;
  return a.every((item, i) => item.id === b[i].id);
}

function Card({ n }: { n: CartaoMundo }) {
  return (
    <Link className="n-card cartao-modal" href={n.href} {...(n.externo ? { target: "_blank", rel: "noopener" } : {})}>
      <div className={`n-cover ${n.f}${n.image ? " foto" : ""}`}>
        {n.image ? (
          <ImagemCard src={n.image} />
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 2v6M9 5h6M5 22V12l7-4 7 4v10M10 22v-5h4v5" />
          </svg>
        )}
      </div>
      <div className="n-body cm-texto">
        <h3>{n.title}</h3>
        {n.summary && <p>{n.summary}</p>}
        {n.when && (
          <time>
            {n.fonte} · {n.when}
          </time>
        )}
      </div>
    </Link>
  );
}

/** Conexão Brasil e Conexão Mundo: uma linha de cards no formato 4:5, sorteados entre as notícias (a manchete entra no sorteio). */
export function NoticiasMundo({ destaque, cartoes }: { destaque: CartaoMundo | null; cartoes: CartaoMundo[] }) {
  const comManchete = (d: CartaoMundo | null, c: CartaoMundo[]) => (d ? [d, ...c.filter((n) => n.id !== d.id)] : c);
  const [lado, setLado] = useState(() => comManchete(destaque, cartoes).slice(0, LADO));

  useEffect(() => {
    const id = requestAnimationFrame(() => setLado(sortear(comManchete(destaque, cartoes), LADO)));
    return () => cancelAnimationFrame(id);
  }, [cartoes, destaque]);

  useEffect(() => {
    let pool = cartoes;
    let atual = destaque;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const r = await fetch("/api/conexao-mundo", { cache: "no-store" });
        if (!r.ok) return;
        const grade = (await r.json()) as { destaque?: CartaoMundo | null; cartoes?: CartaoMundo[] };
        const novos = grade.cartoes ?? [];
        const mudouManchete = !!grade.destaque && grade.destaque.id !== atual?.id;
        if (!mudouManchete && (!novos.length || mesmaLista(pool, novos))) return;
        atual = grade.destaque ?? atual;
        pool = novos.length ? novos : pool;
        setLado(sortear(comManchete(atual, pool), LADO));
      } catch {
        /* sem rede: tenta de novo na próxima rodada */
      }
    };
    const id = setInterval(check, INTERVALO);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", check);
    };
  }, [cartoes, destaque]);

  if (lado.length === 0) return null;

  return (
    <ul className="news4 linha-cards">
      {lado.map((n) => (
        <li key={n.id}>
          <Card n={n} />
        </li>
      ))}
    </ul>
  );
}
