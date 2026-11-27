"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Capela } from "./capela";

/**
 * Trilha para meditar o terço (tela do terço no app).
 * - Músicas marianas: gravações em domínio público / CC0 (Wikimedia Commons), servidas pelo próprio portal.
 * - Trilha da capela: música gerada ao vivo no aparelho, no tom dos mistérios do dia.
 * - A música abaixa sozinha enquanto a voz do "Rezar guiado" fala e volta nos silêncios.
 * - O anel em volta do play respira devagar (5 s inspirar, 5 s expirar) para acompanhar a oração.
 */

export type Faixa = { arquivo: string; titulo: string; detalhe: string; credito: string; licenca: string; fonte: string };

export const FAIXAS_MARIANAS: Faixa[] = [
  {
    arquivo: "/terco/trilhas/ave-maria-gounod-violoncelo.mp3",
    titulo: "Ave Maria",
    detalhe: "Bach e Gounod · violoncelo",
    credito: "John Michel (violoncelo)",
    licenca: "Domínio público",
    fonte: "https://commons.wikimedia.org/wiki/File:JOHN_MICHEL_CELLO-BACH_AVE_MARIA.ogg",
  },
  {
    arquivo: "/terco/trilhas/ave-maria-bruckner-coral.mp3",
    titulo: "Ave Maria",
    detalhe: "Anton Bruckner · coral",
    credito: "Sea Chanters, Banda da Marinha dos EUA",
    licenca: "Domínio público",
    fonte: "https://commons.wikimedia.org/wiki/File:Ave_Maria_(USNB).ogg",
  },
  {
    arquivo: "/terco/trilhas/ave-maris-stella-orgao.mp3",
    titulo: "Ave Maris Stella",
    detalhe: "Jean-François Dandrieu · órgão",
    credito: "Gravação em domínio público",
    licenca: "Domínio público",
    fonte: "https://commons.wikimedia.org/wiki/File:Dandrieu_Fugue_AveMarisStela.oga",
  },
  {
    arquivo: "/terco/trilhas/ave-maria-parsons-coral.mp3",
    titulo: "Ave Maria",
    detalhe: "Robert Parsons · coral",
    credito: "Coro da St. Paul's Episcopal Church, Indianápolis",
    licenca: "CC0",
    fonte: "https://commons.wikimedia.org/wiki/File:Ave_Maria_-_Parsons.ogg",
  },
  {
    arquivo: "/terco/trilhas/ave-maria-schubert.mp3",
    titulo: "Ave Maria",
    detalhe: "Franz Schubert",
    credito: "Free Tim",
    licenca: "CC0",
    fonte: "https://commons.wikimedia.org/wiki/File:Free_Tim_-_Schuberts_Ave_Maria.ogg",
  },
];

type Modo = "silencio" | "marianas" | "capela";
const NOMES: Record<string, string> = { gozosos: "Gozosos", luminosos: "Luminosos", dolorosos: "Dolorosos", gloriosos: "Gloriosos", misericordia: "da Misericórdia" };

type Detalhe = { tipo: "mariano" | "misericordia"; conjunto: string; guiado: boolean };

const lerPrefs = (chave: string): { modo?: Modo; volume?: number; abaixar?: boolean } => {
  try {
    return JSON.parse(localStorage.getItem(chave) ?? "{}");
  } catch {
    return {};
  }
};
const gravarPrefs = (chave: string, v: object) => {
  try {
    localStorage.setItem(chave, JSON.stringify(v));
  } catch {
    /* navegação privada */
  }
};
const avisarApp = (origem: string, msg: object) => {
  try {
    if (window.parent !== window) window.parent.postMessage({ cc: origem, ...msg }, location.origin);
  } catch {
    /* fora do app */
  }
};

type Props = {
  /** Músicas gravadas desta tela (padrão: as marianas do terço). */
  faixas?: Faixa[];
  /** Onde guardar volume e escolha no aparelho. */
  chave?: string;
  titulo?: string;
  rotuloMusicas?: string;
  artista?: string;
  /** Harmonia fixa da trilha da capela (sem isso, segue os mistérios do terço). */
  modoCapela?: string;
  descricaoCapela?: string;
  /** Quem avisa o app da rádio que a música começou. */
  origem?: string;
  /** "reza" no terço, "lê" na Bíblia. */
  verbo?: string;
  /** Sem voz junto (ex.: leitura da Bíblia): esconde o "abaixar com a voz". */
  semVoz?: boolean;
};

export function TrilhaMariana({
  faixas: FAIXAS = FAIXAS_MARIANAS,
  chave: CHAVE = "cc-terco-trilha",
  titulo = "Música para meditar",
  rotuloMusicas = "Músicas marianas",
  artista = "Terço digital · Rádio Conexão Católica",
  modoCapela,
  descricaoCapela,
  origem = "terco",
  verbo = "reza",
  semVoz = false,
}: Props = {}) {
  const [modo, setModo] = useState<Modo>("silencio");
  const [tocando, setTocando] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [faixa, setFaixa] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [abaixar, setAbaixar] = useState(true);
  const [falando, setFalando] = useState(false);
  const [misterioDoTerco, setMisterio] = useState<string>("gozosos");
  const misterio = modoCapela ?? misterioDoTerco;
  const [mini, setMini] = useState(false);
  const [lista, setLista] = useState(false);

  const ctx = useRef<AudioContext | null>(null);
  const mestre = useRef<GainNode | null>(null);
  const voz = useRef<GainNode | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const capela = useRef<Capela | null>(null);
  const painel = useRef<HTMLElement>(null);

  // Preferências guardadas no aparelho
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const p = lerPrefs(CHAVE);
      if (typeof p.volume === "number") setVolume(p.volume);
      if (typeof p.abaixar === "boolean") setAbaixar(p.abaixar);
      if (p.modo === "marianas" || p.modo === "capela") setModo(p.modo);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => gravarPrefs(CHAVE, { modo, volume, abaixar }), [CHAVE, modo, volume, abaixar]);

  // Onde a oração está (vem do terço digital): mistérios do dia para a trilha da capela
  useEffect(() => {
    if (modoCapela) return;
    const ouvir = (e: Event) => {
      const d = (e as CustomEvent<Detalhe>).detail;
      setMisterio(d.tipo === "misericordia" ? "misericordia" : d.conjunto);
    };
    addEventListener("cc:terco", ouvir);
    return () => removeEventListener("cc:terco", ouvir);
  }, [modoCapela]);
  useEffect(() => capela.current?.mudarModo(misterio), [misterio]);

  /** Liga o áudio na primeira vez (precisa de um toque do usuário no celular). */
  const prepararAudio = useCallback(() => {
    if (ctx.current) {
      if (ctx.current.state === "suspended") void ctx.current.resume();
      return ctx.current;
    }
    const c = new AudioContext();
    const m = c.createGain();
    const v = c.createGain();
    m.gain.value = volume;
    m.connect(v).connect(c.destination);
    ctx.current = c;
    mestre.current = m;
    voz.current = v;
    const a = new Audio();
    a.preload = "none";
    a.crossOrigin = "anonymous";
    c.createMediaElementSource(a).connect(m);
    audio.current = a;
    capela.current = new Capela(c, m);
    capela.current.mudarModo(misterio);
    return c;
  }, [volume, misterio]);

  // Volume
  useEffect(() => {
    if (mestre.current && ctx.current) mestre.current.gain.setTargetAtTime(volume, ctx.current.currentTime, 0.15);
  }, [volume]);

  // A música abaixa enquanto a voz do aparelho reza (e volta nos silêncios)
  useEffect(() => {
    if (!tocando) return;
    // A voz fala frase por frase, com pausas curtas de respiração: a música só volta depois de 1,5 s de silêncio
    let ultimaFala = 0;
    const t = setInterval(() => {
      const d = document.documentElement.dataset;
      if (window.speechSynthesis?.speaking || d.tercoVoz === "1" || d.bibliaVoz === "1") ultimaFala = Date.now();
      setFalando(Date.now() - ultimaFala < 1500);
    }, 150);
    return () => clearInterval(t);
  }, [tocando]);
  useEffect(() => {
    if (!voz.current || !ctx.current) return;
    voz.current.gain.setTargetAtTime(abaixar && falando ? 0.28 : 1, ctx.current.currentTime, falando ? 0.12 : 0.5);
  }, [falando, abaixar]);

  // Fim de uma música: passa para a próxima (a lista volta ao começo)
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const proxima = () => setFaixa((f) => (f + 1) % FAIXAS.length);
    const esperando = () => setCarregando(true);
    const ok = () => setCarregando(false);
    a.addEventListener("ended", proxima);
    a.addEventListener("waiting", esperando);
    a.addEventListener("playing", ok);
    return () => {
      a.removeEventListener("ended", proxima);
      a.removeEventListener("waiting", esperando);
      a.removeEventListener("playing", ok);
    };
  }, [tocando]);

  // Toca o que está escolhido
  useEffect(() => {
    const a = audio.current;
    const cap = capela.current;
    if (!a || !cap) return;
    if (!tocando || modo === "silencio") {
      a.pause();
      cap.desligar();
      return;
    }
    if (modo === "capela") {
      a.pause();
      cap.ligar(1);
    } else {
      cap.desligar();
      const f = FAIXAS[faixa];
      if (!a.src.endsWith(f.arquivo)) a.src = f.arquivo;
      setCarregando(true);
      a.play()
        .then(() => setCarregando(false))
        .catch(() => {
          setCarregando(false);
          setTocando(false);
        });
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: `${f.titulo} (${f.detalhe})`,
          artist: artista,
          artwork: [{ src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" }],
        });
      } catch {
        /* sem controles na tela de bloqueio */
      }
    }
    avisarApp(origem, { musica: true });
  }, [tocando, modo, faixa, FAIXAS, artista, origem]);

  // O app pede para parar (ao voltar para o app ou ao tocar a rádio)
  useEffect(() => {
    const ouvir = (e: MessageEvent) => {
      if (e.origin === location.origin && e.data?.cc === "app" && e.data.pausar) setTocando(false);
    };
    addEventListener("message", ouvir);
    return () => removeEventListener("message", ouvir);
  }, []);

  // Para tudo ao sair da tela
  useEffect(
    () => () => {
      audio.current?.pause();
      capela.current?.desligar();
      void ctx.current?.close();
    },
    [],
  );

  // Barrinha fixa embaixo quando o painel sai da tela com música tocando
  useEffect(() => {
    const el = painel.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setMini(!e.isIntersecting), { threshold: 0 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const escolher = (m: Modo) => {
    if (m === "silencio") {
      setModo(m);
      setTocando(false);
      return;
    }
    prepararAudio();
    setModo(m);
    setTocando(true);
  };
  const alternar = () => {
    if (modo === "silencio") return escolher("marianas");
    prepararAudio();
    setTocando((t) => !t);
  };
  const tocarFaixa = (k: number) => {
    prepararAudio();
    setModo("marianas");
    setFaixa(k);
    setTocando(true);
  };

  const f = FAIXAS[faixa];
  const ativo = tocando && modo !== "silencio";
  const nomeMisterio = NOMES[misterio] ?? "";
  const agoraTitulo = modo === "capela" ? "Trilha da capela" : modo === "marianas" ? f.titulo : "Em silêncio";
  const agoraDetalhe =
    modo === "capela"
      ? (descricaoCapela ?? `Gerada ao vivo no tom dos mistérios ${nomeMisterio}`)
      : modo === "marianas"
        ? f.detalhe
        : "Escolha uma música para meditar";

  const play = (grande = false) => (
    <button
      type="button"
      className={`tm-play${grande ? " tm-play-xl" : ""}${ativo ? " on" : ""}${carregando && ativo ? " carregando" : ""}`}
      onClick={alternar}
      aria-label={ativo ? "Pausar a música" : "Tocar a música"}
    >
      {ativo ? (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
      )}
    </button>
  );

  return (
    <>
      <section ref={painel} className={`tm${ativo ? " tm-ativo" : ""}${falando && abaixar && ativo ? " tm-falando" : ""}`} aria-labelledby="tm-titulo">
        <header className="tm-cab">
          <h2 id="tm-titulo">{titulo}</h2>
          <p>{semVoz ? "Leia em silêncio ou com música" : abaixar ? `Abaixa sozinha quando a voz ${verbo}` : "Volume sempre igual"}</p>
        </header>

        <div className="tm-modos" role="radiogroup" aria-label="O que tocar enquanto reza">
          {(
            [
              ["silencio", "Silêncio"],
              ["marianas", rotuloMusicas],
              ["capela", "Trilha da capela"],
            ] as const
          ).map(([m, nome]) => (
            <button key={m} type="button" role="radio" aria-checked={modo === m} onClick={() => escolher(m)}>
              {nome}
            </button>
          ))}
        </div>

        <div className="tm-agora">
          <div className="tm-aura" aria-hidden="true">
            <i />
            <i />
            {play(true)}
          </div>
          <div className="tm-info" aria-live="polite">
            <b>{agoraTitulo}</b>
            <span>{agoraDetalhe}</span>
            {ativo && <em className="tm-resp">{falando && abaixar ? (verbo === "reza" ? "A voz está rezando…" : "A voz está lendo…") : "Respire com o anel"}</em>}
          </div>
          {modo === "marianas" && (
            <button type="button" className="tm-prox" onClick={() => tocarFaixa((faixa + 1) % FAIXAS.length)} aria-label="Próxima música">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 5l9 7-9 7zM17 5h2v14h-2z" />
              </svg>
            </button>
          )}
        </div>

        {modo === "marianas" && (
          <button type="button" className="tm-abrir-lista" aria-expanded={lista} onClick={() => setLista((v) => !v)}>
            {lista ? "Fechar a lista" : `Escolher a música (${FAIXAS.length})`}
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        )}
        {modo === "marianas" && lista && (
          <ol className="tm-lista">
            {FAIXAS.map((x, k) => (
              <li key={x.arquivo}>
                <button
                  type="button"
                  aria-current={k === faixa ? "true" : undefined}
                  onClick={() => {
                    tocarFaixa(k);
                    setLista(false);
                  }}
                >
                  <span className="tm-eq" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <b>{x.titulo}</b>
                  <small>{x.detalhe}</small>
                </button>
              </li>
            ))}
          </ol>
        )}

        <div className="tm-ajustes">
          <label className="tm-vol">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7" />
            </svg>
            <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => setVolume(Number(e.target.value))} aria-label="Volume da música" />
          </label>
          {!semVoz && (
            <label className="tm-chave">
              <input type="checkbox" checked={abaixar} onChange={(e) => setAbaixar(e.target.checked)} />
              <span>Abaixar com a voz</span>
            </label>
          )}
        </div>

        {modo === "marianas" && (
          <p className="tm-credito">
            {f.credito} · {f.licenca} ·{" "}
            <a href={f.fonte} target="_blank" rel="noopener">
              Wikimedia Commons
            </a>
          </p>
        )}
      </section>

      {mini && ativo && (
        <div className="tm-mini" role="region" aria-label="Música tocando">
          {play()}
          <p>
            <b>{agoraTitulo}</b>
            <span>{modo === "capela" ? (descricaoCapela ?? `Mistérios ${nomeMisterio}`) : f.detalhe}</span>
          </p>
          <button type="button" className="tm-mini-ir" onClick={() => painel.current?.scrollIntoView({ behavior: "smooth", block: "center" })}>
            Trocar
          </button>
        </div>
      )}
    </>
  );
}
