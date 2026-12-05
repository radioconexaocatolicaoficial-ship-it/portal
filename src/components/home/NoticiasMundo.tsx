"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CartaoMundo } from "@/lib/conexao-mundo";
import { ImagemCard } from "@/components/ImagemCard";

const LADO = 6;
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

function Card({ n, destaque, eager }: { n: CartaoMundo; destaque?: boolean; eager?: boolean }) {
  return (
    <Link className={`n-card${destaque ? " destaque" : ""}`} href={n.href} {...(n.externo ? { target: "_blank", rel: "noopener" } : {})}>
      <div className={`n-cover ${n.f}${n.image ? " foto" : ""}`}>
        {n.image ? (
          <ImagemCard src={n.image} loading={eager ? "eager" : "lazy"} />
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 2v6M9 5h6M5 22V12l7-4 7 4v10M10 22v-5h4v5" />
          </svg>
        )}
      </div>
      <div className="n-body">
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

/** Conexão Brasil e Mundo, no estilo da Minha diocese: manchete grande à esquerda e 6 cards sorteados à direita (2 linhas de 3, mesma altura), com título e 2 linhas de descrição. */
export function NoticiasMundo({ destaque, cartoes }: { destaque: CartaoMundo | null; cartoes: CartaoMundo[] }) {
  const [principal, setPrincipal] = useState(destaque);
  const [lado, setLado] = useState(() => cartoes.slice(0, LADO));

  useEffect(() => {
    const id = requestAnimationFrame(() => setLado(sortear(cartoes, LADO)));
    return () => cancelAnimationFrame(id);
  }, [cartoes]);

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
        if (grade.destaque && grade.destaque.id !== atual?.id) {
          atual = grade.destaque;
          setPrincipal(grade.destaque);
        }
        if (!novos.length || mesmaLista(pool, novos)) return;
        pool = novos;
        setLado(sortear(novos, LADO));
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

  if (!principal && lado.length === 0) return null;

  return (
    <div className="news-mundo">
      {principal && (
        <div className="mundo-destaque">
          <Card n={principal} destaque eager />
        </div>
      )}
      <ul className="mundo-lado">
        {lado.map((n) => (
          <li key={n.id}>
            <Card n={n} />
          </li>
        ))}
      </ul>
    </div>
  );
}
