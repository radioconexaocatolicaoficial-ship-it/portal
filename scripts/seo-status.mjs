// Confere códigos HTTP e redirecionamentos de endereços críticos: node scripts/seo-status.mjs http://localhost:3002
const base = process.argv[2] ?? "http://localhost:3002";
const UA = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

const ids = (await fetch(`${base}/api/rotas`).then((r) => r.json())).noticias;
const [id, slug] = Object.entries(ids).find(([i]) => !i.startsWith("rcc-")) ?? [];

const casos = [
  ["/", 200],
  ["/sobre", 200],
  ["/contato", 200],
  ["/politica-editorial", 200],
  ["/politica-de-privacidade", 200],
  ["/robots.txt", 200],
  ["/sitemap.xml", 200],
  [`/noticia/${id}/${slug}`, 200],
  [`/noticia/${id}/slug-errado`, 308],
  [`/noticia/${id}`, 308],
  ["/noticia/naoexiste123/qualquer", 404],
  ["/xyz-nao-existe", 404],
  ["/noticias/inexistente", 404],
  ["/podcasts/inexistente", 404],
  ["/musicas/inexistente-xyz", 404],
  ["/musicas/dia/inexistente-xyz", 404],
  ["/musicas/a-mesa-santa-que-preparamos", 200],
  ["/musicas/dia/assuncao-de-nossa-senhora", 200],
  ["/noticias/igreja", 200],
  ["/podcasts/meditacoes-catolicas", 200],
  ["/radio/litoral", 307],
  ["/diocese-de-santos", 308],
  ["/noticias/sao-paulo", 308],
  ["/biblia", 307],
  ["/expediente", 200],
  ["/espaco-do-musico", 308],
  ["/liturgia/evangelho-do-dia", 308],
  ["/noticias/vaticano", 308],
  ["/loja/tercos", 307],
  ["/loja/camisetas", 307],
];

let falhas = 0;
for (const [p, esperado] of casos) {
  const r = await fetch(base + p, { redirect: "manual", headers: { "user-agent": UA } });
  const html = r.status === 200 || r.status === 404 ? await r.text() : "";
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);
  const ok = r.status === esperado;
  if (!ok) falhas++;
  console.log(`${ok ? "OK  " : "FALHA"} ${r.status} (esperado ${esperado}) ${p}${r.headers.get("location") ? ` -> ${r.headers.get("location")}` : ""}${noindex ? " [noindex]" : ""}${r.headers.get("x-powered-by") ? " [x-powered-by]" : ""}`);
}
// O www responde com redirecionamento permanente para o domínio oficial (teste com o cabeçalho Host).
const { request } = await import("node:http");
const w = await new Promise((ok, erro) =>
  request(`${base}/noticias?x=1`, { headers: { host: "www.conexaocatolica.com", "user-agent": UA } }, (r) => (r.resume(), ok(r))).on("error", erro).end(),
);
const okW = w.statusCode === 308 && w.headers.location === "https://conexaocatolica.com/noticias?x=1";
if (!okW) falhas++;
console.log(`${okW ? "OK  " : "FALHA"} ${w.statusCode} www.conexaocatolica.com/noticias?x=1 -> ${w.headers.location}`);
console.log(falhas ? `\n${falhas} falha(s)` : "\nTudo certo");
