"use client";

import type { Passo } from "@/components/formacao/devocionario/oracoes";

/** Partes do terço: o início, cada dezena e o final. */
export function gruposDoTerco(passos: Passo[]) {
  const grupos: { id: string; nome: string; curto: string; inicio: number; fim: number }[] = [];
  let atual: (typeof grupos)[number] | null = null;
  passos.forEach((p, n) => {
    const dezenas = passos.some((x) => x.misterio !== undefined);
    const id = p.misterio !== undefined ? `d${p.misterio}` : dezenas && n > passos.findLastIndex((x) => x.misterio !== undefined) ? "final" : "inicio";
    if (!atual || atual.id !== id) {
      const k = p.misterio;
      atual = {
        id,
        nome: id === "inicio" ? "Início" : id === "final" ? "Final" : `${(k ?? 0) + 1}ª dezena`,
        curto: id === "inicio" ? "Início" : id === "final" ? "Final" : `${(k ?? 0) + 1}ª`,
        inicio: n,
        fim: n,
      };
      grupos.push(atual);
    } else atual.fim = n;
  });
  return grupos;
}

type Tipo = "cruz" | "grande" | "pequena" | "misterio" | "oracao";
const tipoDa = (p: Passo): Tipo => {
  if (/mistério/.test(p.nome)) return "misterio";
  if (/^(Ave-Maria|Pela sua dolorosa|Deus Santo)/.test(p.nome)) return "pequena";
  if (/^(Pai-Nosso|Eterno Pai)/.test(p.nome)) return "grande";
  if (/^(Sinal|Creio|Oferecimento)/.test(p.nome)) return "cruz";
  return "oracao";
};
const curto = (p: Passo) => {
  if (/mistério/.test(p.nome)) return "Mistério";
  if (/^Ó meu Jesus/.test(p.nome)) return "Ó meu Jesus";
  if (/^Sinal/.test(p.nome)) return "Sinal da Cruz";
  return p.nome.length > 16 ? `${p.nome.slice(0, 15)}…` : p.nome;
};

/**
 * Rezar no seu ritmo: as contas da parte atual, grandes, para tocar.
 * Cada toque mostra a oração daquela conta no cartão.
 */
export function ContasGrandes({ passos, i, aoEscolher }: { passos: Passo[]; i: number; aoEscolher: (n: number) => void }) {
  const grupos = gruposDoTerco(passos);
  const g = grupos.find((x) => i >= x.inicio && i <= x.fim) ?? grupos[0];
  const contagem: Record<string, number> = {};
  return (
    <section className="tdg-cg" aria-label="Contas do terço">
      <div className="tdg-cg-partes" role="tablist" aria-label="Partes do terço">
        {grupos.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={x.id === g.id} className={i > x.fim ? "feita" : undefined} onClick={() => aoEscolher(x.inicio)}>
            {x.curto}
          </button>
        ))}
      </div>
      <p className="tdg-cg-titulo">{g.nome}: toque em cada conta para ver a oração.</p>
      <ol className="tdg-cg-contas">
        {passos.slice(g.inicio, g.fim + 1).map((p, k) => {
          const n = g.inicio + k;
          const t = tipoDa(p);
          contagem[p.nome] = (contagem[p.nome] ?? 0) + 1;
          const numero = t === "pequena" ? contagem[p.nome] : null;
          const estado = n === i ? " atual" : n < i ? " rezada" : "";
          return (
            <li key={n} className={`tdg-cg-item ${t}`}>
              <button type="button" className={`tdg-cg-conta${estado}`} aria-current={n === i ? "step" : undefined} aria-label={`${p.nome}${numero ? ` ${numero}` : ""}`} onClick={() => aoEscolher(n)}>
                {t === "cruz" ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M10.5 3h3v5h5v3h-5v10h-3V11h-5V8h5z" />
                  </svg>
                ) : t === "misterio" ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 3l2.4 5.4 5.6.6-4.2 3.9 1.2 5.6L12 15.6 6.9 18.5l1.2-5.6L4 9l5.6-.6z" />
                  </svg>
                ) : (
                  <span>{numero ?? ""}</span>
                )}
              </button>
              {t !== "pequena" && <small>{curto(p)}</small>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
