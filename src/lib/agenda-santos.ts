import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { decodeEntities } from "./text";
import { lerReserva, salvarReserva } from "./reserva-santos";

export type EventoDiocese = { titulo: string; inicio: string; fim: string | null; hora: string | null; horaFim: string | null; link: string };

const BASE = "https://www.diocesedesantos.org.br";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";

/**
 * Próximos eventos da agenda oficial da Diocese de Santos (diocesedesantos.org.br/agenda).
 * Lidos das marcações schema.org/Event da página; relidos a cada hora.
 * O site grava a hora local com "+00:00", então a data e a hora são usadas como estão.
 */
export async function getAgendaSantos(): Promise<EventoDiocese[]> {
  "use cache";
  cacheTag("agenda-santos");
  try {
    const r = await fetch(`${BASE}/agenda`, { headers: { "User-Agent": UA, Accept: "text/html", "Accept-Language": "pt-BR" }, signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const h = await r.text();
    const eventos: EventoDiocese[] = [];
    for (const bloco of h.split('itemtype="http://schema.org/Event"').slice(1)) {
      const nome = bloco.match(/itemprop="name" content="([^"]+)"/)?.[1];
      const ini = bloco.match(/itemprop="startDate"\s+content="(\d{4}-\d\d-\d\d)T(\d\d:\d\d)/);
      const fim = bloco.match(/itemprop="endDate"\s+content="(\d{4}-\d\d-\d\d)T(\d\d:\d\d)/);
      const url = bloco.match(/itemprop="url" content="([^"]+)"/)?.[1];
      if (!nome || !ini) continue;
      // Eventos de dia inteiro vêm com 00:00.
      const hora = ini[2] === "00:00" ? null : ini[2];
      const horaFim = fim && fim[2] !== "00:00" && fim[2] !== ini[2] ? fim[2] : null;
      // O site codifica os acentos duas vezes (&amp;aacute;).
      const titulo = decodeEntities(decodeEntities(nome)).replace(/\s+-\s+Respons[aá]veis:.*$/i, "").trim();
      if (eventos.some((e) => e.titulo === titulo && e.inicio === ini[1])) continue;
      eventos.push({ titulo, inicio: ini[1], fim: fim && fim[1] !== ini[1] ? fim[1] : null, hora, horaFim, link: url ?? `${BASE}/agenda` });
    }
    if (!eventos.length) throw new Error("agenda vazia (site bloqueou?)");
    salvarReserva({ agenda: eventos });
    cacheLife({ stale: 600, revalidate: 3600, expire: 86400 });
    // Só o que ainda não terminou (data de hoje no horário de Brasília).
    const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
    return eventos.filter((e) => (e.fim ?? e.inicio) >= hoje).sort((a, b) => a.inicio.localeCompare(b.inicio));
  } catch {
    // Site barrou o servidor: mostra a última agenda guardada, sem o que já passou.
    cacheLife({ stale: 60, revalidate: 300, expire: 900 });
    const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
    return lerReserva()
      .agenda.filter((e) => (e.fim ?? e.inicio) >= hoje)
      .sort((a, b) => a.inicio.localeCompare(b.inicio));
  }
}
