// Diagnóstico temporário: o que o servidor recebe do site da Diocese de Santos.
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";
const URLS = ["https://www.diocesedesantos.org.br/?format=feed&type=rss", "https://www.diocesedesantos.org.br/agenda"];

export async function GET() {
  const out = [];
  for (const url of URLS) {
    const inicio = Date.now();
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA, Accept: "text/html,application/rss+xml", "Accept-Language": "pt-BR" }, signal: AbortSignal.timeout(15000), cache: "no-store" });
      const t = await r.text();
      out.push({ url, status: r.status, ms: Date.now() - inicio, bytes: t.length, inicio: t.slice(0, 160), servidor: r.headers.get("server"), cfRay: r.headers.get("cf-ray") });
    } catch (e) {
      out.push({ url, erro: String(e), causa: String((e as { cause?: unknown }).cause ?? ""), ms: Date.now() - inicio });
    }
  }
  return Response.json(out, { headers: { "Cache-Control": "no-store" } });
}
