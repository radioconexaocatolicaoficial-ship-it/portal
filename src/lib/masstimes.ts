import "server-only";
import { cacheLife } from "next/cache";
import { type HorarioMissa, horaTexto } from "@/lib/missas-horarios";

/**
 * Horários de missa do MassTimes (masstimes.org), base mundial mantida pelas próprias paróquias.
 * Usada para as catedrais e para as igrejas perto do visitante que o portal não tem na base própria.
 */
export type IgrejaMassTimes = {
  id: string;
  nome: string;
  catedral: boolean;
  lat: number;
  lon: number;
  endereco: string | null;
  cidade: string | null;
  telefone: string | null;
  site: string | null;
  atualizado: string | null;
  horarios: HorarioMissa[];
  confissoes: HorarioMissa[];
};

type Linha = {
  id: string;
  name: string;
  church_type_name: string | null;
  latitude: string;
  longitude: string;
  church_address_street_address: string | null;
  church_address_city_name: string | null;
  phone_number: string | null;
  url: string | null;
  last_update: string | null;
  church_worship_times?: { day_of_week: string; time_start: string; service_typename: string | null; comment: string | null; language: string | null }[];
};

const DIAS: Record<string, number[]> = {
  sunday: [0],
  monday: [1],
  tuesday: [2],
  wednesday: [3],
  thursday: [4],
  friday: [5],
  saturday: [6],
  weekdays: [1, 2, 3, 4, 5],
  daily: [0, 1, 2, 3, 4, 5, 6],
};
const MISSA = /^(weekend|week ?days|holy ?days?|vigil|mass)/i;

function converter(c: Linha): IgrejaMassTimes {
  const horarios: HorarioMissa[] = [];
  const confissoes: HorarioMissa[] = [];
  for (const t of c.church_worship_times ?? []) {
    const dias = DIAS[t.day_of_week.trim().toLowerCase()];
    const [h, m] = t.time_start.split(":").map(Number);
    if (!dias || !Number.isFinite(h)) continue;
    const tipo = t.service_typename ?? "";
    const alvo = MISSA.test(tipo) ? horarios : /confess/i.test(tipo) ? confissoes : null;
    if (!alvo) continue;
    for (const dia of dias) alvo.push({ dia, min: h * 60 + (m || 0), ...(t.comment ? { nota: t.comment.trim() } : {}) });
  }
  const ordem = (a: HorarioMissa, b: HorarioMissa) => a.dia - b.dia || a.min - b.min;
  const unicos = (l: HorarioMissa[]) => l.sort(ordem).filter((x, i, a) => !i || a[i - 1].dia !== x.dia || a[i - 1].min !== x.min);
  const data = c.last_update ? new Date(c.last_update) : null;
  return {
    id: c.id,
    nome: c.name.trim(),
    catedral: c.church_type_name === "Cathedral" || /^catedral|cathedral/i.test(c.name),
    lat: Number(c.latitude),
    lon: Number(c.longitude),
    endereco: c.church_address_street_address?.trim() || null,
    cidade: c.church_address_city_name?.trim() || null,
    telefone: c.phone_number?.split(",")[0].trim() || null,
    site: c.url?.trim() || null,
    atualizado: data && !Number.isNaN(data.getTime()) ? data.toISOString().slice(0, 7) : null,
    horarios: unicos(horarios),
    confissoes: unicos(confissoes),
  };
}

/** As igrejas mais próximas de um ponto (30 por página), com os horários. Cache por região de ~1 km. */
export async function igrejasMassTimes(lat: number, lon: number, paginas = 1): Promise<IgrejaMassTimes[]> {
  "use cache";
  try {
    const todas: IgrejaMassTimes[] = [];
    for (let pg = 1; pg <= paginas; pg++) {
      const r = await fetch(`https://apiv4.updateparishdata.org/Churchs/?lat=${lat}&long=${lon}&pg=${pg}`, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; conexaocatolica-portal/1.0)", Accept: "application/json" },
        signal: AbortSignal.timeout(10000),
      });
      if (!r.ok) throw new Error(String(r.status));
      const d = (await r.json()) as Linha[];
      if (!Array.isArray(d) || !d.length) break;
      todas.push(...d.map(converter));
    }
    cacheLife({ stale: 86400, revalidate: 86400 * 7, expire: 86400 * 30 });
    return todas;
  } catch {
    cacheLife({ stale: 60, revalidate: 900, expire: 3600 });
    return [];
  }
}

const NOMES = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const juntar = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} e ${l.at(-1)}`);

/** "Domingo: 7h30, 9h30 e 17h", "Segunda a sexta: 7h e 12h15"... juntando os dias com os mesmos horários. */
export function horariosEmTexto(horarios: HorarioMissa[]): string[] {
  const porDia = NOMES.map((_, d) => horarios.filter((h) => h.dia === d).map((h) => horaTexto(h.min)));
  const linhas: string[] = [];
  const ordem = [1, 2, 3, 4, 5, 6, 0];
  for (let i = 0; i < ordem.length; i++) {
    const hs = porDia[ordem[i]];
    if (!hs.length) continue;
    let j = i;
    while (j + 1 < ordem.length && ordem[j + 1] !== 0 && porDia[ordem[j + 1]].join() === hs.join()) j++;
    const dias = j === i ? NOMES[ordem[i]] : j === i + 1 ? `${NOMES[ordem[i]]} e ${NOMES[ordem[j]].toLowerCase()}` : `${NOMES[ordem[i]]} a ${NOMES[ordem[j]].toLowerCase()}`;
    linhas.push(`${dias}: ${juntar(hs)}`);
    i = j;
  }
  // Domingo primeiro, como nos murais das igrejas
  const dom = linhas.findIndex((l) => l.startsWith("Domingo"));
  return dom > 0 ? [linhas[dom], ...linhas.slice(0, dom), ...linhas.slice(dom + 1)] : linhas;
}

/** A catedral no MassTimes perto das coordenadas da catedral (até 1,5 km). */
export async function catedralMassTimes(lat: number, lon: number): Promise<IgrejaMassTimes | null> {
  const lista = await igrejasMassTimes(Math.round(lat * 1000) / 1000, Math.round(lon * 1000) / 1000);
  const km = (c: IgrejaMassTimes) => Math.hypot((c.lat - lat) * 111, (c.lon - lon) * 111 * Math.cos((lat * Math.PI) / 180));
  return lista.filter((c) => c.catedral && c.horarios.length && km(c) < 1.5).sort((a, b) => km(a) - km(b))[0] ?? null;
}
