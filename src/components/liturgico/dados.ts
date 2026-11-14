"use client";

import { useEffect, useState } from "react";
import type { Celebracao } from "@/lib/musicas";

/** Liturgia de um dia, como devolvida por /api/liturgia?data=aaaa-mm-dd. */
export type Leitura = { referencia: string; titulo?: string; texto: string; refrao?: string };
export type LiturgiaDia = {
  ok: true;
  data: string;
  celebracao: string;
  cor: { nome: string; hex: string };
  primeira: Leitura | null;
  salmo: Leitura | null;
  segunda: Leitura | null;
  evangelho: Leitura | null;
  antifonas: { entrada?: string; comunhao?: string } | null;
  oracoes: { coleta?: string; oferendas?: string; comunhao?: string } | null;
};

type Estado<T> = T | "carregando" | "erro";

const cacheLiturgia = new Map<string, Promise<LiturgiaDia | null>>();
const cacheCelebracao = new Map<string, Promise<Celebracao | null>>();

function buscarLiturgia(iso: string) {
  let p = cacheLiturgia.get(iso);
  if (!p) {
    p = fetch(`/api/liturgia?data=${iso}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => (j?.ok ? (j as LiturgiaDia) : null))
      .catch(() => null);
    cacheLiturgia.set(iso, p);
    p.then((v) => v || cacheLiturgia.delete(iso));
  }
  return p;
}

function buscarCelebracao(slug: string) {
  let p = cacheCelebracao.get(slug);
  if (!p) {
    p = fetch(`/musicas/dias/${slug}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Celebracao>) : null))
      .catch(() => null);
    cacheCelebracao.set(slug, p);
  }
  return p;
}

function usePromessa<T>(chave: string | null | undefined, buscar: (c: string) => Promise<T | null>): Estado<T> | null {
  const [valores, setValores] = useState<Record<string, Estado<T>>>({});
  useEffect(() => {
    if (!chave || valores[chave]) return;
    let vivo = true;
    buscar(chave).then((v) => vivo && setValores((t) => ({ ...t, [chave]: v ?? "erro" })));
    return () => {
      vivo = false;
    };
  }, [chave, valores, buscar]);
  if (!chave) return null;
  return valores[chave] ?? "carregando";
}

/** Leituras, salmo e antífonas de um dia ("aaaa-mm-dd"). */
export const useLiturgia = (iso: string | null | undefined) => usePromessa(iso, buscarLiturgia);
/** Sugestões de cantos de uma celebração do Músicas para Missa (inclui a leitura em linhas, como no lecionário). */
export const useCelebracao = (slug: string | null | undefined) => usePromessa(slug, buscarCelebracao);

/** Estrofes do salmo: o texto vem com "– " no começo de cada estrofe. */
export function estrofesDoSalmo(texto: string) {
  return texto
    .split(/\n+/)
    .map((e) => e.replace(/^[–—-]\s*/, "").trim())
    .filter(Boolean);
}

/** Quebra uma estrofe em linhas de respiração (nas vírgulas, pontos e dois-pontos). */
export const linhasDe = (estrofe: string) =>
  estrofe
    // Sem "lookbehind" (iOS antigo não entende): marca o ponto de quebra e depois divide
    .replace(/([,;:.!?])\s+/g, "$1\u0000")
    .split("\u0000")
    .map((l) => l.trim())
    .filter(Boolean);

/** Tira os números dos versículos ("10Uma mulher" -> "Uma mulher"): eles não são lidos em voz alta. */
export const semVersiculos = (texto: string) => texto.replace(/(^|[\s“"(\[])\d{1,3}(?=[A-Za-zÀ-ÿ“"«(\[])/g, "$1");

/** Tempo aproximado de leitura em voz alta, num ritmo calmo de proclamação (cerca de 110 palavras por minuto). */
export function tempoDeLeitura(texto: string) {
  const palavras = semVersiculos(texto).split(/\s+/).filter(Boolean).length;
  const seg = Math.max(20, Math.round((palavras / 110) * 6) * 10); // arredondado de 10 em 10 s
  const min = Math.floor(seg / 60);
  const resto = seg % 60;
  return { palavras, rotulo: min ? `${min} min${resto ? ` e ${resto} s` : ""}` : `${resto} s` };
}

/**
 * Ano litúrgico de uma data: começa no 1º domingo do Advento (o domingo entre 27/11 e 3/12).
 * Domingos seguem o ciclo A, B, C; os dias de semana, os anos I (ímpar) e II (par).
 */
export function anoLiturgico(iso: string) {
  const [a] = iso.split("-").map(Number);
  const inicioAdvento = (ano: number) => {
    const d = new Date(Date.UTC(ano, 11, 3));
    d.setUTCDate(3 - d.getUTCDay()); // domingo entre 27/11 e 3/12
    return d.toISOString().slice(0, 10);
  };
  const termina = iso >= inicioAdvento(a) ? a + 1 : a;
  const ciclo = (["C", "A", "B"] as const)[termina % 3];
  return { ciclo, semana: termina % 2 === 0 ? "II" : "I" };
}

/** Separa os números de versículo do texto: "12Meus queridos" -> [{ v: "12", t: "Meus queridos" }]. */
export function versiculos(texto: string) {
  return texto
    .split(/(?=\b\d{1,3}(?=[A-Za-zÀ-ÿ“"«(\[]))/)
    .map((pedaco: string) => {
      const m = pedaco.match(/^(\d{1,3})([\s\S]*)$/);
      return m ? { v: m[1], t: m[2] } : { v: "", t: pedaco };
    })
    .filter((x) => x.t.trim());
}

/** Soma dias a uma data "aaaa-mm-dd". */
export function somarDias(iso: string, n: number) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Calendário do Músicas para Missa (data -> celebração), para achar a leitura em linhas de sentido. */
let calendario: Promise<Record<string, { t: string; s: string }> | null> | null = null;
export function buscarCalendario() {
  calendario ??= fetch("/musicas/calendario.json")
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
  return calendario;
}
