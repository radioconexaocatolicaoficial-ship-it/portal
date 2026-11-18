import type { DiaCalendario } from "@/lib/musicas";
import type { Dia } from "./calendario-comum";
import { grauDe } from "./festas";
import { candidatosDoDia } from "./liturgia-calc";

/** Celebração (com cantos) de uma data qualquer, ou null quando o repertório não tem aquele dia. */
export type Resolvedor = (iso: string) => Dia | null;

let titulos: Promise<Record<string, string> | null> | undefined;
export function buscarCelebracoes() {
  titulos ??= fetch("/musicas/celebracoes.json")
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
  return titulos;
}

export function criarResolvedor(conhecidos: DiaCalendario[], nomes: Record<string, string> | null): Resolvedor {
  const porIso = new Map(conhecidos.map((d) => [d.iso, d]));
  const cache = new Map<string, Dia | null>();
  return (iso) => {
    if (cache.has(iso)) return cache.get(iso)!;
    const k = porIso.get(iso);
    let dia: Dia | null = k ? { ...k, grau: grauDe(k.t, iso) } : null;
    if (!dia && nomes) {
      const s = candidatosDoDia(iso).find((c) => nomes[c]);
      if (s)
        dia = {
          data: iso.split("-").reverse().join("/"),
          iso,
          t: nomes[s],
          s,
          d: false,
          grau: grauDe(nomes[s], iso),
        };
    }
    cache.set(iso, dia);
    return dia;
  };
}

export function somarDias(iso: string, n: number) {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d + n)).toISOString().slice(0, 10);
}

export function somarMeses(mes: string, n: number) {
  const [a, m] = mes.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1 + n, 1)).toISOString().slice(0, 7);
}

/** Próximo dia (para frente ou para trás) que tem celebração, procurando até duas semanas. */
export function vizinho(resolver: Resolvedor, iso: string, passo: 1 | -1) {
  for (let i = 1; i <= 14; i++) {
    const outro = somarDias(iso, passo * i);
    if (resolver(outro)) return outro;
  }
  return null;
}
