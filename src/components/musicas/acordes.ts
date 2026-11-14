/**
 * Acordes para quem está começando: cifra simplificada, capotraste sugerido e desenhos
 * de violão e de teclado.
 */
import { ACORDE } from "./transpor";

const INDICE: Record<string, number> = {
  C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, Fb: 4, "E#": 5, F: 5, "F#": 6, Gb: 6,
  G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11, Cb: 11, "B#": 0,
};
const SUSTENIDOS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const BEMOIS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
export const nomeDaNota = (pc: number, bemol = false) => (bemol ? BEMOIS : SUSTENIDOS)[((pc % 12) + 12) % 12];

/** Separa parênteses e pontuação em volta do acorde: "(G7)" -> ["(", "G7", ")"] */
function partes(tok: string) {
  const prefixo = tok.match(/^\(*/)?.[0] ?? "";
  const pontuacao = tok.match(/[,.]*$/)?.[0] ?? "";
  let corpo = tok.slice(prefixo.length, tok.length - pontuacao.length);
  // Fecha só os parênteses abertos antes do acorde: "(E7)" -> "E7", mas "C(9)" continua "C(9)"
  let fecha = "";
  for (let i = 0; i < prefixo.length && corpo.endsWith(")") && !/\([^)]*\)$/.test(corpo); i++) {
    fecha += ")";
    corpo = corpo.slice(0, -1);
  }
  return [prefixo, corpo, fecha + pontuacao] as const;
}

/** O acorde sem os parênteses e a pontuação em volta. */
export const nucleoDe = (tok: string) => partes(tok)[1];

export type Acorde = { raiz: number; resto: string; baixo: number | null; nome: string };

export function lerAcorde(tok: string): Acorde | null {
  const [, nucleo] = partes(tok);
  const m = nucleo.match(ACORDE);
  if (!m) return null;
  const raiz = INDICE[m[1] + (m[2] ?? "")];
  if (raiz === undefined) return null;
  const baixo = m[4] ? (INDICE[m[4] + (m[5] ?? "")] ?? null) : null;
  return { raiz, resto: m[3] ?? "", baixo, nome: nucleo };
}

/**
 * Tríade simples que substitui o acorde, como os músicos fazem:
 * - maior com extensões (7, 7M, 9, sus, baixo trocado) vira maior; menor com extensões vira menor;
 * - diminuto (G#º) vira o maior dois tons abaixo (E), que tem quase as mesmas notas e a mesma função;
 * - meio-diminuto (F#m7(b5)) vira o menor um tom e meio acima (Am), que tem as mesmas notas de cima.
 */
function triade(raiz: number, resto: string): { raiz: number; menor: boolean } {
  if (/ø|m7\(?b5/i.test(resto)) return { raiz: raiz + 3, menor: true };
  if (/[°º]|dim/i.test(resto)) return { raiz: raiz - 4, menor: false };
  return { raiz, menor: /^m(?!aj)/.test(resto) };
}

/** "C7M(9)/E" -> "C";  "F#m7(b5)" -> "Am";  "G#º" -> "E";  "Bsus4" -> "B" */
export function simplificarAcorde(tok: string): string {
  const [prefixo, nucleo, sufixo] = partes(tok);
  const a = lerAcorde(nucleo);
  if (!a) return tok;
  const t = triade(a.raiz, a.resto);
  const nome = t.raiz === a.raiz ? nucleo.match(ACORDE)![1] + (nucleo.match(ACORDE)![2] ?? "") : nomeDaNota(t.raiz, /b/.test(nucleo.slice(1, 2)));
  return prefixo + nome + (t.menor ? "m" : "") + sufixo;
}

/** Aplica uma troca a cada acorde da linha mantendo as posições sobre a letra. */
function mapearLinha(linha: string, f: (tok: string) => string) {
  let out = "";
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(linha))) {
    const novo = ACORDE.test(nucleoDe(m[0])) ? f(m[0]) : m[0];
    out = out.padEnd(Math.max(m.index, out.length ? out.length + 1 : 0), " ") + novo;
  }
  return out;
}
export const simplificarLinha = (linha: string) => mapearLinha(linha, simplificarAcorde);

/** Todos os acordes de uma lista de linhas, na ordem em que aparecem (sem repetir) e quantas vezes cada um aparece. */
export function acordesDe(linhas: string[]) {
  const vezes = new Map<string, number>();
  for (const l of linhas) {
    for (const tok of l.split(/\s+/)) {
      const nucleo = nucleoDe(tok);
      if (nucleo && ACORDE.test(nucleo)) vezes.set(nucleo, (vezes.get(nucleo) ?? 0) + 1);
    }
  }
  return vezes;
}

/* ---------------------------------------------------------------- Violão */

/** Formas (da 6ª para a 1ª corda): número da casa, 0 solta, -1 não toca. */
export type Forma = { casas: number[]; pestana?: number; facil?: boolean };

const X = -1;
/** Formas abertas, as primeiras que se aprendem. Chave: raiz (0 = C) + qualidade. */
const ABERTAS: Record<string, Forma> = {
  "0:": { casas: [X, 3, 2, 0, 1, 0], facil: true },
  "2:": { casas: [X, X, 0, 2, 3, 2], facil: true },
  "4:": { casas: [0, 2, 2, 1, 0, 0], facil: true },
  "7:": { casas: [3, 2, 0, 0, 0, 3], facil: true },
  "9:": { casas: [X, 0, 2, 2, 2, 0], facil: true },
  "2:m": { casas: [X, X, 0, 2, 3, 1], facil: true },
  "4:m": { casas: [0, 2, 2, 0, 0, 0], facil: true },
  "9:m": { casas: [X, 0, 2, 2, 1, 0], facil: true },
  "0:7": { casas: [X, 3, 2, 3, 1, 0], facil: true },
  "2:7": { casas: [X, X, 0, 2, 1, 2], facil: true },
  "4:7": { casas: [0, 2, 0, 1, 0, 0], facil: true },
  "7:7": { casas: [3, 2, 0, 0, 0, 1], facil: true },
  "9:7": { casas: [X, 0, 2, 0, 2, 0], facil: true },
  "11:7": { casas: [X, 2, 1, 2, 0, 2], facil: true },
  "2:m7": { casas: [X, X, 0, 2, 1, 1], facil: true },
  "4:m7": { casas: [0, 2, 0, 0, 3, 0], facil: true },
  "9:m7": { casas: [X, 0, 2, 0, 1, 0], facil: true },
  "0:7M": { casas: [X, 3, 2, 0, 0, 0], facil: true },
  "2:7M": { casas: [X, X, 0, 2, 2, 2], facil: true },
  "5:7M": { casas: [X, X, 3, 2, 1, 0], facil: true },
  "7:7M": { casas: [3, 2, 0, 0, 0, 2], facil: true },
  "9:7M": { casas: [X, 0, 2, 1, 2, 0], facil: true },
};
/** Formas fáceis sem pestana inteira, para a cifra simplificada (F e Bm). */
const SIMPLES: Record<string, Forma> = {
  "5:": { casas: [X, X, 3, 2, 1, 1], facil: true },
  "11:m": { casas: [X, X, 4, 4, 3, 2], facil: true },
};
/** Formas com pestana, montadas a partir de E (raiz na 6ª corda) ou de A (raiz na 5ª corda). */
const MOLDE_E: Record<string, number[]> = { "": [0, 2, 2, 1, 0, 0], m: [0, 2, 2, 0, 0, 0], "7": [0, 2, 0, 1, 0, 0], m7: [0, 2, 0, 0, 0, 0] };
const MOLDE_A: Record<string, number[]> = { "": [X, 0, 2, 2, 2, 0], m: [X, 0, 2, 2, 1, 0], "7": [X, 0, 2, 0, 2, 0], m7: [X, 0, 2, 0, 1, 0], "7M": [X, 0, 2, 1, 2, 0] };

/** Qualidade que sabemos desenhar no violão: maior, menor, 7, m7 e 7M. */
function qualidadeViolao(resto: string): string | null {
  const r = resto.replace(/[()]/g, "");
  if (r === "") return "";
  if (r === "m") return "m";
  if (r === "7") return "7";
  if (r === "m7") return "m7";
  if (/^(7M|maj7|M7|7\+)$/.test(r)) return "7M";
  return null;
}

export function formaViolao(tok: string, simples: boolean): Forma | null {
  const a = lerAcorde(tok);
  if (!a || (a.baixo !== null && a.baixo !== a.raiz)) return null;
  const q = qualidadeViolao(a.resto);
  if (q === null) return null;
  const chave = `${a.raiz}:${q}`;
  if (simples && SIMPLES[chave]) return SIMPLES[chave];
  if (ABERTAS[chave]) return ABERTAS[chave];
  const casaE = (a.raiz - 4 + 12) % 12;
  const casaA = (a.raiz - 9 + 12) % 12;
  const usarE = MOLDE_E[q] && (!MOLDE_A[q] || casaE <= casaA);
  const casa = usarE ? casaE : casaA;
  const molde = usarE ? MOLDE_E[q] : MOLDE_A[q];
  if (!molde) return null;
  return { casas: molde.map((c) => (c === X ? X : c + casa)), pestana: casa || undefined };
}

/** Dificuldade de um acorde já simplificado no violão (0 = forma aberta). */
function dificuldade(tok: string) {
  const f = formaViolao(tok, true);
  if (!f) return 4;
  // F e Bm nas formas fáceis (sem pestana inteira) ainda pedem um pouco mais de prática
  if (f.facil) return /^(F|Bm)$/.test(tok) ? 1 : 0;
  return 4;
}

/**
 * Capotraste sugerido: a casa (0 a 7) em que os acordes da música, já simplificados, viram as formas mais fáceis.
 * Devolve quantos semitons descer na escrita (= casa do capotraste).
 */
export function melhorCapotraste(acordes: Map<string, number>, passos: number) {
  const total = [...acordes.values()].reduce((s, n) => s + n, 0) || 1;
  let melhor = { casa: 0, custo: Infinity };
  for (let casa = 0; casa <= 7; casa++) {
    // Dificuldade média por acorde; o capotraste só compensa se deixar a música bem mais fácil
    let custo = casa ? 0.25 + casa * 0.05 : 0;
    for (const [tok, n] of acordes) {
      const a = lerAcorde(tok);
      if (!a) continue;
      const t = triade(a.raiz, a.resto);
      custo += (dificuldade(nomeDaNota(t.raiz + passos - casa) + (t.menor ? "m" : "")) * n) / total;
    }
    if (custo < melhor.custo - 1e-9) melhor = { casa, custo };
  }
  return melhor.casa;
}

/* ---------------------------------------------------------------- Teclado */

/** Notas do acorde (intervalos a partir da raiz) para o desenho do teclado. */
export function notasTeclado(tok: string): { notas: number[]; baixo: number | null } | null {
  const a = lerAcorde(tok);
  if (!a) return null;
  const r = a.resto.replace(/[()]/g, "").toLowerCase();
  let base: number[];
  if (/ø|m7b5|m7\(?b5/.test(r)) base = [0, 3, 6, 10];
  else if (/°7|º7|dim7/.test(r)) base = [0, 3, 6, 9];
  else if (/[°º]|dim/.test(r)) base = [0, 3, 6];
  else if (/^m(?!aj)/.test(r)) base = [0, 3, 7];
  else if (/aug|#5|(^|[^7])\+/.test(r)) base = [0, 4, 8]; // "7+" é sétima maior, não aumentado
  else base = [0, 4, 7];
  // Na cifra brasileira, "A4" e "D7(4)" são suspensos com a quarta
  if (/sus4|sus(?!2)|(^|[^0-9b#]|7)4/.test(r)) base = base.map((n) => (n === 3 || n === 4 ? 5 : n));
  else if (/sus2/.test(r)) base = base.map((n) => (n === 3 || n === 4 ? 2 : n));
  const extra = new Set<number>();
  // Na cifra brasileira, "D9" e "C(9)" são a nona adicionada (sem sétima); "C11" e "C13" já trazem a sétima
  const comParenteses = a.resto.toLowerCase();
  const temSetima = /7m|maj7|7\+/.test(r) ? 11 : /7/.test(r) || /^m?(11|13)/.test(comParenteses) ? 10 : null;
  if (/(^|[^(])6/.test(r) && !/13/.test(r)) extra.add(9);
  if (temSetima !== null && !base.includes(10)) extra.add(temSetima);
  if (/b9/.test(r)) extra.add(13);
  else if (/#9/.test(r)) extra.add(15);
  else if (/9/.test(r)) extra.add(14);
  if (/#11/.test(r)) extra.add(18);
  else if (/11/.test(r)) extra.add(17);
  if (/b13/.test(r)) extra.add(20);
  else if (/13/.test(r)) extra.add(21);
  if (/b5/.test(r) && !/m7b5/.test(r)) base = base.map((n) => (n === 7 ? 6 : n));
  const notas = [...new Set([...base, ...extra])].sort((x, y) => x - y).map((n) => a.raiz + n);
  return { notas, baixo: a.baixo };
}
