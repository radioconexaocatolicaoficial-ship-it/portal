"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Janela } from "@/components/InfoModais";
import { estrofesDoSalmo, linhasDe, useCelebracao, useLiturgia } from "@/components/liturgico/dados";
import { MusicaApp } from "./MusicaApp";
import type { DiaCalendario } from "@/lib/musicas";
import { pacoteDe } from "./pacote";
import { tomDe } from "./transpor";

type Item = { s: string; t: string; m: string; v: number };
type Pacote = Record<string, { t: string; yt: string[]; linhas: { k: "a" | "l"; x: string }[] }>;
type Melodia = { s: string; t: string };

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

/* ---------- dados compartilhados (cada arquivo é baixado uma vez só) ---------- */

let indice: Promise<Item[]> | null = null;
function useIndice() {
  const [itens, setItens] = useState<Item[] | null>(null);
  useEffect(() => {
    let vivo = true;
    indice ??= fetch("/musicas/indice.json")
      .then((r) => r.json() as Promise<Item[]>)
      .catch(() => []);
    indice.then((d) => vivo && setItens(d));
    return () => {
      vivo = false;
    };
  }, []);
  return itens;
}

const pacotes = new Map<string, Promise<Pacote>>();
function usePacote(slug: string) {
  const [musica, setMusica] = useState<Pacote[string] | null>(null);
  useEffect(() => {
    let vivo = true;
    const id = pacoteDe(slug);
    let p = pacotes.get(id);
    if (!p) {
      p = fetch(`/musicas/p/${id}.json`)
        .then((r) => r.json() as Promise<Pacote>)
        .catch(() => ({}));
      pacotes.set(id, p);
    }
    p.then((pac) => vivo && setMusica(pac[slug] ?? null));
    return () => {
      vivo = false;
    };
  }, [slug]);
  return musica;
}

const hojeIso = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
const useHoje = () =>
  useSyncExternalStore(
    () => () => {},
    hojeIso,
    () => null,
  );

/** "SALMO 23 (24) - AO SENHOR… (Arq. Goiânia)" -> número 23, numeração hebraica 24, refrão e autor. */
function salmoDe(i: Item) {
  const m = i.m.match(/^\s*salmo\s+(\d+)\s*(?:\((\d+)\w?\))?\s*-?\s*(.*)$/i) ?? i.t.match(/^\s*salmo\s+(\d+)\s*(?:\((\d+)\w?\))?\s*-?\s*(.*)$/i);
  if (!m) return null;
  const autor = i.t.match(/\(([^()]*)\)\s*$/)?.[1] ?? "";
  const refrao = m[3].replace(/\([^)]*\)\s*$/, "").replace(/[.!,;:\s]+$/, "").trim();
  return { n: Number(m[1]), heb: m[2] ? Number(m[2]) : null, refrao, autor };
}

type MelodiaCard = Melodia & { subtitulo?: string };

/* ---------- cartão de uma melodia: vídeo que toca ali mesmo, tom e cifra (abre em janela) ---------- */

function Cartao({ m, onCifra }: { m: MelodiaCard; onCifra: (m: Melodia) => void }) {
  const musica = usePacote(m.s);
  const [tocar, setTocar] = useState(false);
  const yt = musica?.yt?.[0];
  const tom = musica ? tomDe(musica.linhas.filter((l) => l.k === "a").map((l) => l.x)) : null;
  return (
    <article className="sl2-card">
      <div className="sl2-video">
        {tocar && yt ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1`} title={`Vídeo de ${m.t}`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        ) : yt ? (
          <button
            type="button"
            onClick={() => {
              // A rádio para, para o som do vídeo não se misturar com ela.
              document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((a) => a.pause());
              setTocar(true);
            }}
            aria-label={`Tocar o vídeo de ${m.t}`}
          >
            <img src={`https://i.ytimg.com/vi/${yt}/mqdefault.jpg`} alt="" loading="lazy" />
            <span className="sl2-play" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.04-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
              </svg>
            </span>
          </button>
        ) : (
          <span className="sl2-sem-video">{musica ? "Sem vídeo" : "Carregando…"}</span>
        )}
      </div>
      <div className="sl2-info">
        <h4>{m.subtitulo || m.t}</h4>
        <p>
          {tom ? `Tom ${tom}` : "Melodia"}
          {m.subtitulo ? ` · ${m.t.replace(/\s*\([^)]*\)\s*$/, "").slice(0, 60)}` : ""}
        </p>
        <button type="button" className="sl2-cifra" onClick={() => onCifra(m)}>
          Letra e cifra
        </button>
      </div>
    </article>
  );
}

const POR_VEZ = 4;

/**
 * Salmista numa seção só: à esquerda, a aba "Salmo do dia" (ler ou salmodiar) ou "Todos os salmos"
 * (busca e números); à direita, 4 melodias de cada vez com vídeo. "Ver mais" e "Letra e cifra"
 * abrem janelas, sem sair da página.
 */
export function SalmistaSecao({ dias, cabecalho }: { dias: DiaCalendario[]; cabecalho?: React.ReactNode }) {
  const [aba, setAba] = useState<"dia" | "todos">("dia");
  const [inicio, setInicio] = useState(0);
  const [verTodas, setVerTodas] = useState(false);
  const [noModal, setNoModal] = useState(12);
  const [cifra, setCifra] = useState<Melodia | null>(null);
  const itens = useIndice();

  /* --- salmo do dia --- */
  const hoje = useHoje();
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [modo, setModo] = useState<"ler" | "salmodiar">("ler");
  const atual = escolhido ?? (hoje ? (dias.find((d) => d.iso >= hoje)?.iso ?? null) : null);
  const i = dias.findIndex((d) => d.iso === atual);
  const dia = i >= 0 ? dias[i] : null;
  const lit = useLiturgia(atual);
  const cel = useCelebracao(dia?.s);
  const salmo = lit && typeof lit === "object" ? lit.salmo : null;
  const refrao = salmo?.refrao?.trim();
  const estrofes = salmo ? estrofesDoSalmo(salmo.texto) : [];
  const numeroDoDia = Number(salmo?.referencia.match(/Sl\s*(\d+)/i)?.[1] ?? 0) || null;

  /* --- biblioteca --- */
  const [q, setQ] = useState("");
  const [n, setN] = useState<number | null>(null);
  const salmos = useMemo(() => {
    const mapa = new Map<number, { heb: number | null; melodias: (MelodiaCard & { refrao: string })[] }>();
    for (const it of itens ?? []) {
      const sl = salmoDe(it);
      if (!sl) continue;
      const s = mapa.get(sl.n) ?? { heb: sl.heb, melodias: [] };
      const r = sl.refrao ? sl.refrao.charAt(0).toUpperCase() + sl.refrao.slice(1).toLowerCase() : "";
      s.melodias.push({ s: it.s, t: it.t, subtitulo: sl.autor || undefined, refrao: r });
      mapa.set(sl.n, s);
    }
    return mapa;
  }, [itens]);
  const numeros = useMemo(() => {
    const termos = norm(q).split(/\s+/).filter(Boolean);
    return [...salmos.entries()]
      .filter(([num, s]) => {
        if (!termos.length) return true;
        if (termos.every((t) => /^\d+$/.test(t))) return termos.some((t) => String(num) === t || String(s.heb) === t);
        const textos = norm(s.melodias.map((m) => m.refrao).join(" "));
        return termos.every((t) => textos.includes(t));
      })
      .sort((a, b) => a[0] - b[0]);
  }, [salmos, q]);
  const numBib = n !== null && salmos.has(n) ? n : (numeros.find(([num]) => num === 22)?.[0] ?? numeros[0]?.[0] ?? null);

  /* --- melodias mostradas à direita --- */
  const melodias: MelodiaCard[] = useMemo(() => {
    if (aba === "todos") return numBib !== null ? (salmos.get(numBib)?.melodias ?? []) : [];
    const doDia: Melodia[] = cel && typeof cel === "object" ? cel.secoes.filter((s) => /^salmo/i.test(s.n)).flatMap((s) => s.musicas.map(([slug, t]) => ({ s: slug, t }))) : [];
    const ja = new Set(doDia.map((m) => m.s));
    const chave = refrao ? norm(refrao).split(/\s+/).slice(0, 4).join(" ") : "";
    const outras = (numeroDoDia ? (salmos.get(numeroDoDia)?.melodias ?? []) : [])
      .filter((m) => !ja.has(m.s))
      .sort((a, b) => Number(norm(b.refrao).startsWith(chave)) - Number(norm(a.refrao).startsWith(chave)));
    return [...doDia, ...outras];
  }, [aba, numBib, salmos, cel, refrao, numeroDoDia]);

  const vistas = melodias.slice(inicio, inicio + POR_VEZ);
  const tituloDireita =
    aba === "todos"
      ? numBib !== null
        ? `Salmo ${numBib}${salmos.get(numBib)?.heb && salmos.get(numBib)?.heb !== numBib ? ` (${salmos.get(numBib)?.heb})` : ""}`
        : "Salmos"
      : `Melodias do salmo do dia${salmo ? ` · ${salmo.referencia}` : ""}`;
  const trocar = (f: () => void) => {
    f();
    setInicio(0);
  };
  const dt = atual ? new Date(`${atual}T12:00:00`) : null;
  const carregandoDireita = !itens || (aba === "dia" && cel === "carregando");

  return (
    <div className="mp-duas sl2">
      <div className="mp-col-esq">
        {cabecalho}
        <div className="sl2-abas" role="tablist" aria-label="Salmista">
          <button type="button" role="tab" aria-selected={aba === "dia"} onClick={() => trocar(() => setAba("dia"))}>
            Salmo do dia
          </button>
          <button type="button" role="tab" aria-selected={aba === "todos"} onClick={() => trocar(() => setAba("todos"))}>
            Todos os salmos
          </button>
        </div>

        {aba === "dia" ? (
          <>
            <div className="sl2-nav">
              <button type="button" onClick={() => i > 0 && trocar(() => setEscolhido(dias[i - 1].iso))} disabled={i <= 0} aria-label="Dia anterior">
                ‹
              </button>
              <label className="sl2-data">
                <span className="sr-only">Escolher o dia</span>
                <input type="date" value={atual ?? ""} min={dias[0]?.iso} max={dias[dias.length - 1]?.iso} onChange={(e) => e.target.value && trocar(() => setEscolhido(e.target.value))} />
              </label>
              <button
                type="button"
                onClick={() => i >= 0 && i < dias.length - 1 && trocar(() => setEscolhido(dias[i + 1].iso))}
                disabled={i < 0 || i >= dias.length - 1}
                aria-label="Próximo dia"
              >
                ›
              </button>
            </div>
            {dt && (
              <p className="sl2-dia">
                <strong>
                  {SEMANA[dt.getDay()]}, {dt.getDate()} {MESES[dt.getMonth()]}
                  {atual === hoje ? " · hoje" : ""}
                </strong>
                {dia && <span>{dia.t}</span>}
              </p>
            )}
            <div className="sl2-texto">
              {!atual || lit === "carregando" ? (
                <p className="mm-vazio">Carregando o salmo…</p>
              ) : !salmo ? (
                <p className="mm-vazio">Não foi possível carregar o salmo deste dia. Tente de novo em instantes.</p>
              ) : (
                <>
                  <div className="sl2-cab-texto">
                    <p className="sl2-ref">Salmo responsorial · {salmo.referencia}</p>
                    <div className="sl2-modos" role="radiogroup" aria-label="Como usar o salmo">
                      {(["ler", "salmodiar"] as const).map((m) => (
                        <button key={m} type="button" role="radio" aria-checked={modo === m} onClick={() => setModo(m)}>
                          {m === "ler" ? "Ler" : "Salmodiar"}
                        </button>
                      ))}
                    </div>
                  </div>
                  {refrao && (
                    <p className="sl2-refrao">
                      <b>R.</b> {refrao}
                    </p>
                  )}
                  {modo === "salmodiar" && (
                    <p className="sl2-dica">Recite cada linha numa nota só; desça a voz na barra simples (|) e faça a pausa na barra dupla (‖). O povo responde o refrão depois de cada estrofe.</p>
                  )}
                  {estrofes.map((e, k) => (
                    <div key={k} className="sl2-estrofe">
                      {modo === "ler" ? (
                        <p>{e}</p>
                      ) : (
                        linhasDe(e).map((l, j, todas) => (
                          <p key={j}>
                            {l}
                            <span className="sl2-respira" aria-hidden="true">
                              {j === todas.length - 1 ? " ‖" : " |"}
                            </span>
                          </p>
                        ))
                      )}
                      {refrao && <p className="sl2-volta">R.</p>}
                    </div>
                  ))}
                </>
              )}
            </div>
          </>
        ) : (
          <>
            <input className="sl2-busca" value={q} onChange={(e) => trocar(() => setQ(e.target.value))} placeholder="Número ou palavra do refrão: 22, pastor, luz…" aria-label="Buscar salmo" />
            {!itens ? (
              <p className="mm-vazio">Carregando os salmos…</p>
            ) : (
              <>
                <p className="sl2-total">
                  {numeros.length} {numeros.length === 1 ? "salmo" : "salmos"} com melodia
                </p>
                <div className="sl2-numeros" role="listbox" aria-label="Salmos">
                  {numeros.map(([num, s]) => (
                    <button key={num} type="button" role="option" aria-selected={num === numBib} onClick={() => trocar(() => setN(num))} title={s.melodias[0]?.refrao}>
                      {num}
                      {s.heb && s.heb !== num ? <small>({s.heb})</small> : null}
                    </button>
                  ))}
                </div>
                <p className="sl2-nota">Numeração litúrgica; entre parênteses, a da Bíblia hebraica.</p>
              </>
            )}
          </>
        )}
      </div>

      <div className="sl2-direita">
        <div className="sl2-cab-direita">
          <h3 className="mp-sub">{tituloDireita}</h3>
          {melodias.length > POR_VEZ && (
            <span className="sl2-setas">
              <button type="button" onClick={() => setInicio((v) => Math.max(0, v - POR_VEZ))} disabled={inicio === 0} aria-label="Melodias anteriores">
                ‹
              </button>
              <button type="button" onClick={() => setInicio((v) => (v + POR_VEZ < melodias.length ? v + POR_VEZ : v))} disabled={inicio + POR_VEZ >= melodias.length} aria-label="Próximas melodias">
                ›
              </button>
            </span>
          )}
        </div>
        {carregandoDireita ? (
          <p className="mm-vazio">Carregando as melodias…</p>
        ) : vistas.length ? (
          <>
            <div className="sl2-grade">
              {vistas.map((m) => (
                <Cartao key={m.s} m={m} onCifra={setCifra} />
              ))}
            </div>
            {melodias.length > POR_VEZ && (
              <button
                type="button"
                className="btn btn-soft sl2-mais"
                onClick={() => {
                  setNoModal(12);
                  setVerTodas(true);
                }}
              >
                Ver mais melodias ({melodias.length})
              </button>
            )}
          </>
        ) : (
          <p className="mm-vazio">Ainda não há melodias para este salmo. Use “Salmodiar”: a recitação numa nota só serve para qualquer salmo.</p>
        )}
      </div>

      <Janela aberta={verTodas} onFechar={() => setVerTodas(false)} titulo={tituloDireita} subtitulo={`${melodias.length} melodias com vídeo e cifra`} className="sl2-janela">
        <div className="sl2-grade sl2-grade-modal">
          {melodias.slice(0, noModal).map((m) => (
            <Cartao key={m.s} m={m} onCifra={setCifra} />
          ))}
        </div>
        {melodias.length > noModal && (
          <div className="sec-mais">
            <button type="button" className="btn btn-soft" onClick={() => setNoModal((v) => v + 12)}>
              Mostrar mais ({melodias.length - noModal})
            </button>
          </div>
        )}
      </Janela>

      <Janela aberta={Boolean(cifra)} onFechar={() => setCifra(null)} titulo={cifra?.t ?? "Letra e cifra"} className="sl2-janela sl2-janela-cifra" semCabecalho>
        {cifra && (
          <>
            <button type="button" onClick={() => setCifra(null)} className="a11y-close sl2-fechar" aria-label="Fechar a letra e cifra">
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
            <MusicaApp key={cifra.s} slug={cifra.s} emJanela />
          </>
        )}
      </Janela>
    </div>
  );
}

