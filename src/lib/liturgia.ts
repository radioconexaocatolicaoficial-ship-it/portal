import "server-only";
import { cacheLife, cacheTag } from "next/cache";

type Reading = { referencia: string; titulo?: string; texto: string; refrao?: string };

export type Liturgia = {
  data: string;
  liturgia: string;
  cor: string;
  leituras: {
    primeiraLeitura: Reading[];
    salmo: Reading[];
    segundaLeitura: Reading[];
    evangelho: Reading[];
  };
  oracoes?: { coleta?: string; oferendas?: string; comunhao?: string };
  antifonas?: { entrada?: string; comunhao?: string };
};

/** Cor de destaque usada no portal para cada cor litúrgica. O branco vira dourado para ter contraste. */
const COLORS: Record<string, { hex: string; ink: string; label: string }> = {
  verde: { hex: "#1f7a4d", ink: "#ffffff", label: "verde" },
  roxo: { hex: "#5a2d82", ink: "#ffffff", label: "roxa" },
  branco: { hex: "#8a6a14", ink: "#ffffff", label: "branca" },
  vermelho: { hex: "#b42318", ink: "#ffffff", label: "vermelha" },
  rosa: { hex: "#b0466f", ink: "#ffffff", label: "rosa" },
  preto: { hex: "#2a2a2a", ink: "#ffffff", label: "preta" },
};

export function liturgicalColor(cor: string | undefined) {
  const key = (cor ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  return COLORS[key] ?? COLORS.verde;
}

export async function getLiturgia(): Promise<Liturgia | null> {
  "use cache";
  cacheLife({ stale: 600, revalidate: 1800, expire: 86400 });
  cacheTag("liturgia");
  try {
    const res = await fetch("https://liturgia.up.railway.app/v2/", {
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Liturgia;
    return data?.liturgia ? data : null;
  } catch {
    return null;
  }
}

/** Liturgia de uma data qualquer ("aaaa-mm-dd"), para o Espaço Litúrgico e o Salmista. */
export async function getLiturgiaDoDia(iso: string): Promise<Liturgia | null> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 43200, expire: 86400 * 7 });
  cacheTag("liturgia");
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  try {
    const res = await fetch(`https://liturgia.up.railway.app/v2/?dia=${Number(m[3])}&mes=${Number(m[2])}&ano=${m[1]}`, {
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Liturgia;
    return data?.liturgia ? data : null;
  } catch {
    return null;
  }
}

/** Separa os números de versículo do texto: "12Meus queridos" → [{v:"12", t:"Meus queridos"}]. */
export function verses(texto: string) {
  return texto
    .split(/(?=\b\d{1,3}(?=[A-Za-zÀ-ÿ“"«(]))/)
    .map((chunk) => {
      const m = chunk.match(/^(\d{1,3})([\s\S]*)$/);
      return m ? { v: m[1], t: m[2] } : { v: "", t: chunk };
    })
    .filter((x) => x.t.trim());
}
