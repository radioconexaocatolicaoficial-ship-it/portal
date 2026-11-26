/**
 * Homilia do dia em vídeo: a "Homilia da Santa Missa" publicada todos os dias pela Canção Nova no YouTube,
 * lida do feed público do canal oficial e mostrada pelo player do YouTube (incorporação permitida pelo YouTube).
 *  ?data=aaaa-mm-dd -> a homilia daquele dia, se estiver entre as publicações recentes do canal.
 */
const CANAL = "UCd_7pYLjCvv9Ms40_4ATVqw"; // Canção Nova (canal oficial)

type Video = { id: string; titulo: string; publicado: string };
let guardado: { ate: number; videos: Video[] } | null = null;

async function videosRecentes(): Promise<Video[]> {
  if (guardado && guardado.ate > Date.now()) return guardado.videos;
  const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CANAL}`, { signal: AbortSignal.timeout(9000) });
  if (!r.ok) return guardado?.videos ?? [];
  const xml = await r.text();
  const videos = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    id: e.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1] ?? "",
    titulo: (e.match(/<title>([^<]+)<\/title>/)?.[1] ?? "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'"),
    publicado: e.match(/<published>([^<]+)<\/published>/)?.[1] ?? "",
  }));
  guardado = { ate: Date.now() + 30 * 60_000, videos };
  return videos;
}

export async function GET(req: Request) {
  const data = new URL(req.url).searchParams.get("data");
  const m = data?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return Response.json({ ok: false }, { status: 400 });
  const dataBr = `${m[3]}/${m[2]}/${m[1]}`;
  try {
    const homilias = (await videosRecentes()).filter((v) => v.id && /^homilia/i.test(v.titulo));
    const doDia = homilias.find((v) => v.titulo.includes(dataBr));
    return Response.json(doDia ? { ok: true, ...doDia } : { ok: false, recentes: homilias.slice(0, 3) }, {
      headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" },
    });
  } catch {
    return Response.json({ ok: false });
  }
}
