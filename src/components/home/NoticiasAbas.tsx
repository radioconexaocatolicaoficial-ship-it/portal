"use client";

import Link from "next/link";
import { useState } from "react";
import { ImagemCard } from "@/components/ImagemCard";

export type FiltroNoticia = "all" | "smp" | "santos" | "radio" | "igreja";
export type NoticiaCapa = { id: string; href: string; title: string; summary: string; image: string | null; src: string; when: string; f: Exclude<FiltroNoticia, "all"> };

const ABAS: { f: FiltroNoticia; nome: string }[] = [
  { f: "all", nome: "Todas" },
  { f: "smp", nome: "São Miguel Paulista" },
  { f: "santos", nome: "Santos" },
  { f: "radio", nome: "Da rádio" },
  { f: "igreja", nome: "Igreja no mundo" },
];

const ICONE: Record<NoticiaCapa["f"], string> = {
  smp: "M12 2v6M9 5h6M5 22V12l7-4 7 4v10M10 22v-5h4v5",
  santos: "M2 18c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M12 2v6M9 5h6M6 15V11l6-3 6 3v4",
  radio: "M4 9a10 10 0 0 1 16 0M7 12a6 6 0 0 1 10 0M12 13a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM12 17v5",
  igreja: "M12 2v4M10 4h4M6 22V10l6-4 6 4v12M3 22h18M10 22v-6h4v6",
};
const ROTULO: Record<NoticiaCapa["f"], string> = { smp: "São Miguel Paulista", santos: "Santos", radio: "Rádio", igreja: "Igreja" };

/** Notícias com abas (modelo): 1 manchete grande e as demais em cartões; no celular, 1 grande e lista compacta. */
export function NoticiasAbas({ grupos }: { grupos: Record<FiltroNoticia, NoticiaCapa[]> }) {
  const [f, setF] = useState<FiltroNoticia>("all");
  const escolher = setF;
  const lista = grupos[f];

  return (
    <>
      <div className="tabs" role="tablist" aria-label="Filtrar notícias">
        {ABAS.filter((a) => a.f === "all" || grupos[a.f].length > 0).map((a) => (
          <button key={a.f} type="button" role="tab" aria-selected={f === a.f} aria-controls="lista-noticias" onClick={() => escolher(a.f)}>
            {a.nome}
          </button>
        ))}
      </div>
      <div className="news" id="lista-noticias" role="tabpanel" key={f}>
        {lista.length === 0 && <p className="news-vazio">Sem notícias novas desta fonte agora. Veja as outras abas.</p>}
        {lista.map((n, i) => (
          <Link key={n.id} className={`n-card${i === 0 ? " lead-card" : ""}`} href={n.href} style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`n-cover ${n.f}${n.image ? " foto" : ""}`}>
              {n.image ? (
                <ImagemCard src={n.image} loading={i < 3 ? "eager" : "lazy"} />
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={ICONE[n.f]} />
                </svg>
              )}
              <span className="n-src">{ROTULO[n.f]}</span>
            </div>
            <div className="n-body">
              <h3>{n.title}</h3>
              {i === 0 && n.summary && <p>{n.summary}</p>}
              <time>
                {n.src} · {n.when}
              </time>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
