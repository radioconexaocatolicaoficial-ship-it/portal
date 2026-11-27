"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { fecharBiblia, salvarPosicao, useAbertura, type Abertura } from "./estado";
import { carregarLivro, corDoLivro, livros, porSlug, type LivroJson } from "./livros";
import { lerCapitulo, liberarAudio, type Genero } from "../app/voz";

/** Mesma escolha de voz do app da Bíblia. */
const CHAVE_VOZ = "cc-biblia-voz";
function lerVoz(): { genero: Genero; velocidade: number } {
  try {
    return { genero: "feminina", velocidade: 0.95, ...JSON.parse(localStorage.getItem(CHAVE_VOZ) ?? "{}") };
  } catch {
    return { genero: "feminina", velocidade: 0.95 };
  }
}

type Tema = "claro" | "sepia" | "noite";
type Fonte = "serifa" | "sem";
type Preferencias = { tamanho: number; tema: Tema; fonte: Fonte };

const CHAVE_PREF = "cc-biblia-leitor";
const TEMAS: { id: Tema; nome: string }[] = [
  { id: "claro", nome: "Claro" },
  { id: "sepia", nome: "Sépia" },
  { id: "noite", nome: "Noite" },
];

function lerPreferencias(): Preferencias {
  const padrao: Preferencias = { tamanho: 1.2, tema: document.documentElement.dataset.theme === "dark" ? "noite" : "claro", fonte: "serifa" };
  try {
    return { ...padrao, ...JSON.parse(localStorage.getItem(CHAVE_PREF) ?? "{}") };
  } catch {
    return padrao;
  }
}

/** Leitor da Bíblia numa janela sobre a página. Fica montado uma vez na página e abre quando uma estante chama abrirBiblia(). */
export function LeitorBiblia() {
  const abertura = useAbertura();
  if (!abertura) return null;
  return createPortal(<Leitor key={abertura.id} abertura={abertura} />, document.body);
}

function Leitor({ abertura }: { abertura: Abertura }) {
  const [livro, setLivro] = useState(abertura.livro);
  const [cap, setCap] = useState<number | null>(abertura.cap);
  const [alvo, setAlvo] = useState<number | null>(abertura.verso);
  const [dados, setDados] = useState<{ slug: string; json: LivroJson } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [pref, setPref] = useState<Preferencias>(lerPreferencias);
  const [ajustes, setAjustes] = useState(false);
  const [marcados, setMarcados] = useState<number[]>([]);
  const [copiado, setCopiado] = useState(false);
  const [lendo, setLendo] = useState<number | null>(null);
  const [progresso, setProgresso] = useState(0);
  const [genero, setGenero] = useState<Genero>(() => lerVoz().genero);
  const pararLeitura = useRef<() => void>(() => {});
  const corpo = useRef<HTMLDivElement>(null);
  const janela = useRef<HTMLDivElement>(null);
  const toque = useRef<{ x: number; y: number } | null>(null);

  const info = porSlug.get(livro)!;
  const indice = livros.findIndex((l) => l.slug === livro);
  const versos = dados?.slug === livro && cap ? (dados.json.capitulos[cap - 1] ?? []) : [];
  const carregando = cap !== null && dados?.slug !== livro && erro !== livro;

  // Trava a rolagem da página, foca a janela e devolve o foco a quem abriu.
  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    janela.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      pararLeitura.current();
      window.speechSynthesis?.cancel();
      antes?.focus?.();
    };
  }, []);

  useEffect(() => {
    let vivo = true;
    carregarLivro(livro)
      .then((json) => vivo && setDados({ slug: livro, json }))
      .catch(() => vivo && setErro(livro));
    return () => {
      vivo = false;
    };
  }, [livro]);

  // Marcador automático: guarda o capítulo e o versículo que está no alto da tela
  useEffect(() => {
    if (cap) salvarPosicao(livro, cap, alvo ?? 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [livro, cap]);
  const marcarVersoVisivel = useRef(0);
  const ignorarRolagem = useRef(0);
  const guardarOndeParou = () => {
    // a rolagem automática (ir ao versículo, voz lendo) não mexe no marcador
    if (lendo !== null || Date.now() < ignorarRolagem.current) return;
    window.clearTimeout(marcarVersoVisivel.current);
    marcarVersoVisivel.current = window.setTimeout(() => {
      const el = corpo.current;
      if (!el || !cap) return;
      const topo = el.getBoundingClientRect().top + 12;
      let n = 1;
      for (const v of el.querySelectorAll<HTMLElement>("[data-v]")) {
        if (v.getBoundingClientRect().bottom > topo) {
          n = Number(v.dataset.v) || 1;
          break;
        }
      }
      salvarPosicao(livro, cap, n);
    }, 400);
  };
  useEffect(() => () => window.clearTimeout(marcarVersoVisivel.current), []);

  // Versículo pedido na busca (Jo 3,16): leva até ele quando o capítulo abre.
  useEffect(() => {
    if (!alvo || !versos.length) return;
    ignorarRolagem.current = Date.now() + 1500;
    // depois do desenho do capítulo; rolagem direta (a rolagem suave do leitor é interrompida pela animação de abrir)
    const id = requestAnimationFrame(() => {
      const c = corpo.current;
      const v = c?.querySelector<HTMLElement>(`[data-v="${alvo}"]`);
      if (!c || !v) return;
      c.scrollTo({ top: c.scrollTop + v.getBoundingClientRect().top - c.getBoundingClientRect().top - 8, behavior: "instant" });
    });
    return () => cancelAnimationFrame(id);
  }, [alvo, versos.length]);

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE_PREF, JSON.stringify(pref));
    } catch {
      /* navegação privada */
    }
  }, [pref]);

  const parar = () => {
    pararLeitura.current();
    pararLeitura.current = () => {};
    window.speechSynthesis?.cancel();
    setLendo(null);
  };

  const ir = (slug: string, c: number | null) => {
    parar();
    setMarcados([]);
    setAlvo(null);
    setAjustes(false);
    setLivro(slug);
    setCap(c);
    corpo.current?.scrollTo({ top: 0 });
  };

  const passo = (d: 1 | -1) => {
    if (!cap) return;
    const c = cap + d;
    if (c >= 1 && c <= info.capitulos) return ir(livro, c);
    const outro = livros[indice + d];
    if (outro) ir(outro.slug, d === 1 ? 1 : outro.capitulos);
  };
  const temAnterior = cap !== null && (cap > 1 || indice > 0);
  const temProximo = cap !== null && (cap < info.capitulos || indice < livros.length - 1);
  const rotulo = (d: 1 | -1) => {
    if (!cap) return "";
    const c = cap + d;
    if (c >= 1 && c <= info.capitulos) return `${info.abrev} ${c}`;
    const outro = livros[indice + d];
    return outro ? `${outro.abrev} ${d === 1 ? 1 : outro.capitulos}` : "";
  };

  // Voz gravada quando houver; no resto, a voz do aparelho (masculina ou feminina)
  const ouvir = (g: Genero = genero) => {
    if (!cap || !versos.length) return;
    pararLeitura.current();
    liberarAudio();
    const desde = alvo ?? 1;
    setLendo(desde);
    pararLeitura.current = lerCapitulo({
      livro,
      nomeLivro: info.nome,
      cap,
      versos,
      genero: g,
      velocidade: lerVoz().velocidade,
      desde,
      aoVerso: (n) => {
        setLendo(n);
        salvarPosicao(livro, cap, n);
        corpo.current?.querySelector(`[data-v="${n}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
      },
      aoTerminar: () => setLendo(null),
    });
  };
  const trocarVoz = (g: Genero) => {
    setGenero(g);
    try {
      localStorage.setItem(CHAVE_VOZ, JSON.stringify({ ...lerVoz(), genero: g }));
    } catch {
      /* navegação privada */
    }
    if (lendo !== null) ouvir(g);
  };

  const teclas = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      if (ajustes) setAjustes(false);
      else fecharBiblia();
    } else if (cap && (e.key === "ArrowRight" || e.key === "ArrowLeft") && !(e.target instanceof HTMLSelectElement)) {
      passo(e.key === "ArrowRight" ? 1 : -1);
    }
  };

  const ordenados = [...marcados].sort((a, b) => a - b);
  const faixa = ordenados.length > 1 && ordenados[ordenados.length - 1] - ordenados[0] === ordenados.length - 1 ? `${ordenados[0]}-${ordenados[ordenados.length - 1]}` : ordenados.join(",");
  const citacao = ordenados.length
    ? `“${versos
        .filter(([n]) => ordenados.includes(n))
        .map(([, t]) => t)
        .join(" ")}” (${info.abrev} ${cap},${faixa})`
    : "";
  const link = typeof window === "undefined" ? "" : `${window.location.origin}/biblia?l=${livro}&c=${cap}`;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(`${citacao}\n\nBíblia na Conexão Católica: ${link}`);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* sem permissão para a área de transferência */
    }
  };

  const tamanho = (d: number) => setPref((p) => ({ ...p, tamanho: Math.min(1.8, Math.max(0.95, +(p.tamanho + d).toFixed(2))) }));

  return (
    <div className="bl-leitor" data-tema={pref.tema} data-fonte={pref.fonte} style={{ "--bl-cor": corDoLivro(livro) } as React.CSSProperties} onClick={(e) => e.target === e.currentTarget && fecharBiblia()}>
      <div ref={janela} className="bl-janela" role="dialog" aria-modal="true" aria-labelledby="bl-titulo" tabIndex={-1} onKeyDown={teclas}>
        <header className="bl-topo">
          <button type="button" className="bl-icone" onClick={fecharBiblia} aria-label="Fechar a Bíblia">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <button type="button" className="bl-ref" onClick={() => ir(livro, null)} aria-label={`${info.nome}${cap ? ` ${cap}` : ""}: trocar capítulo`}>
            <span className="bl-ref-selo">Bíblia Ave-Maria</span>
            <span className="bl-ref-nome">
              {info.nome}
              {cap ? ` ${cap}` : ""}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </span>
          </button>
          <div className="bl-topo-acoes">
            {cap && (
              <button type="button" className="bl-icone" onClick={() => (lendo !== null ? parar() : ouvir())} aria-pressed={lendo !== null} aria-label={lendo !== null ? "Parar a leitura em voz alta" : "Ouvir o capítulo"}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {lendo !== null ? <path d="M8 6h3v12H8zM13 6h3v12h-3z" /> : <path d="M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" />}
                </svg>
              </button>
            )}
            <button type="button" className="bl-icone bl-aa" onClick={() => setAjustes((a) => !a)} aria-expanded={ajustes} aria-label="Ajustes de leitura">
              Aa
            </button>
          </div>
          {ajustes && (
            <div className="bl-ajustes" role="group" aria-label="Ajustes de leitura">
              <p>Tamanho da letra</p>
              <div className="bl-ajuste-linha">
                <button type="button" onClick={() => tamanho(-0.1)} aria-label="Diminuir a letra">
                  A−
                </button>
                <span>{Math.round(pref.tamanho * 100)}%</span>
                <button type="button" onClick={() => tamanho(0.1)} aria-label="Aumentar a letra">
                  A+
                </button>
              </div>
              <p>Fundo</p>
              <div className="bl-ajuste-linha">
                {TEMAS.map((t) => (
                  <button key={t.id} type="button" className={`bl-tema bl-tema-${t.id}`} aria-pressed={pref.tema === t.id} onClick={() => setPref((p) => ({ ...p, tema: t.id }))}>
                    {t.nome}
                  </button>
                ))}
              </div>
              <p>Voz da leitura</p>
              <div className="bl-ajuste-linha">
                <button type="button" aria-pressed={genero === "feminina"} onClick={() => trocarVoz("feminina")}>
                  Feminina
                </button>
                <button type="button" aria-pressed={genero === "masculina"} onClick={() => trocarVoz("masculina")}>
                  Masculina
                </button>
              </div>
              <p>Letra</p>
              <div className="bl-ajuste-linha">
                <button type="button" className="bl-fonte-serifa" aria-pressed={pref.fonte === "serifa"} onClick={() => setPref((p) => ({ ...p, fonte: "serifa" }))}>
                  Clássica
                </button>
                <button type="button" className="bl-fonte-sem" aria-pressed={pref.fonte === "sem"} onClick={() => setPref((p) => ({ ...p, fonte: "sem" }))}>
                  Moderna
                </button>
              </div>
            </div>
          )}
          <div className="bl-progresso" aria-hidden="true">
            <span style={{ transform: `scaleX(${cap ? progresso : 0})` }} />
          </div>
        </header>

        <div
          ref={corpo}
          className="bl-corpo"
          onScroll={(e) => {
            const el = e.currentTarget;
            setProgresso(el.scrollHeight > el.clientHeight ? el.scrollTop / (el.scrollHeight - el.clientHeight) : 1);
            guardarOndeParou();
          }}
          onTouchStart={(e) => (toque.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
          onTouchEnd={(e) => {
            const t = toque.current;
            toque.current = null;
            if (!t || !cap) return;
            const dx = e.changedTouches[0].clientX - t.x;
            const dy = e.changedTouches[0].clientY - t.y;
            if (Math.abs(dx) > 80 && Math.abs(dy) < 50) passo(dx < 0 ? 1 : -1);
          }}
        >
          {cap === null ? (
            <div className="bl-capitulos">
              <p className="bl-sobre">{info.testamento === "AT" ? "Antigo Testamento" : "Novo Testamento"}</p>
              <h2 id="bl-titulo">{info.nome}</h2>
              <p className="bl-sub">
                {info.capitulos} {info.capitulos === 1 ? "capítulo" : "capítulos"}. Escolha por onde começar.
              </p>
              <ol className="bl-grade-caps">
                {Array.from({ length: info.capitulos }, (_, i) => i + 1).map((c) => (
                  <li key={c}>
                    <button type="button" onClick={() => ir(livro, c)}>
                      {c}
                    </button>
                  </li>
                ))}
              </ol>
              <label className="bl-outro-livro">
                <span>Outro livro</span>
                <select value={livro} onChange={(e) => ir(e.target.value, null)}>
                  <optgroup label="Antigo Testamento">
                    {livros
                      .filter((l) => l.testamento === "AT")
                      .map((l) => (
                        <option key={l.slug} value={l.slug}>
                          {l.nome}
                        </option>
                      ))}
                  </optgroup>
                  <optgroup label="Novo Testamento">
                    {livros
                      .filter((l) => l.testamento === "NT")
                      .map((l) => (
                        <option key={l.slug} value={l.slug}>
                          {l.nome}
                        </option>
                      ))}
                  </optgroup>
                </select>
              </label>
            </div>
          ) : (
            <article className="bl-pagina" style={{ fontSize: `${pref.tamanho}rem` }}>
              <p className="bl-sobre">{info.testamento === "AT" ? "Antigo Testamento" : "Novo Testamento"}</p>
              <h2 id="bl-titulo" className="bl-cap-titulo">
                <span>{info.nome}</span>
                <b>{cap}</b>
              </h2>
              {carregando ? (
                <p className="bl-estado">Abrindo o capítulo…</p>
              ) : erro === livro ? (
                <p className="bl-estado">Não foi possível abrir este livro. Verifique a conexão e tente de novo.</p>
              ) : (
                <p className="bl-texto">
                  {versos.map(([n, t]) => {
                    const on = marcados.includes(n);
                    return (
                      <span
                        key={n}
                        data-v={n}
                        role="button"
                        tabIndex={0}
                        aria-pressed={on}
                        className={`bl-verso${on ? " on" : ""}${lendo === n ? " lendo" : ""}${alvo === n ? " alvo" : ""}`}
                        onClick={() => setMarcados((s) => (on ? s.filter((x) => x !== n) : [...s, n]))}
                        onKeyDown={(e) => {
                          if (e.key !== "Enter" && e.key !== " ") return;
                          e.preventDefault();
                          setMarcados((s) => (on ? s.filter((x) => x !== n) : [...s, n]));
                        }}
                      >
                        <sup>{n}</sup>
                        {t}{" "}
                      </span>
                    );
                  })}
                </p>
              )}
              <nav className="bl-navegar" aria-label="Capítulos">
                <button type="button" onClick={() => passo(-1)} disabled={!temAnterior}>
                  <small>Anterior</small>
                  {rotulo(-1) || "Início"}
                </button>
                <button type="button" onClick={() => passo(1)} disabled={!temProximo} className="bl-prox">
                  <small>Próximo</small>
                  {rotulo(1) || "Fim"}
                </button>
              </nav>
              <p className="bl-dica">Toque num versículo para copiar ou compartilhar. No celular, deslize para os lados para trocar de capítulo.</p>
            </article>
          )}
        </div>

        {citacao && (
          <div className="bl-partilha" role="region" aria-label="Versículos selecionados">
            <p>{citacao}</p>
            <div>
              <a href={`https://wa.me/?text=${encodeURIComponent(`${citacao}\n\nLeia na Conexão Católica: ${link}`)}`} target="_blank" rel="noopener" className="bl-zap">
                WhatsApp
              </a>
              <button type="button" onClick={copiar}>
                {copiado ? "Copiado" : "Copiar"}
              </button>
              <button type="button" onClick={() => setMarcados([])} className="bl-limpar">
                Limpar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
