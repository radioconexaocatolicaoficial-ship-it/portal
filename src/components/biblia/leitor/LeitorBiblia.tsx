"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CORES_MARCA, desmarcarVersos, fecharBiblia, marcarVersos, salvarPosicao, useAbertura, useMarcas, type Abertura, type CorMarca } from "./estado";
import { carregarLivro, corDoLivro, livros, porSlug, type LivroJson } from "./livros";
import { TrilhaMariana } from "@/components/terco/TrilhaMariana";
import { EVENTO_OUVIR } from "../app/narracao";
import { FAIXAS_BIBLIA, harmoniaDe } from "../app/trilha";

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
  // Música para ler: o painel abre e fecha, mas a música continua tocando enquanto a leitura está aberta
  const [musica, setMusica] = useState(false);
  const [musicaMontada, setMusicaMontada] = useState(false);
  const [marcados, setMarcados] = useState<number[]>([]);
  const [copiado, setCopiado] = useState(false);
  const [lendo, setLendo] = useState<number | null>(null);
  const [progresso, setProgresso] = useState(0);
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

  // Ouvir: a narração da Bíblia fica na aba Ouvir do app (o vídeo narrado já começa neste capítulo)
  const ouvir = () => {
    if (!cap) return;
    salvarPosicao(livro, cap, 1, "ouvir");
    if (location.pathname === "/biblia/app") {
      fecharBiblia();
      if (location.hash !== "#ouvir") location.hash = "ouvir";
      // a aba Ouvir pode já estar aberta: avisa para tocar este capítulo
      setTimeout(() => window.dispatchEvent(new CustomEvent(EVENTO_OUVIR, { detail: { livro, cap } })), 80);
    } else location.href = "/biblia/app#ouvir";
  };

  const teclas = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      if (ajustes) setAjustes(false);
      else fecharBiblia();
    } else if (cap && (e.key === "ArrowRight" || e.key === "ArrowLeft") && !(e.target instanceof HTMLSelectElement)) {
      passo(e.key === "ArrowRight" ? 1 : -1);
    }
  };

  // Marcações guardadas: a cor de cada versículo deste capítulo
  const marcas = useMarcas();
  const corDoVerso = new Map<number, CorMarca>();
  for (const m of marcas) if (m.livro === livro && m.cap === cap) for (const v of m.versos) if (!corDoVerso.has(v)) corDoVerso.set(v, m.cor);
  const marcarCom = (cor: CorMarca) => {
    if (!cap || !ordenados.length) return;
    marcarVersos(livro, cap, ordenados, cor, versos.filter(([n]) => ordenados.includes(n)).map(([, t]) => t).join(" "));
    setMarcados([]);
  };
  const ordenados = [...marcados].sort((a, b) => a - b);
  const jaMarcados = ordenados.length > 0 && ordenados.every((n) => corDoVerso.has(n));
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
              <button type="button" className="bl-icone" onClick={ouvir} aria-label="Ouvir o capítulo narrado">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" />
                </svg>
              </button>
            )}
            <button
              type="button"
              className={`bl-icone${musica ? " on" : ""}`}
              onClick={() => {
                setMusicaMontada(true);
                setAjustes(false);
                setMusica((m) => !m);
              }}
              aria-expanded={musica}
              aria-controls="bl-musica"
              aria-label="Música para ler: silêncio, música sacra ou trilha da capela"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" />
              </svg>
            </button>
            <button type="button" className="bl-icone bl-aa" onClick={() => { setMusica(false); setAjustes((a) => !a); }} aria-expanded={ajustes} aria-label="Ajustes de leitura">
              Aa
            </button>
          </div>
          {musicaMontada && (
            <div id="bl-musica" className="bl-musica" hidden={!musica}>
              <TrilhaMariana
                faixas={FAIXAS_BIBLIA}
                chave="cc-biblia-trilha"
                titulo="Música para ler a Palavra"
                rotuloMusicas="Música sacra"
                artista="Bíblia Sagrada · Rádio Conexão Católica"
                modoCapela={harmoniaDe(livro)[0]}
                descricaoCapela={`Gerada ao vivo. ${harmoniaDe(livro)[1]}`}
                origem="biblia"
                verbo="lê"
                semVoz
              />
              <button type="button" className="bl-musica-ok" onClick={() => setMusica(false)}>
                Voltar à leitura
              </button>
            </div>
          )}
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
                        className={`bl-verso${on ? " on" : ""}${lendo === n ? " lendo" : ""}${alvo === n ? " alvo" : ""}${corDoVerso.has(n) ? ` m-${corDoVerso.get(n)}` : ""}`}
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
              <p className="bl-dica">Toque num versículo para marcar com uma cor, copiar ou compartilhar. As marcações ficam guardadas e aparecem na tela inicial do app. No celular, deslize para os lados para trocar de capítulo.</p>
            </article>
          )}
        </div>

        {citacao && (
          <div className="bl-partilha" role="region" aria-label="Versículos selecionados">
            <p>{citacao}</p>
            <div className="bl-marcar" role="group" aria-label="Marcar com uma cor">
              <span>Marcar:</span>
              {CORES_MARCA.map((c) => (
                <button key={c.id} type="button" className={`bl-cor m-${c.id}`} aria-label={`Marcar de ${c.nome.toLowerCase()}`} onClick={() => marcarCom(c.id)} />
              ))}
              {jaMarcados && (
                <button
                  type="button"
                  className="bl-desmarcar"
                  onClick={() => {
                    if (cap) desmarcarVersos(livro, cap, ordenados);
                    setMarcados([]);
                  }}
                >
                  Tirar marcação
                </button>
              )}
            </div>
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
