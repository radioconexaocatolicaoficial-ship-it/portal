"use client";

import { type Forma, formaViolao, nomeDaNota, notasTeclado } from "./acordes";

/**
 * Desenhos dos acordes da música: braço do violão (onde pôr os dedos) ou teclado (quais teclas).
 * Cada desenho tem uma descrição em texto para leitores de tela.
 */
const CORDAS = ["Mi grave", "Lá", "Ré", "Sol", "Si", "Mi agudo"];

export function Diagramas({ acordes, instrumento, simples, bemol }: { acordes: string[]; instrumento: "violao" | "teclado"; simples: boolean; bemol: boolean }) {
  if (!acordes.length) return null;
  return (
    <section className="dg" aria-labelledby="dg-t">
      <h2 id="dg-t" className="dg-titulo">
        Acordes desta música {instrumento === "violao" ? "no violão" : "no teclado"}
      </h2>
      {/* A fileira rola para o lado: recebe foco para rolar com as setas do teclado */}
      <ul className="dg-lista" tabIndex={0} aria-label="Desenhos dos acordes (role para o lado)">
        {acordes.map((a) => (
          <li key={a} className="dg-item">
            {instrumento === "violao" ? <Violao nome={a} forma={formaViolao(a, simples)} /> : <Teclado nome={a} bemol={bemol} />}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Violao({ nome, forma }: { nome: string; forma: Forma | null }) {
  if (!forma) {
    return (
      <figure className="dg-fig">
        <figcaption className="dg-nome">{nome}</figcaption>
        <p className="dg-sem">Use a cifra simplificada para ver o desenho</p>
      </figure>
    );
  }
  const tocadas = forma.casas.filter((c) => c > 0);
  const maior = Math.max(0, ...tocadas);
  const menor = tocadas.length ? Math.min(...tocadas) : 1;
  const inicio = maior <= 4 ? 1 : menor; // casa mostrada no topo do desenho
  const L = 14; // espaço entre cordas
  const A = 18; // altura de cada casa
  const x0 = 14;
  const y0 = 18;
  const descricao = forma.casas
    .map((c, i) => `${CORDAS[i]}: ${c < 0 ? "não toca" : c === 0 ? "solta" : `casa ${c}`}`)
    .join("; ");
  return (
    <figure className="dg-fig">
      <figcaption className="dg-nome">{nome}</figcaption>
      <svg viewBox="0 0 100 112" className="dg-violao" role="img" aria-label={`${nome} no violão. ${forma.pestana ? `Pestana na casa ${forma.pestana}. ` : ""}${descricao}`}>
        {/* pestana do braço (traço grosso) quando começa na 1ª casa */}
        {inicio === 1 ? <rect x={x0} y={y0 - 3} width={L * 5} height={3} className="dg-traste-0" /> : (
          <text x={x0 + L * 5 + 4} y={y0 + A / 2 + 4} className="dg-casa">
            {inicio}ª
          </text>
        )}
        {Array.from({ length: 6 }, (_, k) => (
          <line key={`t${k}`} x1={x0} x2={x0 + L * 5} y1={y0 + k * A} y2={y0 + k * A} className="dg-linha" />
        ))}
        {Array.from({ length: 6 }, (_, k) => (
          <line key={`c${k}`} x1={x0 + k * L} x2={x0 + k * L} y1={y0} y2={y0 + 5 * A} className="dg-linha" />
        ))}
        {forma.pestana && forma.pestana >= inicio && (
          <rect
            x={x0 - 4}
            y={y0 + (forma.pestana - inicio) * A + A / 2 - 5}
            width={L * 5 + 8}
            height={10}
            rx={5}
            className="dg-dedo"
          />
        )}
        {forma.casas.map((c, i) => {
          const x = x0 + i * L;
          if (c < 0)
            return (
              <text key={i} x={x} y={y0 - 7} textAnchor="middle" className="dg-x">
                ×
              </text>
            );
          if (c === 0) return <circle key={i} cx={x} cy={y0 - 9} r={3.6} className="dg-solta" />;
          if (forma.pestana === c) return null;
          return <circle key={i} cx={x} cy={y0 + (c - inicio) * A + A / 2} r={5.4} className="dg-dedo" />;
        })}
      </svg>
    </figure>
  );
}

/** Duas oitavas de teclado, com as notas do acorde marcadas; o baixo (mão esquerda) aparece embaixo. */
const BRANCAS = [0, 2, 4, 5, 7, 9, 11];
const PRETAS: Record<number, number> = { 1: 0, 3: 1, 6: 3, 8: 4, 10: 5 }; // tecla preta -> branca à esquerda

function Teclado({ nome, bemol }: { nome: string; bemol: boolean }) {
  const n = notasTeclado(nome);
  if (!n) return null;
  // Posição das notas nas duas oitavas, a partir da raiz
  const raiz = ((n.notas[0] % 12) + 12) % 12;
  const marcadas = new Set(
    n.notas.map((x) => {
      let p = raiz + (x - n.notas[0]);
      while (p >= 24) p -= 12;
      return p;
    }),
  );
  const W = 9; // largura da tecla branca
  const H = 44;
  const brancas = Array.from({ length: 14 }, (_, k) => ({ k, nota: BRANCAS[k % 7] + 12 * Math.floor(k / 7) }));
  const pretas: { x: number; nota: number }[] = [];
  for (let o = 0; o < 2; o++) {
    for (const [p, b] of Object.entries(PRETAS)) pretas.push({ x: (b + o * 7 + 1) * W - 3, nota: Number(p) + o * 12 });
  }
  const nomes = n.notas.map((x) => nomeDaNota(x, bemol));
  return (
    <figure className="dg-fig">
      <figcaption className="dg-nome">{nome}</figcaption>
      <svg viewBox={`0 0 ${14 * W + 1} ${H + 1}`} className="dg-teclado" role="img" aria-label={`${nome} no teclado: ${nomes.join(", ")}${n.baixo !== null ? `; baixo ${nomeDaNota(n.baixo, bemol)}` : ""}`}>
        {brancas.map((b) => (
          <rect key={b.k} x={b.k * W + 0.5} y={0.5} width={W} height={H} className={marcadas.has(b.nota) ? "dg-branca dg-on" : "dg-branca"} />
        ))}
        {pretas.map((p) => (
          <rect key={p.nota} x={p.x} y={0.5} width={6} height={H * 0.6} className={marcadas.has(p.nota) ? "dg-preta dg-on" : "dg-preta"} />
        ))}
      </svg>
      <p className="dg-notas">
        {nomes.join(", ")}
        {n.baixo !== null && <span className="dg-baixo">Baixo: {nomeDaNota(n.baixo, bemol)}</span>}
      </p>
    </figure>
  );
}
