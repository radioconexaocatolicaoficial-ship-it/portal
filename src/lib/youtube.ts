import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { decodeEntities } from "./text";

/** Canais dos grandes pregadores católicos com presença no YouTube. */
export const PREGADORES_CANAIS = [
  { id: "UC1F-NuywrrTYVUq370yR9WQ", nome: "Padre PH", handle: "PadrePH" },
  { id: "UCbh6_TmFnAJLI56aAQeD3qw", nome: "Frei Gilson", handle: "freigilsonsomdomonteoficial" },
  { id: "UCHHcsOETdqCtYk2eAtWUHKQ", nome: "Padre Diogo Albuquerque", handle: "PadreDiogoAlbuquerque" },
  { id: "UCLOqStDCKZNvN_8Oqu2emGA", nome: "Padre Manzotti", handle: "padremanzottioficial" },
];

export type VideoPregador = YouTubeVideo & { pregador: string; handle: string };

/** Canal oficial da Rádio Conexão Católica no YouTube (@radioconexaocatolicaofical). */
export const YOUTUBE_CHANNEL_ID = "UCi33qNAezaFd0-TIC211CHA";

export type YouTubeVideo = { id: string; title: string; date: string };

/** Usados se o YouTube não responder: vídeos publicados no canal. */
const FALLBACK: YouTubeVideo[] = [
  { id: "YTeH5WtTEjY", title: "Dia de Nossa Senhora de Fátima | 13 de Maio", date: "2026-05-13T00:00:00Z" },
  { id: "euw51CcF2WY", title: "Caminhada da Ressurreição 2026", date: "2026-04-02T00:00:00Z" },
  { id: "isbQUK_nv6o", title: "Caminhada da Ressurreição 2026 | Comunicação", date: "2026-04-02T00:00:00Z" },
  { id: "ARn8LCJLVG4", title: "Caminhada da Ressurreição 2026 | Enfermeira HSM", date: "2026-04-02T00:00:00Z" },
];

/** Últimos vídeos do canal, pelo RSS público do YouTube. Atualiza a cada hora. */
export async function getLatestVideos(limit = 4): Promise<YouTubeVideo[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("youtube");
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return FALLBACK.slice(0, limit);
    const xml = await res.text();
    const videos = xml
      .split("<entry>")
      .slice(1)
      .map((e) => ({
        id: e.match(/<yt:videoId>([^<]+)/)?.[1] ?? "",
        title: decodeEntities(e.match(/<title>([^<]+)/)?.[1] ?? ""),
        date: e.match(/<published>([^<]+)/)?.[1] ?? "",
      }))
      .filter((v) => v.id && v.title);
    return (videos.length ? videos : FALLBACK).slice(0, limit);
  } catch {
    return FALLBACK.slice(0, limit);
  }
}

/** Vídeos recentes dos grandes pregadores católicos. 2 vídeos por pregador = 8 cards. */
export async function getVideosPregadores(porCanal = 2): Promise<VideoPregador[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("pregadores");
  const resultados = await Promise.all(
    PREGADORES_CANAIS.map(async (p) => {
      try {
        const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${p.id}`, {
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) return [] as VideoPregador[];
        const xml = await res.text();
        return xml
          .split("<entry>")
          .slice(1, porCanal + 1)
          .map((e) => ({
            id: e.match(/<yt:videoId>([^<]+)/)?.[1] ?? "",
            title: decodeEntities(e.match(/<title>([^<]+)/)?.[1] ?? ""),
            date: e.match(/<published>([^<]+)/)?.[1] ?? "",
            pregador: p.nome,
            handle: p.handle,
          }))
          .filter((v): v is VideoPregador => Boolean(v.id && v.title));
      } catch {
        return [] as VideoPregador[];
      }
    }),
  );
  return resultados.flat();
}
