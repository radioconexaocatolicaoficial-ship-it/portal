// Diagnóstico temporário: o servidor consegue abrir uma matéria da Diocese de Santos?
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";
const URL_TESTE = "https://www.diocesedesantos.org.br/noticias/presenca-diocesana/noticias/lancamento-do-dicionario-do-papa-francisco";

export async function GET() {
  const inicio = Date.now();
  try {
    const r = await fetch(URL_TESTE, { headers: { "User-Agent": UA, Accept: "text/html" }, signal: AbortSignal.timeout(15000), redirect: "follow", cache: "no-store" });
    const html = await r.text();
    const og = html.match(/og:image"\s+content="([^"]+)"/)?.[1] ?? null;
    return Response.json({ status: r.status, ms: Date.now() - inicio, bytes: html.length, og, servidor: r.headers.get("server") }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return Response.json({ erro: String(e), causa: String((e as { cause?: unknown }).cause ?? ""), ms: Date.now() - inicio }, { headers: { "Cache-Control": "no-store" } });
  }
}
