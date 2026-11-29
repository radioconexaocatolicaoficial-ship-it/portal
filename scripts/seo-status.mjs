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
console.log(falhas ? `\n${falhas} falha(s)` : "\nTudo certo");
