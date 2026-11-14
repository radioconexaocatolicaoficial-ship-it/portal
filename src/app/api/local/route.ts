import type { NextRequest } from "next/server";

/**
 * Local aproximado do visitante, pela rede (a Vercel informa cidade e coordenadas do acesso).
 * Não pede permissão nem guarda nada. Quem quiser precisão usa "minha localização" (GPS) no topo.
 * Fora da Vercel (ou sem dados), devolve São Paulo.
 */
export async function GET(request: NextRequest) {
  const h = request.headers;
  const lat = Number(h.get("x-vercel-ip-latitude"));
  const lon = Number(h.get("x-vercel-ip-longitude"));
  const cidade = h.get("x-vercel-ip-city");
  const ok = Number.isFinite(lat) && Number.isFinite(lon) && lat !== 0 && cidade;
  const body = ok
    ? { cidade: decodeURIComponent(cidade!), uf: h.get("x-vercel-ip-country-region") ?? "", lat, lon, origem: "rede" }
    : { cidade: "São Paulo", uf: "SP", lat: -23.55, lon: -46.63, origem: "padrao" };
  return Response.json(body, { headers: { "Cache-Control": "private, no-store" } });
}
