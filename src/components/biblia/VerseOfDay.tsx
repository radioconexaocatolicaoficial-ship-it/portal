"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useClock } from "@/lib/useClock";
import { abrirBiblia } from "./leitor/estado";

/**
 * Passagens conhecidas; o versículo do dia gira por esta lista conforme a data.
 * Salmos na numeração da Bíblia Ave-Maria (grega): "O Senhor é meu pastor" é o Sl 22.
 */
const REFS: [slug: string, nome: string, cap: number, from: number, to?: number][] = [
  ["sao-joao", "Jo", 3, 16],
  ["salmos", "Sl", 22, 1, 4],
  ["filipenses", "Fl", 4, 13],
  ["romanos", "Rm", 8, 28],
  ["isaias", "Is", 41, 10],
  ["jeremias", "Jr", 29, 11],
  ["sao-mateus", "Mt", 11, 28, 29],
  ["i-corintios", "1Cor", 13, 4, 7],
  ["proverbios", "Pr", 3, 5, 6],
  ["salmos", "Sl", 90, 1, 2],
  ["josue", "Js", 1, 9],
  ["sao-lucas", "Lc", 1, 38],
  ["sao-joao", "Jo", 14, 6],
  ["salmos", "Sl", 45, 2],
  ["sao-mateus", "Mt", 5, 3, 9],
  ["galatas", "Gl", 5, 22, 23],
  ["sao-joao", "Jo", 15, 12, 13],
  ["efesios", "Ef", 2, 8],
  ["i-sao-pedro", "1Pd", 5, 7],
  ["lamentacoes", "Lm", 3, 22, 23],
  ["sao-mateus", "Mt", 6, 33],
  ["salmos", "Sl", 120, 1, 2],
  ["hebreus", "Hb", 11, 1],
  ["sao-marcos", "Mc", 9, 23],
  ["ii-timoteo", "2Tm", 1, 7],
  ["sabedoria", "Sb", 3, 1],
  ["sao-joao", "Jo", 11, 25],
  ["romanos", "Rm", 12, 12],
  ["eclesiastes", "Ecl", 3, 1],
  ["i-sao-joao", "1Jo", 4, 16],
];

/** `modal`: "Ler o capítulo" abre o leitor da página (abrirBiblia) em vez de ir para /biblia. */
export function VerseOfDay({ tone = "light", modal = false }: { tone?: "light" | "dark"; modal?: boolean }) {
  const clock = useClock();
  const [verse, setVerse] = useState<{ text: string; ref: string; href: string; slug: string; cap: number; from: number } | null>(null);

  const dayIndex = clock ? Math.floor((clock.getTime() - 3 * 3600_000) / 86_400_000) % REFS.length : null;

  useEffect(() => {
    if (dayIndex === null) return;
    const [slug, abrev, cap, from, to] = REFS[dayIndex];
    let alive = true;
    fetch(`/biblia/${slug}.json`)
      .then((r) => r.json())
      .then((d: { capitulos: [number, string][][] }) => {
        if (!alive) return;
        const end = to ?? from;
        const text = d.capitulos[cap - 1]
          .filter(([n]) => n >= from && n <= end)
          .map(([, t]) => t)
          .join(" ");
        setVerse({ text, ref: `${abrev} ${cap},${from}${to ? `-${to}` : ""}`, href: `/biblia?l=${slug}&c=${cap}`, slug, cap, from });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [dayIndex]);

  const dark = tone === "dark";
  return (
    <section className={`rounded-lg p-5 ${dark ? "bg-[var(--manto)] text-white" : "border border-[var(--linha)]"}`} aria-label="Versículo do dia">
      <p className={`text-sm font-semibold ${dark ? "text-[var(--ouro)]" : "text-[var(--lit-texto)]"}`}>Versículo do dia</p>
      <blockquote className="reading mt-2 min-h-[4.5rem] text-[1.08rem] leading-relaxed">{verse ? `“${verse.text}”` : <span className="opacity-60">Abrindo a Palavra…</span>}</blockquote>
      {verse && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="font-bold">{verse.ref}</span>
          {modal ? (
            <button type="button" onClick={() => abrirBiblia(verse.slug, verse.cap, verse.from)} className={`text-sm font-semibold hover:underline ${dark ? "text-[var(--ouro)]" : "text-[var(--acento)]"}`}>
              Ler o capítulo
            </button>
          ) : (
            <Link href={verse.href} className={`text-sm font-semibold hover:underline ${dark ? "text-[var(--ouro)]" : "text-[var(--acento)]"}`}>
              Ler o capítulo
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
