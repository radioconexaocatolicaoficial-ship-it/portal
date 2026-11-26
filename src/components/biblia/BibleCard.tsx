"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import LIVROS from "@/lib/biblia-livros.json";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";

type Livro = { slug: string; nome: string; abrev: string; testamento: "AT" | "NT"; capitulos: number };
const livros = LIVROS as Livro[];

/**
 * Card da Bíblia (mesmo formato do site da rádio): escolhe livro e capítulo e abre a leitura.
 * Salmo na numeração da Ave-Maria: Sl 118,105 (= 119,105 na numeração hebraica).
 */
export function BibleCard({
  className = "",
  aoLer,
}: {
  className?: string;
  /** Quando informado, a leitura abre aqui mesmo, sem trocar de página. */
  aoLer?: (livro: string, cap: number, modo: "texto" | "livro") => void;
}) {
  const router = useRouter();
  const [livro, setLivro] = useState("");
  const [cap, setCap] = useState("");
  const atual = livros.find((l) => l.slug === livro);

  const ler = (modo: "texto" | "livro") => {
    if (!livro) return;
    if (aoLer) aoLer(livro, Number(cap || 1), modo);
    else router.push(`/biblia?l=${livro}&c=${cap || 1}`);
  };

  return (
    <section aria-label="Bíblia Sagrada" className={`bible-card ${className}`}>
      <div className="relative p-5">
        <svg viewBox="0 0 24 24" className="absolute right-4 top-4 size-20 text-white/10" fill="currentColor" aria-hidden="true">
          <path d="M10 2h4v6h6v4h-6v10h-4V12H4V8h6z" />
        </svg>
        <p className="text-xs font-bold text-white/70">73 livros</p>
        <h2 className="headline text-[1.7rem] font-extrabold leading-none text-white">Bíblia Sagrada</h2>
        <OuvirSecao />
        <p className="mt-1 text-sm italic text-white/75">Tradução Ave-Maria, Bíblia católica</p>

        <label className="mt-4 block">
          <span className="sr-only">Livro</span>
          <select
            value={livro}
            onChange={(e) => {
              setLivro(e.target.value);
              setCap("");
            }}
            className="bible-card-field"
          >
            <option value="">Selecione o livro</option>
            <optgroup label="Antigo Testamento">
              {livros.filter((l) => l.testamento === "AT").map((l) => (
                <option key={l.slug} value={l.slug}>{l.nome}</option>
              ))}
            </optgroup>
            <optgroup label="Novo Testamento">
              {livros.filter((l) => l.testamento === "NT").map((l) => (
                <option key={l.slug} value={l.slug}>{l.nome}</option>
              ))}
            </optgroup>
          </select>
        </label>
        <label className="mt-2 block">
          <span className="sr-only">Capítulo</span>
          <select value={cap} onChange={(e) => setCap(e.target.value)} disabled={!atual} className="bible-card-field">
            <option value="">Capítulo</option>
            {atual && Array.from({ length: atual.capitulos }, (_, i) => <option key={i + 1} value={i + 1}>Capítulo {i + 1}</option>)}
          </select>
        </label>
        <button type="button" onClick={() => ler("texto")} disabled={!livro} className="mt-3 w-full rounded-xl bg-[var(--ouro)] py-3 font-bold text-[var(--noite)] disabled:opacity-50">
          Ler capítulo
        </button>
        {aoLer && (
          <button type="button" onClick={() => ler("livro")} disabled={!livro} className="mt-2 w-full rounded-xl border border-white/40 bg-white/10 py-3 font-bold text-white disabled:opacity-50">
            Ler como livro
          </button>
        )}
      </div>

      <div className="relative h-44 overflow-hidden">
        <img src="/banners/midia.webp" alt="Estúdio da rádio com microfone, fones de ouvido, mesa de som e uma Bíblia aberta" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[70%_70%]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--manto)] via-[var(--manto)]/40 to-[var(--noite)]/85" />
        <blockquote className="relative flex h-full flex-col justify-end p-5 text-white">
          <p className="reading text-[1.05rem] italic leading-snug">“Vossa palavra é um facho que ilumina meus passos, uma luz em meu caminho.”</p>
          <footer className="mt-1 text-sm text-white/75">Salmo 118,105</footer>
        </blockquote>
      </div>
    </section>
  );
}
