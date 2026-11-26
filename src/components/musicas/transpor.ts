/**
 * Transposição de cifras: muda o tom de cada acorde mantendo o alinhamento sobre a letra.
 */
const SUSTENIDOS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const BEMOIS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const INDICE: Record<string, number> = {
  C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, Fb: 4, "E#": 5, F: 5, "F#": 6, Gb: 6,
  G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11, Cb: 11, "B#": 0,
};
/** Tons que se escrevem com bemóis. */
const TONS_BEMOL = new Set(["F", "Bb", "Eb", "Ab", "Db", "Gb", "Dm", "Gm", "Cm", "Fm", "Bbm", "Ebm"]);

export const ACORDE = /^([A-G])([#b]?)([^/\s]*)(?:\/([A-G])([#b]?))?$/;

/** Uma "palavra" de linha de acordes é acorde? (aceita sufixos como m7, 7M, sus4, (9), º) */
export const ehAcorde = (tok: string) => ACORDE.test(tok.replace(/[()]/g, "").replace(/[,.]$/, "")) || /^\(?[A-G][#b]?[^\s]*\)?$/.test(tok);

/** Acorde de verdade (não aceita palavras da letra em maiúsculas como "ELE" ou "DE"). */
const ACORDE_ESTRITO = /^\(?[A-G][#b]?(?:maj|min|dim|aug|sus|add|m|M|º|°|\+|-|\d|\(|\)|\/[A-G][#b]?)*\)?[,.]?$/;
const ROTULO = /^(intro(?:du[cç][aã]o)?|final|solo|ponte|interl[uú]dio|riff|base)\s*[:.-]?\s*/i;

/** Linha guardada como letra que na verdade só tem acordes (INTRO, FINAL, solo...). */
export function ehLinhaDeAcordes(linha: string): boolean {
  const rotulo = ROTULO.test(linha.trim());
  const toks = linha.trim().replace(ROTULO, "").split(/\s+/).filter(Boolean);
  if (!toks.length || !toks.every((t) => ACORDE_ESTRITO.test(t))) return false;
  return rotulo || toks.some((t) => t.length > 1) || toks.length >= 3;
}

/** Marca como acordes (instrumentais: i = 1) as linhas de INTRO/FINAL que vieram como letra. */
export function normalizarLinhas<L extends { k: "a" | "l"; x: string }>(linhas: L[]): (L & { i?: 1 })[] {
  return linhas.map((l) => (l.k === "l" && l.x.trim() && ehLinhaDeAcordes(l.x) ? { ...l, k: "a" as const, i: 1 as const } : l));
}

function moverNota(nota: string, acid: string, passos: number, bemol: boolean) {
  const i = INDICE[nota + acid];
  if (i === undefined) return nota + acid;
  const j = (((i + passos) % 12) + 12) % 12;
  return (bemol ? BEMOIS : SUSTENIDOS)[j];
}

function transporAcorde(tok: string, passos: number, bemol: boolean): string {
  const prefixo = tok.match(/^\(*/)?.[0] ?? "";
  const sufixo = tok.match(/[),.]*$/)?.[0] ?? "";
  const nucleo = tok.slice(prefixo.length, tok.length - sufixo.length);
  const m = nucleo.match(ACORDE);
  if (!m) return tok;
  const [, n, a, resto, nb, ab] = m;
  let out = moverNota(n, a, passos, bemol) + resto;
  if (nb) out += "/" + moverNota(nb, ab ?? "", passos, bemol);
  return prefixo + out + sufixo;
}

/** Transpõe uma linha de acordes, preservando as posições (empurra só quando o acorde cresce). */
export function transporLinha(linha: string, passos: number, bemol: boolean): string {
  if (!passos) return linha;
  let out = "";
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(linha))) {
    const novo = ACORDE.test(m[0].replace(/^\(+|[),.]+$/g, "")) ? transporAcorde(m[0], passos, bemol) : m[0];
    const alvo = Math.max(m.index, out.length ? out.length + 1 : 0);
    out = out.padEnd(alvo, " ") + novo;
  }
  return out;
}

/** Tom da música: o primeiro acorde que aparece (raiz + "m" se for menor). */
export function tomDe(linhasDeAcorde: string[]): string | null {
  for (const l of linhasDeAcorde) {
    for (const tok of l.split(/\s+/)) {
      const m = tok.replace(/^\(+|[),.]+$/g, "").match(ACORDE);
      if (m) return m[1] + (m[2] ?? "") + (/^m(?!aj)/.test(m[3]) ? "m" : "");
    }
  }
  return null;
}

/** Tom depois de transpor (e se deve usar bemóis para escrever). */
export function tomTransposto(tom: string, passos: number): { tom: string; bemol: boolean } {
  const m = tom.match(/^([A-G])([#b]?)(m?)$/);
  if (!m) return { tom, bemol: false };
  const menor = m[3];
  const sust = moverNota(m[1], m[2], passos, false) + menor;
  const bem = moverNota(m[1], m[2], passos, true) + menor;
  const bemol = TONS_BEMOL.has(bem) && sust !== bem;
  return { tom: bemol ? bem : sust, bemol };
}

/** Os 12 tons possíveis a partir do original (para o seletor). */
export function tonsPossiveis(tom: string): { passos: number; tom: string }[] {
  return Array.from({ length: 12 }, (_, i) => {
    const passos = i <= 6 ? i : i - 12; // de -5 a +6
    return { passos, tom: tomTransposto(tom, passos).tom };
  }).sort((a, b) => a.passos - b.passos);
}
