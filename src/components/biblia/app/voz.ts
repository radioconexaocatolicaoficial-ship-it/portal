/**
 * Leitura da Bíblia em voz alta.
 * 1. Gravações (vozes da pasta "Vozes da biblia", em public/biblia/voz): tocam com o versículo destacado.
 * 2. O que ainda não foi gravado é lido pela voz do aparelho, masculina ou feminina, versículo por versículo.
 */

export type Genero = "feminina" | "masculina";
export type Verso = [number, string];

type Gravacao = { url: string; versos: [number, number][]; ate: number };
type Indice = { capitulos: Record<string, Partial<Record<Genero, Gravacao>>> };

let indice: Promise<Indice | null> | null = null;
export const carregarIndiceVoz = () =>
  (indice ??= fetch("/biblia/voz/indice.json")
    .then((r) => (r.ok ? (r.json() as Promise<Indice>) : null))
    .catch(() => null));

/** Há leitura gravada deste capítulo (em qualquer das vozes)? */
export async function temGravacao(livro: string, cap: number) {
  const i = await carregarIndiceVoz();
  return !!i?.capitulos[`${livro}-${cap}`];
}

/* ---------- vozes do aparelho ---------- */

const FEMININAS = /female|feminin|mulher|maria|francisca|thalita|luciana|fernanda|joana|catarina|helena|vit[oó]ria|leila|raquel|let[ií]cia|brenda|elza|yara|manuela|giovanna|camila|ana\b|afs|pte/i;
const MASCULINAS = /\bmale|masculin|homem|daniel|ant[oô]nio|felipe|duarte|cristiano|ricardo|val[eé]rio|humberto|j[uú]lio|donato|f[aá]bio|nicolau|thiago|heitor|macerio|ptd/i;

const generoDaVoz = (v: SpeechSynthesisVoice): Genero | null => (FEMININAS.test(v.name) ? "feminina" : MASCULINAS.test(v.name) ? "masculina" : null);
const nota = (v: SpeechSynthesisVoice) =>
  (/pt[-_]br/i.test(v.lang) ? 4 : 0) + (/natural|neural|online|premium|enhanced|aprimorad/i.test(v.name) ? 3 : 0) + (/google|microsoft/i.test(v.name) ? 1 : 0);

/**
 * A voz do aparelho para o gênero pedido. A escolha fica guardada: a mesma voz, no mesmo tom,
 * do começo ao fim (nunca troca de voz no meio do terço ou do capítulo).
 */
const escolhidas: Partial<Record<Genero, { voz: SpeechSynthesisVoice | null; tom: number }>> = {};
export function vozDoAparelho(genero: Genero): { voz: SpeechSynthesisVoice | null; tom: number } {
  const ja = escolhidas[genero];
  if (ja) return ja;
  const todas = (window.speechSynthesis?.getVoices() ?? []).filter((v) => /^pt/i.test(v.lang));
  if (!todas.length) return { voz: null, tom: 1 }; // as vozes ainda não carregaram: não guarda nada
  const certas = todas.filter((v) => generoDaVoz(v) === genero).sort((a, b) => nota(b) - nota(a));
  // Sem voz do gênero pedido no aparelho: uma voz que não seja do outro gênero, com o tom ajustado
  const neutra = todas.filter((v) => generoDaVoz(v) === null).sort((a, b) => nota(b) - nota(a))[0];
  const outra = [...todas].sort((a, b) => nota(b) - nota(a))[0];
  const r = certas[0] ? { voz: certas[0], tom: 1 } : { voz: neutra ?? outra ?? null, tom: genero === "masculina" ? 0.8 : neutra ? 1 : 1.25 };
  escolhidas[genero] = r;
  return r;
}

/** Espera as vozes do aparelho carregarem (no Chrome elas chegam depois), até 1,5 s. */
export function esperarVozes(): Promise<void> {
  const s = window.speechSynthesis;
  if (!s || s.getVoices().length) return Promise.resolve();
  return new Promise((ok) => {
    const fim = () => {
      s.removeEventListener("voiceschanged", fim);
      ok();
    };
    s.addEventListener("voiceschanged", fim);
    window.setTimeout(fim, 1500);
  });
}

const marcar = (on: boolean) => {
  // A música de fundo abaixa enquanto a voz lê
  if (on) document.documentElement.dataset.bibliaVoz = "1";
  else delete document.documentElement.dataset.bibliaVoz;
};

/* ---------- elemento de áudio único (o iPhone só toca depois de um toque) ---------- */

let el: HTMLAudioElement | null = null;
const audio = () => (el ??= new Audio());
const SILENCIO = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
/** Chamar dentro do toque em "Ouvir". */
export function liberarAudio() {
  const a = audio();
  if (a.src) return;
  a.src = SILENCIO;
  a.play().catch(() => {});
}

export type Leitura = {
  livro: string;
  nomeLivro: string;
  cap: number;
  versos: Verso[];
  genero: Genero;
  velocidade: number;
  /** Começar neste versículo (padrão: 1). */
  desde?: number;
  aoVerso: (n: number) => void;
  aoTerminar: () => void;
  /** Avisa de onde vem a voz, para a tela mostrar. */
  aoFonte?: (f: "gravada" | "aparelho") => void;
};

/** Lê o capítulo. Devolve a função que para a leitura. */
export function lerCapitulo(o: Leitura): () => void {
  let parado = false;
  let pararAtual = () => {};
  const desde = o.desde ?? 1;

  const pelaVozDoAparelho = (inicio: number, anunciar: boolean) => {
    void esperarVozes().then(() => !parado && vozDoAparelhoLer(inicio, anunciar));
  };
  const vozDoAparelhoLer = (inicio: number, anunciar: boolean) => {
    const sintese = window.speechSynthesis;
    const lista = o.versos.filter(([n]) => n >= inicio);
    if (!sintese || !lista.length) {
      marcar(false);
      if (!parado) o.aoTerminar();
      return;
    }
    o.aoFonte?.("aparelho");
    const { voz, tom } = vozDoAparelho(o.genero);
    let k = 0;
    const falar = () => {
      if (parado) return;
      if (k >= lista.length) {
        marcar(false);
        o.aoTerminar();
        return;
      }
      const [n, t] = lista[k];
      const fala = new SpeechSynthesisUtterance(k === 0 && anunciar ? `${o.nomeLivro}, capítulo ${o.cap}. ${t}` : t);
      fala.lang = voz?.lang ?? "pt-BR";
      if (voz) fala.voice = voz;
      fala.pitch = tom;
      fala.rate = o.velocidade;
      fala.onstart = () => {
        marcar(true);
        o.aoVerso(n);
      };
      fala.onend = () => {
        k++;
        // pausa de respiro entre os versículos
        window.setTimeout(falar, 260);
      };
      fala.onerror = fala.onend;
      sintese.speak(fala);
    };
    sintese.cancel();
    falar();
    pararAtual = () => {
      sintese.cancel();
      marcar(false);
    };
  };

  void carregarIndiceVoz().then((i) => {
    if (parado) return;
    const g = i?.capitulos[`${o.livro}-${o.cap}`]?.[o.genero];
    if (!g || desde > g.ate) return pelaVozDoAparelho(desde, desde === 1);
    const a = audio();
    o.aoFonte?.("gravada");
    const inicioDoVerso = g.versos.find(([n]) => n === desde)?.[1] ?? 0;
    let atual = 0;
    const acompanhar = () => {
      const t = a.currentTime;
      let n = g.versos[0][0];
      for (const [v, s] of g.versos) if (t >= s - 0.15) n = v;
      if (n !== atual) {
        atual = n;
        o.aoVerso(n);
      }
    };
    const fim = () => {
      limpar();
      // a gravação vai até o versículo g.ate: o resto do capítulo segue na voz do aparelho
      if (!parado) pelaVozDoAparelho(g.ate + 1, false);
    };
    const limpar = () => {
      a.removeEventListener("timeupdate", acompanhar);
      a.removeEventListener("ended", fim);
      a.removeEventListener("error", fim);
    };
    a.addEventListener("timeupdate", acompanhar);
    a.addEventListener("ended", fim);
    a.addEventListener("error", fim);
    a.src = g.url;
    // 0,95 é a velocidade normal da leitura (a gravação toca no ritmo original)
    a.playbackRate = Math.min(1.4, Math.max(0.7, o.velocidade / 0.95));
    const tocar = () => {
      a.currentTime = inicioDoVerso;
      marcar(true);
      a.play().catch(() => {
        limpar();
        pelaVozDoAparelho(desde, desde === 1);
      });
    };
    if (a.readyState >= 1) tocar();
    else a.addEventListener("loadedmetadata", tocar, { once: true });
    pararAtual = () => {
      limpar();
      a.pause();
      marcar(false);
    };
  });

  return () => {
    parado = true;
    pararAtual();
    window.speechSynthesis?.cancel();
    marcar(false);
  };
}
