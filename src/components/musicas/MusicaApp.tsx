"use client";

import { pacoteDe } from "./pacote";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { acordesDe, melhorCapotraste, simplificarLinha } from "./acordes";
import { Diagramas } from "./Diagramas";
import { FolhaImpressao, type MusicaImpressa } from "./FolhaImpressao";
import { normalizarLinhas, tomDe, tomTransposto, tonsPossiveis, transporLinha } from "./transpor";

/**
 * App da música para quem toca na missa:
 * - modos: letra com acordes, só a letra, só os acordes;
 * - troca de tom (meio tom para cima ou para baixo, ou escolhendo o tom);
 * - cifra simplificada para iniciantes (acordes básicos, capotraste sugerido para fugir da pestana);
 * - desenhos dos acordes no violão ou no teclado;
 * - tamanho do texto, rolagem automática e vídeo (áudio) do YouTube.
 */
type Linha = { k: "a" | "l"; x: string; r?: 1; i?: 1 };
export type Musica = { s: string; t: string; m: string; para?: string; cr?: string[]; yt: string[]; linhas: Linha[] };
type Modo = "cifra" | "letra" | "acordes";

const MODOS: { v: Modo; nome: string }[] = [
  { v: "cifra", nome: "Letra e acordes" },
  { v: "letra", nome: "Só a letra" },
  { v: "acordes", nome: "Só os acordes" },
];

// Preferências do músico (modo e tamanho) ficam salvas no aparelho.
const CHAVE = "cc-musica-pref";
type Instrumento = "violao" | "teclado";
type Pref = { modo: Modo; fonte: number; simples: boolean; instrumento: Instrumento };
const PADRAO: Pref = { modo: "cifra", fonte: 100, simples: false, instrumento: "violao" };
let pref: Pref | null = null;
const ouvintes = new Set<() => void>();
function lerPref(): Pref {
  if (!pref) {
    try {
      pref = { ...PADRAO, ...JSON.parse(localStorage.getItem(CHAVE) || "{}") };
    } catch {
      pref = PADRAO;
    }
  }
  return pref!;
}
function salvarPref(p: Partial<Pref>) {
  pref = { ...lerPref(), ...p };
  try {
    localStorage.setItem(CHAVE, JSON.stringify(pref));
  } catch {
    /* navegação privada */
  }
  ouvintes.forEach((o) => o());
}
const usePref = () =>
  useSyncExternalStore(
    (cb) => {
      ouvintes.add(cb);
      return () => {
        ouvintes.delete(cb);
      };
    },
    lerPref,
    () => PADRAO,
  );

/** `inicial`: a música lida no servidor (a página já sai com a letra no HTML, sem esperar o download). */
export function MusicaApp({ slug, emJanela = false, inicial }: { slug: string; emJanela?: boolean; inicial?: Musica }) {
  const [musica, setMusica] = useState<Musica | null>(() => (inicial ? { ...inicial, linhas: normalizarLinhas(inicial.linhas) } : null));
  const [erro, setErro] = useState(false);
  // "?tom=2" (vindo do Montar minha missa) abre a música já no tom escolhido.
  const [passos, setPassos] = useState(() => {
    if (typeof window === "undefined") return 0;
    const n = Number(new URLSearchParams(window.location.search).get("tom"));
    return Number.isInteger(n) && n >= -11 && n <= 11 ? n : 0;
  });
  const [rolando, setRolando] = useState(false);
  const [velocidade, setVelocidade] = useState(2);
  const [video, setVideo] = useState(false);
  const [imprimirAcordes, setImprimirAcordes] = useState(true);
  const { modo, fonte, simples, instrumento } = usePref();
  const [capoEscolhido, setCapoEscolhido] = useState<number | null>(null);
  const folha = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (inicial?.s === slug) return;
    let vivo = true;
    fetch(`/musicas/p/${pacoteDe(slug)}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      // INTRO/FINAL gravados como letra passam a ser acordes: mudam de tom e somem no modo "só a letra".
      .then((p: Record<string, Musica>) => (p[slug] ? vivo && setMusica({ ...p[slug], linhas: normalizarLinhas(p[slug].linhas) }) : Promise.reject()))
      .catch(() => vivo && setErro(true));
    return () => {
      vivo = false;
    };
  }, [slug, inicial]);

  // Rolagem automática: desce a página devagar; para ao tocar na tela ou ao chegar ao fim.
  useEffect(() => {
    if (!rolando) return;
    let quadro = 0;
    let resto = 0;
    const passo = () => {
      resto += velocidade * 0.35;
      const px = Math.floor(resto);
      resto -= px;
      if (px) window.scrollBy(0, px);
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        setRolando(false);
        return;
      }
      quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    const parar = () => setRolando(false);
    window.addEventListener("wheel", parar, { passive: true });
    window.addEventListener("touchstart", parar, { passive: true });
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("wheel", parar);
      window.removeEventListener("touchstart", parar);
    };
  }, [rolando, velocidade]);

  const temAcordes = Boolean(musica?.linhas.some((l) => l.k === "a"));
  const tomOriginal = useMemo(() => (musica ? tomDe(musica.linhas.filter((l) => l.k === "a" && !l.i).map((l) => l.x)) : null), [musica]);
  const atual = tomOriginal ? tomTransposto(tomOriginal, passos) : { tom: "", bemol: false };
  // Cifra simplificada no violão: o capotraste muda as formas (mais fáceis), sem mudar o tom em que se canta
  const acordesOriginais = useMemo(() => acordesDe(musica?.linhas.filter((l) => l.k === "a").map((l) => l.x) ?? []), [musica]);
  const comCapo = simples && instrumento === "violao";
  const capoSugerido = useMemo(() => (comCapo ? melhorCapotraste(acordesOriginais, passos) : 0), [comCapo, acordesOriginais, passos]);
  const capo = comCapo ? (capoEscolhido ?? capoSugerido) : 0;
  const escrita = tomOriginal ? tomTransposto(tomOriginal, passos - capo) : { tom: "", bemol: false };

  const linhas = useMemo(() => {
    if (!musica) return [];
    const m = temAcordes ? modo : "letra";
    const out: Linha[] = [];
    for (const l of musica.linhas) {
      if (m === "letra" && l.k === "a") continue;
      if (m === "acordes" && l.k === "l") {
        // no modo "só acordes", uma linha em branco separa as estrofes
        if (!l.x.trim() && out.length && out[out.length - 1].x.trim()) out.push(l);
        continue;
      }
      const x =
        l.k === "a"
          ? (() => {
              const t = transporLinha(l.x, passos - capo, escrita.bemol);
              return simples ? simplificarLinha(t) : t;
            })()
          : m === "letra"
            ? l.x.trim()
            : l.x;
      if (!x.trim() && (!out.length || !out[out.length - 1].x.trim())) continue;
      out.push({ ...l, x: m === "acordes" ? x.trim().replace(/\s+/g, "  ") : x });
    }
    return out;
  }, [musica, modo, passos, capo, escrita.bemol, simples, temAcordes]);
  const acordesVisiveis = useMemo(() => [...acordesDe(linhas.filter((l) => l.k === "a").map((l) => l.x)).keys()], [linhas]);
  // Folha de impressão: a música inteira no tom e na cifra escolhidos na tela.
  const paraImprimir = useMemo<MusicaImpressa[]>(() => {
    if (!musica) return [];
    const tom = atual.tom ? `${atual.tom}${capo ? `, capotraste na ${capo}ª casa` : ""}` : null;
    return [
      {
        t: musica.t,
        tom,
        linhas: musica.linhas.map((l) => {
          if (l.k !== "a") return l;
          const t = transporLinha(l.x, passos - capo, escrita.bemol);
          return { ...l, x: simples ? simplificarLinha(t) : t };
        }),
      },
    ];
  }, [musica, atual.tom, capo, passos, escrita.bemol, simples]);

  if (erro) {
    return (
      <div className="mt-8 rounded-2xl bg-[var(--nevoa)] p-6">
        <p className="font-semibold">Não encontramos esta música.</p>
        <Link href="/musicos" className="pill-btn mt-4">
          Buscar outra música
        </Link>
      </div>
    );
  }
  if (!musica) return <p className="mt-8 text-[var(--tinta-2)]">Carregando a música…</p>;

  const modoAtual = temAcordes ? modo : "letra";

  return (
    <article className="mp-musica">
      <header className="mt-6">
        {musica.m && <p className="mp-momento">{musica.m}</p>}
        <h1 className="headline mt-2 text-[2rem] font-extrabold leading-tight text-balance sm:text-[2.6rem]">{musica.t}</h1>
        {musica.para && <p className="mt-1 text-[var(--tinta-2)]">Para: {musica.para}</p>}
      </header>

      {/* Barra de ferramentas do músico */}
      <div className="mp-barra" role="toolbar" aria-label="Opções de leitura da música">
        {temAcordes && (
          <div className="mp-grupo" role="radiogroup" aria-label="O que mostrar">
            {MODOS.map((m) => (
              <button key={m.v} type="button" role="radio" aria-checked={modoAtual === m.v} onClick={() => salvarPref({ modo: m.v })} className="mp-opcao">
                {m.nome}
              </button>
            ))}
          </div>
        )}

        {temAcordes && tomOriginal && modoAtual !== "letra" && (
          <div className="mp-grupo" aria-label="Tom">
            <button type="button" onClick={() => setPassos((p) => (p <= -11 ? 0 : p - 1))} className="mp-opcao" aria-label="Descer meio tom">
              −½
            </button>
            <label className="mp-tom">
              <span className="sr-only">Escolher o tom</span>
              <select value={passos} onChange={(e) => setPassos(Number(e.target.value))}>
                {tonsPossiveis(tomOriginal).map((t) => (
                  <option key={t.passos} value={t.passos}>
                    Tom: {t.tom}
                    {t.passos === 0 ? " (original)" : ""}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" onClick={() => setPassos((p) => (p >= 11 ? 0 : p + 1))} className="mp-opcao" aria-label="Subir meio tom">
              +½
            </button>
            {passos !== 0 && (
              <button type="button" onClick={() => setPassos(0)} className="mp-opcao">
                Tom original
              </button>
            )}
          </div>
        )}

        {temAcordes && modoAtual !== "letra" && (
          <>
            <div className="mp-grupo" role="radiogroup" aria-label="Tipo de cifra">
              <button type="button" role="radio" aria-checked={!simples} onClick={() => salvarPref({ simples: false })} className="mp-opcao">
                Cifra original
              </button>
              <button type="button" role="radio" aria-checked={simples} onClick={() => salvarPref({ simples: true })} className="mp-opcao">
                Simplificada
              </button>
            </div>
            <div className="mp-grupo" role="radiogroup" aria-label="Instrumento">
              <button type="button" role="radio" aria-checked={instrumento === "violao"} onClick={() => salvarPref({ instrumento: "violao" })} className="mp-opcao">
                Violão
              </button>
              <button type="button" role="radio" aria-checked={instrumento === "teclado"} onClick={() => salvarPref({ instrumento: "teclado" })} className="mp-opcao">
                Teclado
              </button>
            </div>
          </>
        )}

        <div className="mp-grupo" aria-label="Tamanho do texto">
          <button type="button" onClick={() => salvarPref({ fonte: Math.max(80, fonte - 10) })} className="mp-opcao" aria-label="Diminuir o texto">
            A−
          </button>
          <button type="button" onClick={() => salvarPref({ fonte: Math.min(180, fonte + 10) })} className="mp-opcao" aria-label="Aumentar o texto">
            A+
          </button>
        </div>

        <div className="mp-grupo" aria-label="Rolagem automática">
          <button type="button" onClick={() => setRolando((r) => !r)} aria-pressed={rolando} className="mp-opcao">
            {rolando ? "Parar rolagem" : "Rolagem automática"}
          </button>
          {rolando && (
            <label className="mp-vel">
              <span className="sr-only">Velocidade</span>
              <input type="range" min={1} max={6} value={velocidade} onChange={(e) => setVelocidade(Number(e.target.value))} aria-label="Velocidade da rolagem" />
            </label>
          )}
        </div>

        <div className="mp-grupo" aria-label="Imprimir">
          {temAcordes && (
            <label className="mp-opcao mp-imprimir-acordes">
              <input type="checkbox" checked={imprimirAcordes} onChange={(e) => setImprimirAcordes(e.target.checked)} /> Com acordes
            </label>
          )}
          <button type="button" onClick={() => window.print()} className="mp-opcao">
            Imprimir
          </button>
        </div>
      </div>
      <FolhaImpressao musicas={paraImprimir} acordes={temAcordes && imprimirAcordes} />

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
        {temAcordes && modoAtual !== "letra" && simples && (
          <div className="mp-simples" role="note">
            {comCapo ? (
              <>
                <p>
                  <strong>Cifra simplificada para violão.</strong>{" "}
                  {capo
                    ? `Coloque o capotraste na ${capo}ª casa e toque as formas abaixo: o som continua no tom de ${atual.tom}.`
                    : "Só acordes básicos, com o mínimo de pestana."}
                </p>
                <label className="mp-capo">
                  <span>Capotraste</span>
                  <select value={capoEscolhido ?? "auto"} onChange={(e) => setCapoEscolhido(e.target.value === "auto" ? null : Number(e.target.value))}>
                    <option value="auto">{capoSugerido ? `${capoSugerido}ª casa (sugerido)` : "Sem capotraste (sugerido)"}</option>
                    <option value={0}>Sem capotraste</option>
                    {[1, 2, 3, 4, 5, 6, 7].map((c) => (
                      <option key={c} value={c}>
                        {c}ª casa
                      </option>
                    ))}
                  </select>
                </label>
              </>
            ) : (
              <p>
                <strong>Cifra simplificada para teclado.</strong> Só acordes de três notas (maiores e menores), sem extensões nem baixos invertidos.
              </p>
            )}
          </div>
        )}
        {temAcordes && modoAtual !== "letra" && <Diagramas acordes={acordesVisiveis} instrumento={instrumento} simples={simples} bemol={escrita.bemol} />}
        <div
          ref={folha}
          className={`mp-folha ${modoAtual === "letra" ? "mp-folha-letra" : ""}`}
          style={{ fontSize: `${fonte}%` }}
          aria-label={modoAtual === "letra" ? "Letra" : modoAtual === "acordes" ? "Acordes" : "Letra com acordes"}
        >
          {linhas.map((l, i) =>
            l.x.trim() ? (
              <p key={i} className={l.k === "a" ? "mp-acorde" : l.r ? "mp-refrao" : "mp-letra"}>
                {l.x}
              </p>
            ) : (
              <p key={i} className="mp-vazia" aria-hidden="true">
                {" "}
              </p>
            ),
          )}
        </div>
        </div>

        <aside className="space-y-4">
          {musica.yt.length > 0 && (
            <section className="mp-video" aria-label="Ouvir a música">
              <h2 className="text-sm font-bold">Ouvir a música</h2>
              {video ? (
                <iframe
                  className="mt-2 aspect-video w-full rounded-xl"
                  src={`https://www.youtube-nocookie.com/embed/${musica.yt[0]}?autoplay=1`}
                  title={`Vídeo de ${musica.t}`}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    // A rádio para, para o som do vídeo não se misturar com ela.
                    document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((m) => m.pause());
                    setVideo(true);
                  }}
                  className="mp-capa" aria-label={`Tocar o vídeo de ${musica.t}`}>
                  <img src={`https://i.ytimg.com/vi/${musica.yt[0]}/hqdefault.jpg`} alt={`Capa do vídeo de ${musica.t}`} loading="lazy" />
                  <span className="mp-play" aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-7" fill="currentColor">
                      <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.04-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
                    </svg>
                  </span>
                </button>
              )}
              <p className="mt-2 text-xs text-[var(--tinta-2)]">Ao tocar o vídeo, a rádio é pausada.</p>
            </section>
          )}
          {!emJanela && (
            <Link href="/musicos" className="pill-btn w-full justify-center">
              Buscar outra música
            </Link>
          )}
          {musica.cr && musica.cr.length > 0 && (
            <dl className="mp-creditos text-sm">
              {musica.cr.map((c) => {
                const [rot, ...resto] = c.split(":");
                return (
                  <div key={c}>
                    <dt>{rot.charAt(0) + rot.slice(1).toLowerCase()}</dt>
                    <dd>{resto.join(":").trim()}</dd>
                  </div>
                );
              })}
            </dl>
          )}
          <p className="text-xs text-[var(--tinta-2)]">Letra e cifra: Músicas para Missa (musicasparamissa.com.br), com autorização.</p>
        </aside>
      </div>
    </article>
  );
}
