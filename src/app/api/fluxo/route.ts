import { cacheLife } from "next/cache";
import type { NextRequest } from "next/server";
import type { Fluxo } from "@/lib/transito";

/**
 * Velocidade do trânsito agora num ponto (TomTom Traffic Flow): velocidade atual x velocidade
 * normal da via, para dizer se está livre, moderado, lento ou parado.
 * Precisa da chave TOMTOM_API_KEY (plano gratuito). Sem a chave, responde { disponivel: false }.
 * Cache de 5 minutos por ponto (coordenadas arredondadas em ~100 m), para caber no limite gratuito.
 */


async function lerFluxo(lat: number, lon: number): Promise<Fluxo> {
  "use cache";
  const key = process.env.TOMTOM_API_KEY;
  if (!key) {
    cacheLife({ stale: 60, revalidate: 300, expire: 600 });
    return { disponivel: false };
  }
  try {
    const res = await fetch(
      `https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/12/json?point=${lat},${lon}&unit=KMPH&openLr=false&key=${key}`,
      { signal: AbortSignal.timeout(7000) },
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const d = (await res.json())?.flowSegmentData;
    if (!d) throw new Error("sem dados");
    const atual = Math.round(d.currentSpeed);
    const normal = Math.round(d.freeFlowSpeed);
    const r = normal ? atual / normal : 1;
    const situacao: Fluxo["situacao"] = d.roadClosure ? "interditado" : r >= 0.85 ? "livre" : r >= 0.6 ? "moderado" : r >= 0.35 ? "lento" : "parado";
    cacheLife({ stale: 120, revalidate: 300, expire: 900 });
    const frc = String(d.frc ?? "").match(/\d/);
    const classe = frc ? Number(frc[0]) : undefined;
    return { disponivel: true, atual, normal, situacao, classe };
  } catch {
    cacheLife({ stale: 30, revalidate: 120, expire: 300 });
    return { disponivel: false };
  }
}

export async function GET(request: NextRequest) {
  const lat = Number(request.nextUrl.searchParams.get("lat"));
  const lon = Number(request.nextUrl.searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ disponivel: false }, { status: 400 });
  }
  const f = await lerFluxo(Math.round(lat * 1000) / 1000, Math.round(lon * 1000) / 1000);
  return Response.json(f, { headers: { "Cache-Control": "public, s-maxage=120" } });
}
