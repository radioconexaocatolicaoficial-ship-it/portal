"use client";

import { createPortal } from "react-dom";

export type LinhaImpressa = { k: "a" | "l"; x: string; r?: 1 };
export type MusicaImpressa = { t: string; tom?: string | null; linhas: LinhaImpressa[] };

/** Sem os acordes: só a letra, sem os espaços de alinhamento e sem linhas em branco repetidas. */
function soLetra(linhas: LinhaImpressa[]): LinhaImpressa[] {
  const out: LinhaImpressa[] = [];
  for (const l of linhas) {
    if (l.k === "a") continue;
    const x = l.x.trim();
    if (!x && (!out.length || !out[out.length - 1].x)) continue;
    out.push({ ...l, x });
  }
  return out;
}

/** Estrofes (blocos separados por linha em branco): nunca se partem entre colunas. */
function estrofes(linhas: LinhaImpressa[]): LinhaImpressa[][] {
  const blocos: LinhaImpressa[][] = [[]];
  for (const l of linhas) {
    if (!l.x.trim()) {
      if (blocos[blocos.length - 1].length) blocos.push([]);
      continue;
    }
    blocos[blocos.length - 1].push(l);
  }
  return blocos.filter((b) => b.length);
}

/* Folha A4 com 14 x 16 mm de margem: área da música (abaixo do título) em pontos tipográficos. */
const PT_POR_MM = 72 / 25.4;
const LARGURA = (210 - 32) * PT_POR_MM;
const ALTURA = (297 - 28 - 14) * PT_POR_MM; // menos o título
const VAO = 7 * PT_POR_MM; // espaço entre colunas
const FONTE_MAXIMA = [12, 10.5, 9.5, 9];
const FONTE_MINIMA = 6;

let canvas: HTMLCanvasElement | null = null;
/** Largura de um texto em "em" (múltiplos do tamanho da letra), medida na fonte da impressão. */
function larguraEm(texto: string, familia: string, negrito: boolean) {
  canvas ??= document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return texto.length * 0.62;
  ctx.font = `${negrito ? "700 " : ""}100px ${familia}`;
  return ctx.measureText(texto).width / 100;
}

/**
 * Colunas e tamanho de letra para a música caber inteira numa folha, sem quebrar linha
 * (linha quebrada desalinha o acorde da sílaba). Escolhe o que deixar a letra maior.
 */
function layoutDe(blocos: LinhaImpressa[][], acordes: boolean) {
  const familia = acordes ? '"Courier New", Courier, monospace' : "Georgia, serif";
  const entrelinha = acordes ? 1.3 : 1.45;
  const maisLarga = Math.max(0.1, ...blocos.flat().map((l) => larguraEm(acordes ? l.x.trimEnd() : l.x, familia, l.k === "a" || Boolean(l.r))));
  // altura total em "em": as linhas + o espaço de 1,1 em depois de cada estrofe
  const alturaEm = blocos.reduce((s, b) => s + b.length * entrelinha + 1.1, 0);
  const maiorBlocoEm = Math.max(0, ...blocos.map((b) => b.length * entrelinha));
  let melhor = { cols: 4, fonte: FONTE_MINIMA };
  for (let cols = 1; cols <= 4; cols++) {
    // folga de 6% + 8 pt: a medida do navegador e a impressão podem diferir um pouco
    const coluna = ((LARGURA - (cols - 1) * VAO) / cols - 8) / 1.06;
    const fonte = Math.min(
      FONTE_MAXIMA[cols - 1],
      coluna / maisLarga, // a linha mais larga cabe na coluna
      (ALTURA * cols * 0.9) / alturaEm, // tudo cabe nas colunas (com folga para o balanceamento)
      ALTURA / Math.max(1, maiorBlocoEm), // a maior estrofe cabe numa coluna
    );
    if (fonte > melhor.fonte + 0.3) melhor = { cols, fonte };
  }
  return { cols: melhor.cols, fonte: Math.max(FONTE_MINIMA, melhor.fonte) };
}

/**
 * Folha que sai na impressão: uma música por folha (título, tom, letra e, se escolhido, os acordes),
 * em 1, 2, 3 ou 4 colunas para caber inteira. Fica direto no <body>; ao imprimir, todo o resto do site some
 * e as margens do navegador (endereço, data, título da página) não aparecem.
 */
export function FolhaImpressao({ musicas, acordes }: { musicas: MusicaImpressa[]; acordes: boolean }) {
  if (typeof document === "undefined" || !musicas.length) return null;
  return createPortal(
    <div className="folha-impressao" aria-hidden="true">
      <style>{"@media print{@page{size:A4;margin:0}}"}</style>
      {musicas.map((m, i) => {
        const blocos = estrofes(acordes ? m.linhas : soLetra(m.linhas));
        const L = layoutDe(blocos, acordes);
        return (
          <article key={`${m.t}-${i}`} className="fi-musica">
            <h2>
              {m.t}
              {acordes && m.tom ? <span> · Tom {m.tom}</span> : null}
            </h2>
            <div
              className={`fi-colunas${acordes ? "" : " fi-letra"}`}
              style={{ columnCount: L.cols, fontSize: `${L.fonte.toFixed(2)}pt` } as React.CSSProperties}
            >
              {blocos.map((b, k) => (
                <pre key={k} className="fi-estrofe">
                  {b.map((l, j) => (
                    <span key={j} className={l.k === "a" ? "fi-ac" : l.r ? "fi-rf" : undefined}>
                      {acordes ? l.x.trimEnd() : l.x}
                      {"\n"}
                    </span>
                  ))}
                </pre>
              ))}
            </div>
          </article>
        );
      })}
    </div>,
    document.body,
  );
}
