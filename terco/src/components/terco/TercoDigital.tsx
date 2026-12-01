"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { esperarVozes, vozDoAparelho } from "@/components/biblia/app/voz";
import { ContasGrandes } from "./ContasGrandes";
import { MISTERIOS, ORACAO, conjuntoDoDia, passosDaMisericordia, passosDoTerco, type Passo } from "@/components/formacao/devocionario/oracoes";
import { hojeEmSaoPaulo } from "@/components/musicas/festas";
import { usePlayer } from "@/components/player/PlayerProvider";
import { agoraBrasilia, programacaoAtual } from "@/lib/programacao";

/**
 * Terço digital: rezar conta por conta com o terço desenhado, os mistérios do dia e a meditação de cada um.
 * - Rezar guiado: a voz do aparelho reza e avança sozinha (mãos livres).
 * - Em dupla: a voz reza a 1ª parte (Ave-Maria, Pai-Nosso, Glória) e espera, em silêncio, a sua resposta.
 * - Modo foco: tela cheia escura, a tela não apaga, toque ou deslize para avançar.
 * - Vibração a cada conta, sino ao fim de cada dezena; o progresso, a intenção e os dias rezados ficam no aparelho.
 * - Mostra o próximo terço ao vivo na rádio, com o play.
 */
type Tipo = "mariano" | "misericordia";
type Salvo = { tipo: Tipo; conjunto: string | null; i: number; dia: string };
type Estatisticas = { total: number; dias: string[] };

const CHAVE = "cc-terco-v1";
const CHAVE_STATS = "cc-terco-stats";
const CHAVE_INTENCAO = "cc-terco-intencao";
const CHAVE_MODO = "cc-terco-modo";

const ler = <T,>(k: string): T | null => {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
};
const gravar = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* navegação privada */
  }
};

const useDiaDaSemana = () =>
  useSyncExternalStore(
    () => () => {},
    () => new Date(`${hojeEmSaoPaulo()}T12:00:00`).getDay(),
    () => null,
  );

/** Dias seguidos rezando, contando de hoje (ou de ontem, se hoje ainda não rezou) para trás. */
function sequencia(dias: string[], hoje: string) {
  const set = new Set(dias);
  const d = new Date(`${hoje}T12:00:00`);
  if (!set.has(hoje)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(d.toLocaleDateString("sv-SE"))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/* ---------- som e voz ---------- */

let audio: AudioContext | null = null;
/** Sino suave (sintetizado no aparelho, sem arquivo de áudio). */
function sino(forte = false) {
  try {
    audio ??= new AudioContext();
    const t = audio.currentTime;
    for (const [freq, ganho] of forte ? [[660, 0.18], [990, 0.12], [1320, 0.06]] : [[880, 0.1], [1320, 0.05]]) {
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(ganho, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (forte ? 2.4 : 1.4));
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 2.5);
    }
  } catch {
    /* sem áudio */
  }
}
const vibrar = (ms: number | number[]) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* sem vibração */
  }
};

/** Vozes em português do aparelho, das mais naturais (neurais, "online", aprimoradas) para as mais robóticas. */
/** O terço inteiro na mesma voz feminina (a mesma das orações gravadas), sempre no mesmo tom. */
const vozFeminina = () => vozDoAparelho("feminina");

/**
 * Fala como uma pessoa reza: frase por frase, com pausas de respiração nas vírgulas e nos pontos
 * sempre na mesma voz feminina e no mesmo tom (a voz do aparelho falando tudo de uma vez soa robótica).
 */
function falarComoGente(texto: string, velocidade: number, aoTerminar: () => void) {
  const voz = window.speechSynthesis;
  const frases: { t: string; pausa: number }[] = [];
  for (const linha of texto.split(/\n+/)) {
    const pedacos = linha.split(/(?<=[,;:.!?])\s+/);
    pedacos.forEach((t, k) => {
      const f = t.trim();
      if (!f) return;
      const ultimo = f.slice(-1);
      const fimDaLinha = k === pedacos.length - 1;
      frases.push({ t: f, pausa: fimDaLinha || /[.!?]/.test(ultimo) ? 650 : /[;:]/.test(ultimo) ? 420 : 240 });
    });
  }
  let k = 0;
  let parado = false;
  let espera: number | undefined;
  let { voz: v, tom } = vozFeminina();
  const proxima = () => {
    if (parado) return;
    if (k >= frases.length) return aoTerminar();
    const { t, pausa } = frases[k++];
    const fala = new SpeechSynthesisUtterance(t);
    fala.lang = v?.lang ?? "pt-BR";
    if (v) fala.voice = v;
    fala.rate = velocidade;
    fala.pitch = tom;
    fala.onend = () => {
      espera = window.setTimeout(proxima, pausa / velocidade);
    };
    voz.speak(fala);
  };
  voz.cancel();
  // Só começa quando a voz feminina estiver pronta (senão o navegador usaria a voz padrão, às vezes masculina)
  if (v) proxima();
  else
    void esperarVozes().then(() => {
      ({ voz: v, tom } = vozFeminina());
      proxima();
    });
  return () => {
    parado = true;
    window.clearTimeout(espera);
    voz.cancel();
  };
}

/* ---------- voz gravada (Ana Alice): as orações gravadas tocam no lugar da voz do aparelho ---------- */

type Gravacoes = { oracoes: Record<string, { inteira?: string[]; puxa?: string[] }> };
let gravacoes: Promise<Gravacoes | null> | null = null;
const carregarGravacoes = () =>
  (gravacoes ??= fetch("/terco/voz/indice.json")
    .then((r) => (r.ok ? (r.json() as Promise<Gravacoes>) : null))
    .catch(() => null));

const ID_DA_ORACAO = new Map<string, string>(Object.values(ORACAO).map((o) => [o.nome, o.id]));
const ORDINAL = /^(Primeiro|Segundo|Terceiro|Quarto|Quinto) mistério/;

/** A gravação deste passo (inteira ou só a parte de quem puxa), ou null para usar a voz do aparelho. */
function gravacaoDe(g: Gravacoes | null, p: Passo, conjunto: string, soPuxa: boolean, i: number) {
  if (!g) return null;
  const id = ORDINAL.test(p.nome) && p.misterio !== undefined ? `misterio-${conjunto}-${p.misterio + 1}` : ID_DA_ORACAO.get(p.nome);
  const o = id ? g.oracoes[id] : undefined;
  const lista = soPuxa ? o?.puxa : o?.inteira;
  return lista?.length ? lista[i % lista.length] : null; // alterna as versões gravadas (ex.: duas Ave-Marias)
}

// Um único elemento de áudio, liberado no toque em "Rezar guiado" (o iPhone só deixa tocar depois de um toque).
let vozEl: HTMLAudioElement | null = null;
const elVoz = () => (vozEl ??= new Audio());
const SILENCIO = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
function liberarVoz() {
  const a = elVoz();
  if (a.src) return;
  a.src = SILENCIO;
  a.play().catch(() => {});
}
const marcarVoz = (on: boolean) => {
  // a música do app abaixa enquanto a voz gravada reza
  if (on) document.documentElement.dataset.tercoVoz = "1";
  else delete document.documentElement.dataset.tercoVoz;
};
function tocarGravacao(url: string, velocidade: number, proxima: string | null, aoTerminar: () => void) {
  const a = elVoz();
  let parado = false;
  a.onended = () => {
    marcarVoz(false);
    if (!parado) aoTerminar();
  };
  a.onerror = () => {
    marcarVoz(false);
    if (!parado) aoTerminar();
  };
  a.src = url;
  a.playbackRate = Math.min(1.3, Math.max(0.75, velocidade / 0.9));
  marcarVoz(true);
  a.play().catch(() => {
    marcarVoz(false);
    if (!parado) aoTerminar();
  });
  // deixa a próxima oração já baixada, para não haver espera entre uma e outra
  if (proxima) fetch(proxima).catch(() => {});
  return () => {
    parado = true;
    a.onended = a.onerror = null;
    a.pause();
    marcarVoz(false);
  };
}

/** Orações rezadas em dois coros: a 1ª linha é de quem puxa, o resto é a resposta. */
const EM_DUPLA = new Set(["Ave-Maria", "Pai-Nosso", "Glória", "Pela sua dolorosa Paixão"]);
const partes = (p: Passo) => {
  const [puxa, ...resto] = p.texto.split("\n");
  return { puxa, responde: resto.join(" ") };
};
const limpar = (t: string) => t.replace(/^[VR]\. /gm, "").replace(/\(([^)]*)\)/g, "$1");

/* ---------- o próximo terço ao vivo na rádio ---------- */

function useProximoTercoNaRadio() {
  const [agora, setAgora] = useState<Date | null>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => setAgora(new Date()));
    const t = setInterval(() => setAgora(new Date()), 60_000);
    return () => {
      cancelAnimationFrame(id);
      clearInterval(t);
    };
  }, []);
  return proximoTerco(agora);
}

function proximoTerco(agora: Date | null) {
  {
    if (!agora) return null;
    const { dow, min } = agoraBrasilia(agora);
    const diaDe = (d: number) => (d === 0 ? "Domingo" : d === 6 ? "Sábado" : "Seg-Sex");
    for (let k = 0; k < 7; k++) {
      const d = (dow + k) % 7;
      const lista = programacaoAtual().filter((p) => p.dia === diaDe(d) && /ter[cç]o|miseric[oó]rdia/i.test(p.nome));
      for (const p of lista) {
        const ini = Number(p.hora.slice(0, 2)) * 60 + Number(p.hora.slice(3, 5));
        if (k > 0 || ini + 60 > min) return { ...p, aoVivo: k === 0 && min >= ini && min < ini + 60, quando: k === 0 ? "hoje" : k === 1 ? "amanhã" : ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"][d] };
      }
    }
    return null;
  }
}

/* ---------- componente ---------- */

export function TercoDigital({ tipoInicial = "mariano", id = "terco-digital" }: { tipoInicial?: Tipo; id?: string }) {
  const dia = useDiaDaSemana();
  const [tipo, setTipo] = useState<Tipo>(tipoInicial);
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const conjunto = MISTERIOS.find((c) => c.id === escolhido) ?? (dia === null ? MISTERIOS[0] : conjuntoDoDia(dia));
  const passos = useMemo(() => (tipo === "mariano" ? passosDoTerco(conjunto) : passosDaMisericordia()), [tipo, conjunto]);
  const [i, setI] = useState(0);
  const passo = passos[Math.min(i, passos.length - 1)];

  const [guiado, setGuiado] = useState(false);
  /** Guiado: a voz conduz e avança sozinha. Manual: a pessoa reza no seu ritmo, tocando nas contas. */
  const [modo, setModo] = useState<"guiado" | "manual">("guiado");
  const [ouvindo, setOuvindo] = useState(false);
  const [dupla, setDupla] = useState(false);
  const [velocidade, setVelocidade] = useState(0.9);
  const [grav, setGrav] = useState<Gravacoes | null>(null);
  const [suaVez, setSuaVez] = useState(false);
  const [foco, setFoco] = useState(false);
  const [intencao, setIntencao] = useState("");
  const [stats, setStats] = useState<Estatisticas>({ total: 0, dias: [] });
  const [concluido, setConcluido] = useState(false);
  const [restaurado, setRestaurado] = useState<number | null>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const tempo = useRef<number | null>(null);
  const radio = useProximoTercoNaRadio();
  const { toggle, isPlaying, live } = usePlayer();

  // Volta de onde parou hoje, a intenção e as contas do aparelho.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const s = ler<Salvo>(CHAVE);
      if (s && s.dia === hojeEmSaoPaulo() && s.i > 0) {
        setTipo(s.tipo);
        setEscolhido(s.conjunto);
        setI(s.i);
        setRestaurado(s.i);
      }
      setIntencao(ler<string>(CHAVE_INTENCAO) ?? "");
      const m = ler<string>(CHAVE_MODO);
      if (m === "manual" || m === "guiado") setModo(m);
      setStats(ler<Estatisticas>(CHAVE_STATS) ?? { total: 0, dias: [] });
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (i > 0) gravar(CHAVE, { tipo, conjunto: escolhido, i, dia: hojeEmSaoPaulo() } satisfies Salvo);
  }, [tipo, escolhido, i]);

  // Avisa a página (ex.: a trilha sonora do app) onde a oração está: tipo, mistérios, dezena e se a voz está guiando.
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("cc:terco", { detail: { tipo, conjunto: conjunto.id, misterio: passos[i]?.misterio ?? null, i, total: passos.length, guiado } }),
    );
  }, [tipo, conjunto.id, i, passos, guiado]);

  const pararVoz = useCallback(() => {
    window.speechSynthesis?.cancel();
    vozEl?.pause();
    marcarVoz(false);
    if (tempo.current) window.clearTimeout(tempo.current);
    tempo.current = null;
    setSuaVez(false);
    setOuvindo(false);
  }, []);

  // Orações gravadas com voz natural; "?dupla=1" no endereço já abre com o Rezar em dupla ligado
  useEffect(() => {
    let vivo = true;
    void carregarGravacoes().then((g) => vivo && setGrav(g));
    window.speechSynthesis?.getVoices(); // começa a carregar as vozes do aparelho (reserva)
    const id = requestAnimationFrame(() => {
      if (new URLSearchParams(location.search).get("dupla") === "1") setDupla(true);
    });
    return () => {
      vivo = false;
      cancelAnimationFrame(id);
    };
  }, []);

  const terminar = useCallback(() => {
    setGuiado(false);
    setConcluido(true);
    sino(true);
    vibrar([40, 80, 40, 80, 120]);
    const hoje = hojeEmSaoPaulo();
    setStats((s) => {
      const novo = { total: s.total + 1, dias: [...new Set([...s.dias, hoje])].slice(-120) };
      gravar(CHAVE_STATS, novo);
      return novo;
    });
    gravar(CHAVE, { tipo, conjunto: escolhido, i: 0, dia: hoje } satisfies Salvo);
  }, [tipo, escolhido]);

  const ir = useCallback(
    (n: number, manual = true) => {
      if (manual) pararVoz();
      const novo = Math.max(0, Math.min(passos.length - 1, n));
      setConcluido(false);
      setRestaurado(null);
      setI(novo);
      if (novo !== n && n > novo) return terminar();
      const atual = passos[novo];
      const anterior = passos[novo - 1];
      // Fim de uma dezena: sino; nas outras contas, uma vibração curta.
      if (anterior && anterior.misterio !== undefined && atual.misterio !== anterior.misterio) {
        sino();
        vibrar(35);
      } else vibrar(10);
    },
    [passos, pararVoz, terminar],
  );

  // Rezar guiado: fala a oração atual e avança sozinho (no modo em dupla, espera a resposta em silêncio).
  useEffect(() => {
    if (!guiado || !window.speechSynthesis) return;
    const p = passos[i];
    const dois = dupla && EM_DUPLA.has(p.nome);
    const { puxa, responde } = partes(p);
    const texto = dois ? puxa : `${p.nome}.\n${p.texto}`;
    const seguir = () => {
      if (i >= passos.length - 1) return terminar();
      ir(i + 1, false);
    };
    const depois = () => {
      if (dois && responde) {
        setSuaVez(true);
        // Tempo da resposta: o tamanho do texto no ritmo de quem reza em voz alta.
        tempo.current = window.setTimeout(() => {
          setSuaVez(false);
          seguir();
        }, Math.max(2500, (responde.length * 62) / velocidade));
      } else tempo.current = window.setTimeout(seguir, 900);
    };
    const url = gravacaoDe(grav, p, conjunto.id, dois, i);
    const prox = passos[i + 1] ? gravacaoDe(grav, passos[i + 1], conjunto.id, dupla && EM_DUPLA.has(passos[i + 1].nome), i + 1) : null;
    const parar = url ? tocarGravacao(url, velocidade, prox, depois) : falarComoGente(limpar(texto), velocidade, depois);
    return () => {
      parar();
      if (tempo.current) window.clearTimeout(tempo.current);
    };
  }, [guiado, dupla, i, passos, velocidade, ir, terminar, grav, conjunto.id]);

  // Modo manual: "Ouvir esta oração" lê só a conta atual, na voz gravada quando houver, e não avança.
  useEffect(() => {
    if (!ouvindo || guiado) return;
    const p = passos[i];
    const url = gravacaoDe(grav, p, conjunto.id, false, i);
    const fim = () => setOuvindo(false);
    const parar = url ? tocarGravacao(url, velocidade, null, fim) : falarComoGente(limpar(`${p.nome}.
${p.texto}`), velocidade, fim);
    return () => parar();
  }, [ouvindo, guiado, i, passos, grav, conjunto.id, velocidade]);

  const trocarModo = (m: "guiado" | "manual") => {
    pararVoz();
    setGuiado(false);
    setModo(m);
    gravar(CHAVE_MODO, m);
  };

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  // A tela não apaga enquanto reza guiado ou no modo foco.
  useEffect(() => {
    if (!guiado && !foco) return;
    let trava: WakeLockSentinel | null = null;
    navigator.wakeLock
      ?.request("screen")
      .then((t) => (trava = t))
      .catch(() => {});
    return () => {
      trava?.release().catch(() => {});
    };
  }, [guiado, foco]);

  // Modo foco em tela cheia.
  useEffect(() => {
    const sair = () => {
      if (!document.fullscreenElement) setFoco(false);
    };
    document.addEventListener("fullscreenchange", sair);
    return () => document.removeEventListener("fullscreenchange", sair);
  }, []);
  const alternarFoco = async () => {
    if (foco) {
      setFoco(false);
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
      return;
    }
    setFoco(true);
    await raiz.current?.requestFullscreen?.().catch(() => {});
  };

  // Deslizar para os lados no cartão da oração.
  const toque = useRef<number | null>(null);
  const aoSoltar = (x: number) => {
    if (toque.current === null) return;
    const dx = x - toque.current;
    toque.current = null;
    if (Math.abs(dx) > 50) ir(dx < 0 ? i + 1 : i - 1);
    else if (foco) ir(i + 1);
  };

  const teclas = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === " ") ir(i + 1);
    else if (e.key === "ArrowLeft") ir(i - 1);
    else if (e.key === "Escape" && foco) alternarFoco();
    else return;
    e.preventDefault();
  };

  const trocarTipo = (t: Tipo) => {
    pararVoz();
    setGuiado(false);
    setTipo(t);
    setI(0);
    setConcluido(false);
  };

  const rezadas = new Set(passos.slice(0, i).map((x) => x.conta));
  const titulos = tipo === "mariano" ? conjunto.misterios.map((m) => m.titulo) : ["1ª dezena", "2ª dezena", "3ª dezena", "4ª dezena", "5ª dezena"];
  const misterioAtual = passo.misterio !== undefined && tipo === "mariano" ? conjunto.misterios[passo.misterio] : null;
  const aveNaDezena = passo.conta?.startsWith("d") ? Number(passo.conta.split("-")[1]) + 1 : null;
  const hoje = dia === null ? null : hojeEmSaoPaulo();
  const seguidos = hoje ? sequencia(stats.dias, hoje) : 0;
  const pct = Math.round(((i + 1) / passos.length) * 100);
  const { puxa, responde } = partes(passo);
  const doisCoros = dupla && EM_DUPLA.has(passo.nome) && Boolean(responde);

  return (
    <div ref={raiz} id={id} className={`tdg${foco ? " tdg-foco" : ""}${guiado ? " tdg-guiado" : ""}`} onKeyDown={teclas}>
      {/* Barra de cima: qual terço, mistérios e modos */}
      <div className="tdg-topo">
        <div className="tdg-tipos" role="radiogroup" aria-label="Qual terço rezar">
          {(
            [
              ["mariano", "Santo Terço"],
              ["misericordia", "Terço da Misericórdia"],
            ] as const
          ).map(([t, nome]) => (
            <button key={t} type="button" role="radio" aria-checked={tipo === t} onClick={() => trocarTipo(t)}>
              {nome}
            </button>
          ))}
        </div>
        {tipo === "mariano" && (
          <div className="tdg-misterios" role="radiogroup" aria-label="Mistérios">
            {MISTERIOS.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={c.id === conjunto.id}
                onClick={() => {
                  pararVoz();
                  setGuiado(false);
                  setEscolhido(c.id);
                  setI(0);
                }}
              >
                <b>{c.nome}</b>
                <span>{dia !== null && c.diasDaSemana.includes(dia) ? "hoje" : c.dias}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="tdg-corpo">
        {/* O terço desenhado: as contas acendem; no meio, onde você está */}
        <div className="tdg-rosario-caixa">
          <Rosario passos={passos} atual={passo} rezadas={rezadas} aoEscolher={(n) => ir(n)} />
          <div className="tdg-centro" aria-hidden="true">
            {aveNaDezena ? (
              <>
                <b>{aveNaDezena}</b>
                <span>de 10</span>
              </>
            ) : (
              <>
                <b>{pct}%</b>
                <span>rezado</span>
              </>
            )}
            {passo.misterio !== undefined && <small>{passo.misterio + 1}ª dezena</small>}
          </div>
        </div>

        {/* A oração da vez */}
        <div className="tdg-lado">
          <div className="tdg-modos" role="radiogroup" aria-label="Como rezar">
            <button type="button" role="radio" aria-checked={modo === "guiado"} onClick={() => trocarModo("guiado")}>
              <b>Guiado</b>
              <small>A voz reza e avança sozinha</small>
            </button>
            <button type="button" role="radio" aria-checked={modo === "manual"} onClick={() => trocarModo("manual")}>
              <b>Manual</b>
              <small>Você reza no seu ritmo, conta por conta</small>
            </button>
          </div>
          {intencao && (
            <p className="tdg-intencao">
              <span>Rezo por</span> {intencao}
            </p>
          )}
          <div
            className={`tdg-cartao${suaVez ? " sua-vez" : ""}`}
            tabIndex={0}
            aria-label="Oração atual. Setas ou espaço avançam; deslize para os lados no celular."
            onPointerDown={(e) => (toque.current = e.clientX)}
            onPointerUp={(e) => aoSoltar(e.clientX)}
            onPointerCancel={() => (toque.current = null)}
          >
            <div className="tdg-barra" aria-hidden="true">
              <span style={{ width: `${pct}%` }} />
            </div>
            <p className="tdg-nota">
              {passo.nota}
              <span>
                {i + 1} de {passos.length}
              </span>
            </p>
            {concluido ? (
              <div className="tdg-fim" role="status">
                <h3>Terço rezado. Amém!</h3>
                <p>
                  Que Nossa Senhora acompanhe {intencao ? "a sua intenção" : "você"}. Você já rezou {stats.total} {stats.total === 1 ? "terço" : "terços"} aqui
                  {seguidos > 1 ? `, ${seguidos} dias seguidos` : ""}.
                </p>
                <button type="button" className="btn btn-gold" onClick={() => ir(0)}>
                  Rezar de novo
                </button>
              </div>
            ) : (
              <>
                <h3 aria-live="polite">{passo.nome}</h3>
                {misterioAtual && passo.nome.includes("mistério") && <p className="tdg-ref">{misterioAtual.ref}</p>}
                {doisCoros ? (
                  <div className="tdg-coros">
                    <p className="tdg-texto">{puxa}</p>
                    <p className={`tdg-texto tdg-resposta${suaVez ? " agora" : ""}`}>
                      <span className="tdg-sua">{suaVez ? "Sua vez:" : "Todos:"}</span> {responde}
                    </p>
                  </div>
                ) : (
                  <p className="tdg-texto">{passo.texto}</p>
                )}
              </>
            )}
            {restaurado !== null && !concluido && (
              <p className="tdg-volta">
                Você parou aqui hoje.{" "}
                <button type="button" onClick={() => ir(0)}>
                  Recomeçar
                </button>
              </p>
            )}
          </div>

          <div className="tdg-controles">
            <button type="button" className="btn btn-soft" onClick={() => ir(i - 1)} disabled={i === 0} aria-label="Oração anterior">
              ‹
            </button>
            {modo === "manual" ? (
              <button
                type="button"
                className={`btn btn-gold tdg-guiar${ouvindo ? " ativo" : ""}`}
                onClick={() => {
                  if (ouvindo) return pararVoz();
                  liberarVoz();
                  setOuvindo(true);
                }}
                aria-pressed={ouvindo}
              >
                {ouvindo ? "Parar" : "Ouvir esta oração"}
              </button>
            ) : (
            <button
              type="button"
              className={`btn btn-gold tdg-guiar${guiado ? " ativo" : ""}`}
              onClick={() => {
                if (guiado) {
                  setGuiado(false);
                  pararVoz();
                } else {
                  if (concluido) setI(0);
                  setConcluido(false);
                  liberarVoz();
                  setGuiado(true);
                }
              }}
              aria-pressed={guiado}
            >
              {guiado ? "Pausar" : "Rezar guiado"}
            </button>
            )}
            <button type="button" className="btn btn-soft" onClick={() => (i >= passos.length - 1 ? terminar() : ir(i + 1))} aria-label="Próxima oração">
              ›
            </button>
          </div>

          {modo === "manual" && (
            <ContasGrandes
              passos={passos}
              i={i}
              aoEscolher={(n) => {
                ir(n);
                // A oração da conta aparece no cartão: se ele saiu da tela, a tela sobe até ele
                requestAnimationFrame(() => {
                  const c = raiz.current?.querySelector<HTMLElement>(".tdg-cartao");
                  if (c && c.getBoundingClientRect().top < 0) c.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
                });
              }}
            />
          )}

          {/* Rezar em dupla: botão em destaque, com a explicação de como funciona */}
          {modo === "guiado" && (
          <button
            type="button"
            className={`tdg-dupla${dupla ? " ligado" : ""}`}
            aria-pressed={dupla}
            onClick={() => {
              setDupla((d) => !d);
              setSuaVez(false);
            }}
          >
            <span className="tdg-dupla-ic" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <circle cx="8" cy="7.5" r="3" />
                <circle cx="16.5" cy="8.5" r="2.6" />
                <path d="M2.5 19.5a5.5 5.5 0 0 1 11 0M12.5 15.2a4.8 4.8 0 0 1 9 2.8v1.5" />
              </svg>
            </span>
            <span className="tdg-dupla-txt">
              <b>{dupla ? "Rezando em dupla" : "Rezar em dupla"}</b>
              <small>
                {dupla
                  ? guiado
                    ? "A voz puxa a 1ª parte e faz silêncio. Responda em voz alta a parte marcada “Sua vez”."
                    : "Ligado. Agora aperte Rezar guiado: a voz puxa e você responde."
                  : "Como na igreja: a voz puxa a 1ª parte da Ave-Maria, do Pai-Nosso e do Glória, e você responde a 2ª em voz alta."}
              </small>
            </span>
            <span className="tdg-dupla-chave" aria-hidden="true">
              <i />
            </span>
          </button>
          )}

          <div className="tdg-opcoes">
            <label className="tdg-vel">
              <span>Ritmo</span>
              <input type="range" min={0.7} max={1.2} step={0.05} value={velocidade} onChange={(e) => setVelocidade(Number(e.target.value))} aria-label="Ritmo da voz" />
            </label>
            <button type="button" className="tdg-link" onClick={alternarFoco} aria-pressed={foco}>
              {foco ? "Sair do modo foco" : "Modo foco (tela cheia)"}
            </button>
          </div>

          <ol className="tdg-dezenas">
            {titulos.map((t, k) => {
              const inicio = passos.findIndex((x) => x.misterio === k);
              const feita = passos.findLastIndex((x) => x.misterio === k) < i;
              return (
                <li key={t}>
                  <button type="button" aria-current={passo.misterio === k ? "step" : undefined} className={feita ? "feita" : undefined} onClick={() => ir(inicio)}>
                    <span>{k + 1}</span>
                    {t}
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="tdg-rodape">
            <label className="tdg-intencao-campo">
              <span>Minha intenção</span>
              <input
                value={intencao}
                maxLength={120}
                placeholder="Por quem ou pelo que você reza hoje?"
                onChange={(e) => {
                  setIntencao(e.target.value);
                  gravar(CHAVE_INTENCAO, e.target.value);
                }}
              />
            </label>
            <p className="tdg-stats">
              <b>{stats.total}</b> {stats.total === 1 ? "terço rezado" : "terços rezados"}
              {seguidos > 0 && (
                <>
                  {" "}
                  · <b>{seguidos}</b> {seguidos === 1 ? "dia" : "dias seguidos"}
                </>
              )}
            </p>
            {radio && (
              <div className="tdg-radio">
                <p>
                  <span className={radio.aoVivo ? "tdg-ao-vivo" : undefined}>{radio.aoVivo ? "Ao vivo agora" : `Na rádio ${radio.quando}, ${radio.hora}`}</span>
                  <b>{radio.nome}</b>
                </p>
                <button
                  type="button"
                  className="btn btn-soft"
                  onClick={() => {
                    setGuiado(false);
                    pararVoz();
                    toggle(live);
                  }}
                >
                  {isPlaying(live) ? "Pausar a rádio" : "Rezar com a rádio"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- o terço desenhado ---------- */

const CX = 200;
const CY = 175;
const R = 150;
const VAGAS = 57;
type Conta = { id: string; x: number; y: number; r: number };
const CONTAS: Conta[] = (() => {
  const volta: string[] = ["medalha"];
  for (let k = 0; k < 5; k++) {
    for (let n = 0; n < 10; n++) volta.push(`d${k}-${n}`);
    if (k < 4) volta.push(`gl${k}`);
  }
  const contas = volta.map((cid, n) => {
    const ang = ((90 + (n === 0 ? 0 : n + 1) * (360 / VAGAS)) * Math.PI) / 180;
    return { id: cid, x: CX + R * Math.cos(ang), y: CY + R * Math.sin(ang), r: cid === "medalha" ? 12 : cid.startsWith("gl") ? 9 : 6.5 };
  });
  const base = CY + R;
  return [...contas, { id: "g2", x: CX, y: base + 32, r: 9 }, { id: "p3", x: CX, y: base + 56, r: 6.5 }, { id: "p2", x: CX, y: base + 76, r: 6.5 }, { id: "p1", x: CX, y: base + 96, r: 6.5 }, { id: "g1", x: CX, y: base + 122, r: 9 }];
})();
const CRUZ_Y = CY + R + 168;

function Rosario({ passos, atual, rezadas, aoEscolher }: { passos: Passo[]; atual: Passo; rezadas: Set<string | null>; aoEscolher: (n: number) => void }) {
  const classe = (cid: string) => (atual.conta === cid ? "tdg-conta atual" : rezadas.has(cid) ? "tdg-conta rezada" : "tdg-conta");
  const pular = (cid: string) => {
    const n = passos.findIndex((x) => x.conta === cid);
    if (n >= 0) aoEscolher(n);
  };
  return (
    <svg className="tdg-rosario" viewBox="0 0 400 560" role="img" aria-label={`Terço: conta atual, ${atual.nome}`}>
      <defs>
        <radialGradient id="tdg-perola" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#dfe7f5" />
          <stop offset="100%" stopColor="#9fb1d1" />
        </radialGradient>
        <radialGradient id="tdg-ouro" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fff6cf" />
          <stop offset="55%" stopColor="#ffc61a" />
          <stop offset="100%" stopColor="#c98a00" />
        </radialGradient>
      </defs>
      <circle cx={CX} cy={CY} r={R} className="tdg-fio" />
      <line x1={CX} y1={CY + R} x2={CX} y2={CRUZ_Y - 20} className="tdg-fio" />
      {CONTAS.map((c) => (
        <circle key={c.id} cx={c.x} cy={c.y} r={c.r} className={classe(c.id)} onClick={() => pular(c.id)} />
      ))}
      {atual.conta && atual.conta !== "cruz" && (() => {
        const c = CONTAS.find((x) => x.id === atual.conta);
        return c ? <circle cx={c.x} cy={c.y} r={c.r + 7} className="tdg-halo" /> : null;
      })()}
      <g className={classe("cruz")} onClick={() => pular("cruz")}>
        <rect x={CX - 5} y={CRUZ_Y - 22} width="10" height="52" rx="2.5" />
        <rect x={CX - 18} y={CRUZ_Y - 8} width="36" height="10" rx="2.5" />
      </g>
    </svg>
  );
}
