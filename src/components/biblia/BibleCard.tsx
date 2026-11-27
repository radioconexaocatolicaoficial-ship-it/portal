"use client";

import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { useUltimaLeitura } from "@/components/biblia/leitor/estado";

const ATALHOS = [
  { aba: "biblia", nome: "Ler" },
  { aba: "ouvir", nome: "Ouvir" },
  { aba: "catecismo", nome: "Catecismo" },
  { aba: "documentos", nome: "Documentos" },
];

/**
 * Card da Bíblia (mesmo formato do site da rádio): leva ao app da Bíblia.
 * Salmo na numeração da Ave-Maria: Sl 118,105 (= 119,105 na numeração hebraica).
 */
export function BibleCard({ className = "" }: { className?: string }) {
  const ultima = useUltimaLeitura();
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

        <a href="/biblia/app" className="mt-4 block w-full rounded-xl bg-[var(--ouro)] py-3 text-center font-bold text-[var(--noite)]">
          Abrir o app da Bíblia
        </a>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {ATALHOS.map((a) => (
            <a key={a.aba} href={`/biblia/app#${a.aba}`} className="rounded-xl border border-white/30 bg-white/10 py-2.5 text-center text-sm font-bold text-white">
              {a.nome}
            </a>
          ))}
        </div>
        {ultima && (
          <a href="/biblia/app#continuar" className="mt-2 block text-center text-sm font-bold text-white/85 underline underline-offset-4">
            Continuar de {ultima.livro.nome} {ultima.cap}
          </a>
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
