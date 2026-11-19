import "server-only";
import { cacheLife } from "next/cache";
import { VIDEOS_CURADOS, type VideoCard } from "@/lib/pregadores-curados";

/**
 * "Igreja na Mídia": o vídeo mais recente de cada série dos padres, lido do feed público de cada canal no YouTube.
 * Cada vaga tem uma regra de título; sem vídeo novo que bata, fica o vídeo escolhido à mão (VIDEOS_CURADOS).
 */
type Vaga = { canal: string; pregador: string; titulo: RegExp; rotulo: string; reserva: string };

const VAGAS: Vaga[] = [
  { canal: "UCLOqStDCKZNvN_8Oqu2emGA", pregador: "Padre Manzotti", titulo: /ora[cç][aã]o da manh[ãa]/i, rotulo: "Oração da Manhã", reserva: "e3UXTDW705Y" },
  { canal: "UCLOqStDCKZNvN_8Oqu2emGA", pregador: "Padre Manzotti", titulo: /evangelho do dia/i, rotulo: "Evangelho do Dia", reserva: "-gNYUeuku-0" },
  { canal: "UCHHcsOETdqCtYk2eAtWUHKQ", pregador: "Padre Diogo Albuquerque", titulo: /evangelho do dia|palavra de esperan|deus fala hoje/i, rotulo: "Palavra de Esperança — Evangelho do Dia", reserva: "aeX3YjjbXBU" },
  { canal: "", pregador: "Padre Diogo Albuquerque", titulo: /$^/, rotulo: "Brisa Leve (Ao Vivo)", reserva: "4GBrOYPiN2Y" },
  { canal: "UC1F-NuywrrTYVUq370yR9WQ", pregador: "Padre PH", titulo: /ph ?cast/i, rotulo: "PH Cast", reserva: "xtBNX_KJ-0c" },
  { canal: "UC1F-NuywrrTYVUq370yR9WQ", pregador: "Padre PH", titulo: /evangelizar transforma/i, rotulo: "Evangelizar Transforma", reserva: "wBe5rz5p6lQ" },
  { canal: "UCbh6_TmFnAJLI56aAQeD3qw", pregador: "Frei Gilson", titulo: /santo ros[aá]rio|ter[cç]o/i, rotulo: "Santo Rosário", reserva: "hejpu5j2uVQ" },
  { canal: "", pregador: "Frei Gilson", titulo: /$^/, rotulo: "Acalma Minha Tempestade (Clipe Oficial)", reserva: "2Zh5APb9w5M" },
];

type Entrada = { id: string; titulo: string };

const desfazer = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

/** Data de hoje em São Paulo, no formato aaaammdd, para comparar com a data escrita no título. */
function hojeSP() {
  const [d, m, a] = new Date().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }).split("/");
  return `${a}${m}${d}`;
}

/** Transmissões ainda agendadas trazem a data futura no título ("... | 20/11/2026 | Live"): ficam de fora. */
function jaPassou(titulo: string) {
  const m = titulo.match(/(\d{2})\/(\d{2})\/(\d{2,4})/);
  if (!m) return true;
  const ano = m[3].length === 2 ? `20${m[3]}` : m[3];
  return `${ano}${m[2]}${m[1]}` <= hojeSP();
}

async function feed(canal: string): Promise<Entrada[]> {
  "use cache";
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${canal}`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(String(r.status));
    const xml = await r.text();
    const entradas = [...xml.matchAll(/<entry>[\s\S]*?<yt:videoId>([^<]+)<\/yt:videoId>[\s\S]*?<title>([^<]*)<\/title>[\s\S]*?<\/entry>/g)].map((m) => ({
      id: m[1],
      titulo: desfazer(m[2]).trim(),
    }));
    cacheLife({ stale: 600, revalidate: 1800, expire: 86400 });
    return entradas;
  } catch {
    cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
    return [];
  }
}

/** Os vídeos da seção, na ordem: Padre Manzotti, Padre Diogo, Padre PH e Frei Gilson. */
export async function getIgrejaNaMidia(): Promise<VideoCard[]> {
  "use cache";
  cacheLife({ stale: 600, revalidate: 1800, expire: 86400 });
  const canais = [...new Set(VAGAS.map((v) => v.canal).filter(Boolean))];
  const feeds = Object.fromEntries(await Promise.all(canais.map(async (c) => [c, await feed(c)] as const)));
  const usados = new Set<string>();
  return VAGAS.map((v) => {
    const novo = (feeds[v.canal] ?? []).find((e) => v.titulo.test(e.titulo) && jaPassou(e.titulo) && !usados.has(e.id));
    const id = novo?.id ?? v.reserva;
    usados.add(id);
    const curado = VIDEOS_CURADOS.find((c) => c.id === v.reserva);
    return { id, title: novo ? novo.titulo : (curado?.title ?? v.rotulo), pregador: v.pregador };
  });
}
