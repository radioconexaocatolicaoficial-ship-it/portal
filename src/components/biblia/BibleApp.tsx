"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import LIVROS from "@/lib/biblia-livros.json";

type Livro = { slug: string; nome: string; abrev: string; testamento: "AT" | "NT"; capitulos: number };
type LivroData = { nome: string; capitulos: [number, string][][] };

const livros = LIVROS as Livro[];
const bySlug = new Map(livros.map((l) => [l.slug, l]));
const KEY_POS = "cc-biblia-pos";
const KEY_FONT = "cc-biblia-fonte";

const cache = new Map<string, Promise<LivroData>>();
function loadLivro(slug: string) {
  if (!cache.has(slug)) cache.set(slug, fetch(`/biblia/${slug}.json`).then((r) => r.json()));
  return cache.get(slug)!;
}

function readStore<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeStore(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* navegação privada */
  }
}

type View = "livros" | "capitulos" | "leitura";

/** Bíblia em formato de app: livros, capítulos e leitura, tudo numa tela. */
export function BibleApp() {
  const [pos, setPos] = useState<{ livro: string; cap: number } | null>(null);
  const [view, setView] = useState<View>("livros");
  const [pickLivro, setPickLivro] = useState<Livro | null>(null);
  const [data, setData] = useState<LivroData | null>(null);
  const [loading, setLoading] = useState(false);
  const [font, setFont] = useState(1.15);
  const [selected, setSelected] = useState<number[]>([]);
  const [filter, setFilter] = useState("");
  const [copied, setCopied] = useState(false);
  const [lastRead, setLastRead] = useState<{ livro: string; cap: number } | null>(null);

  // Lê a posição do endereço (?l=sao-joao&c=3) ou a última leitura salva.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const l = p.get("l");
    const c = Number(p.get("c") ?? 1);
    const saved = readStore<{ livro: string; cap: number } | null>(KEY_POS, null);
    const savedFont = readStore<number>(KEY_FONT, 1.15);
    queueMicrotask(() => {
      setFont(savedFont);
      setLastRead(saved);
      if (l && bySlug.has(l)) {
        setPos({ livro: l, cap: Math.min(Math.max(1, c || 1), bySlug.get(l)!.capitulos) });
        setView("leitura");
      }
    });
  }, []);

  useEffect(() => {
    if (!pos) return;
    let alive = true;
    queueMicrotask(() => alive && setLoading(true));
    loadLivro(pos.livro)
      .then((d) => alive && setData(d))
      .finally(() => alive && setLoading(false));
    writeStore(KEY_POS, pos);
    const url = `/biblia?l=${pos.livro}&c=${pos.cap}`;
    window.history.replaceState(null, "", url);
    window.scrollTo({ top: 0 });
    return () => {
      alive = false;
    };
  }, [pos]);

  const livro = pos ? bySlug.get(pos.livro)! : null;
  const verses = useMemo(
    () => (data && pos && data.nome === livro?.nome ? data.capitulos[pos.cap - 1] ?? [] : []),
    [data, pos, livro],
  );

  const go = useCallback((slug: string, cap: number) => {
    setSelected([]);
    setPos({ livro: slug, cap });
    setView("leitura");
  }, []);

  const step = (dir: 1 | -1) => {
    if (!pos || !livro) return;
    const next = pos.cap + dir;
    if (next >= 1 && next <= livro.capitulos) return go(pos.livro, next);
    const i = livros.findIndex((l) => l.slug === pos.livro) + dir;
    if (i < 0 || i >= livros.length) return;
    const other = livros[i];
    go(other.slug, dir === 1 ? 1 : other.capitulos);
  };

  const changeFont = (d: number) => {
    const f = Math.min(1.7, Math.max(0.95, +(font + d).toFixed(2)));
    setFont(f);
    writeStore(KEY_FONT, f);
  };

  const shareText = useMemo(() => {
    if (!selected.length || !livro || !pos) return "";
    const sorted = [...selected].sort((a, b) => a - b);
    const text = verses.filter(([n]) => sorted.includes(n)).map(([, t]) => t).join(" ");
    const range = sorted.length > 1 && sorted[sorted.length - 1] - sorted[0] === sorted.length - 1 ? `${sorted[0]}-${sorted[sorted.length - 1]}` : sorted.join(",");
    return `“${text}” (${livro.abrev} ${pos.cap},${range})`;
  }, [selected, verses, livro, pos]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}\n\nBíblia na Conexão Católica: ${window.location.href}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* sem permissão de área de transferência */
    }
  };

  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const shown = livros.filter((l) => !filter || norm(l.nome).includes(norm(filter)) || norm(l.abrev) === norm(filter));

  /* ---------- Tela: lista de livros ---------- */
  if (view === "livros" || (!pos && view !== "capitulos")) {
    return (
      <div>
        {lastRead && bySlug.has(lastRead.livro) && (
          <button type="button" onClick={() => go(lastRead.livro, lastRead.cap)} className="bible-continue">
            <span className="text-sm text-white/75">Continuar lendo</span>
            <span className="headline text-xl font-extrabold">
              {bySlug.get(lastRead.livro)!.nome} {lastRead.cap}
            </span>
          </button>
        )}
        <label className="mt-5 block">
          <span className="sr-only">Procurar livro</span>
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Procurar livro: João, Salmos, Gn…"
            className="w-full rounded-full border border-[var(--linha)] px-5 py-3 outline-none focus:border-[var(--manto)]"
          />
        </label>
        {(["AT", "NT"] as const).map((t) => {
          const list = shown.filter((l) => l.testamento === t);
          if (!list.length) return null;
          return (
            <section key={t} className="mt-6">
              <h2 className="headline text-xl font-extrabold">{t === "AT" ? "Antigo Testamento" : "Novo Testamento"}</h2>
              <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                {list.map((l) => (
                  <li key={l.slug}>
                    <button
                      type="button"
                      onClick={() => {
                        setPickLivro(l);
                        setView("capitulos");
                      }}
                      className="bible-book"
                    >
                      <span className="bible-abbr">{l.abrev}</span>
                      <span className="min-w-0 truncate">{l.nome}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    );
  }

  /* ---------- Tela: capítulos ---------- */
  if (view === "capitulos" && pickLivro) {
    return (
      <div>
        <button type="button" onClick={() => setView("livros")} className="text-sm font-semibold text-[var(--acento)] hover:underline">
          Todos os livros
        </button>
        <h2 className="headline mt-2 text-3xl font-extrabold">{pickLivro.nome}</h2>
        <p className="text-[var(--tinta-3)]">Escolha o capítulo</p>
        <ul className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-12">
          {Array.from({ length: pickLivro.capitulos }, (_, i) => i + 1).map((c) => (
            <li key={c}>
              <button type="button" onClick={() => go(pickLivro.slug, c)} className="bible-chapter">
                {c}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  /* ---------- Tela: leitura ---------- */
  return (
    <div>
      <div className="bible-bar">
        <button
          type="button"
          onClick={() => {
            setPickLivro(livro);
            setView("capitulos");
          }}
          className="bible-ref"
          aria-label="Trocar livro ou capítulo"
        >
          {livro?.nome} {pos?.cap}
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={() => changeFont(-0.1)} className="bible-icon" aria-label="Diminuir letra">
            A-
          </button>
          <button type="button" onClick={() => changeFont(0.1)} className="bible-icon text-lg" aria-label="Aumentar letra">
            A+
          </button>
          <button type="button" onClick={() => setView("livros")} className="bible-icon" aria-label="Todos os livros">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z" />
            </svg>
          </button>
        </div>
      </div>

      <article className="reading mx-auto mt-6 max-w-[68ch]" style={{ fontSize: `${font}rem` }} aria-live="polite">
        <h1 className="headline mb-4 text-[1.9em] font-extrabold leading-tight">
          {livro?.nome} <span className="text-[var(--lit-texto)]">{pos?.cap}</span>
        </h1>
        {loading && !verses.length ? (
          <p className="text-[var(--tinta-3)]">Abrindo o capítulo…</p>
        ) : (
          <p>
            {verses.map(([n, t]) => {
              const on = selected.includes(n);
              return (
                <span
                  key={n}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelected((s) => (on ? s.filter((x) => x !== n) : [...s, n]))}
                  onKeyDown={(e) => e.key === "Enter" && setSelected((s) => (on ? s.filter((x) => x !== n) : [...s, n]))}
                  className={`bible-verse ${on ? "bible-verse-on" : ""}`}
                >
                  <sup className="verse">{n}</sup>
                  {t}{" "}
                </span>
              );
            })}
          </p>
        )}
      </article>

      <nav aria-label="Capítulos" className="mx-auto mt-8 flex max-w-[68ch] items-center justify-between gap-3">
        <button type="button" onClick={() => step(-1)} className="chip" disabled={pos?.livro === livros[0].slug && pos?.cap === 1}>
          Capítulo anterior
        </button>
        <button type="button" onClick={() => step(1)} className="pill-btn">
          Próximo capítulo
        </button>
      </nav>

      {selected.length > 0 && (
        <div className="bible-share" role="dialog" aria-label="Versículos selecionados">
          <p className="line-clamp-2 text-sm">{shareText}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${shareText}\n\nLeia na Conexão Católica: ${typeof window !== "undefined" ? window.location.href : ""}`)}`}
              target="_blank"
              rel="noopener"
              className="rounded-full bg-[#25d366] px-4 py-2 text-sm font-bold text-[#062b16]"
            >
              Compartilhar no WhatsApp
            </a>
            <button type="button" onClick={copy} className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold">
              {copied ? "Copiado" : "Copiar"}
            </button>
            <button type="button" onClick={() => setSelected([])} className="rounded-full px-3 py-2 text-sm text-white/75">
              Limpar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
