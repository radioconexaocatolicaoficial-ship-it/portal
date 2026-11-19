// Levanta, para cada diocese do Brasil: bispo atual (Wikidata + GCatholic), foto (Wikidata P18 / Wikipédia) e a catedral no MassTimes.
import fs from "node:fs";
const [,, base, saida] = process.argv;
const UA = { "User-Agent": "conexaocatolica-portal/1.0 (+https://conexaocatolica.com; levantamento de bispos)" };
const NAV = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36" };
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
const json = async (u, h = UA) => { for (let i = 0; i < 3; i++) { try { const r = await fetch(u, { headers: h, signal: AbortSignal.timeout(20000) }); if (r.ok) return await r.json(); } catch {} await dorme(1500); } return null; };
const texto = async (u) => { for (let i = 0; i < 3; i++) { try { const r = await fetch(u, { headers: NAV, signal: AbortSignal.timeout(20000) }); if (r.ok) return await r.text(); } catch {} await dorme(1500); } return null; };
const lotes = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

const dioceses = JSON.parse(fs.readFileSync(base, "utf8")).filter((d) => d[3] === "BR");
const extra = [["Q1364130","Arquidiocese de Belo Horizonte"],["Q1149429","Arquidiocese de Olinda e Recife"]];
const ids = [...new Set([...dioceses.map((d) => d[0]), ...extra.map((e) => e[0])])];
const res = {};
// 1) Wikidata das dioceses: bispo atual (P488) e código GCatholic (P8389)
for (const l of lotes(ids, 50)) {
  const d = await json(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${l.join("|")}&props=claims|labels&languages=pt&format=json`);
  for (const [id, e] of Object.entries(d?.entities ?? {})) {
    const atuais = (e.claims?.P488 ?? []).filter((c) => c.rank !== "deprecated" && !c.qualifiers?.P582);
    const ini = (c) => c.qualifiers?.P580?.[0]?.datavalue?.value.time ?? "";
    atuais.sort((a, b) => Number(b.rank === "preferred") - Number(a.rank === "preferred") || ini(b).localeCompare(ini(a)));
    res[id] = { diocese: e.labels?.pt?.value, bispoQid: atuais[0]?.mainsnak.datavalue?.value.id ?? null, gc: e.claims?.P8389?.[0]?.mainsnak.datavalue?.value ?? null };
  }
}
// 2) Wikidata dos bispos: nome, P18, artigo na Wikipédia
const bq = [...new Set(Object.values(res).map((r) => r.bispoQid).filter(Boolean))];
const bispos = {};
for (const l of lotes(bq, 50)) {
  const d = await json(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${l.join("|")}&props=claims|labels|sitelinks&languages=pt|en&format=json`);
  for (const [id, e] of Object.entries(d?.entities ?? {}))
    bispos[id] = { nome: e.labels?.pt?.value ?? e.labels?.en?.value, p18: e.claims?.P18?.[0]?.mainsnak.datavalue?.value ?? null, pt: e.sitelinks?.ptwiki?.title ?? null, en: e.sitelinks?.enwiki?.title ?? null };
}
// 3) Foto do artigo da Wikipédia (pt e en) para quem não tem P18
for (const lingua of ["pt", "en"]) {
  const titulos = Object.values(bispos).filter((b) => !b.p18 && !b.wiki && b[lingua]).map((b) => b[lingua]);
  for (const l of lotes(titulos, 40)) {
    const d = await json(`https://${lingua}.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&piprop=original&redirects=1&titles=${encodeURIComponent(l.join("|"))}`);
    const norm = Object.fromEntries([...(d?.query?.normalized ?? []), ...(d?.query?.redirects ?? [])].map((n) => [n.to, n.from]));
    for (const p of Object.values(d?.query?.pages ?? {})) {
      if (!p.original) continue;
      const t = norm[p.title] ?? p.title;
      for (const b of Object.values(bispos)) if (b[lingua] === t || b[lingua] === p.title) b.wiki = p.original.source;
    }
  }
}
// 4) GCatholic: bispo atual pelo og:description (detecta sé vacante e bispo novo)
let n = 0;
for (const [id, r] of Object.entries(res)) {
  if (!r.gc) continue;
  const h = await texto(`https://gcatholic.org/dioceses/diocese/${r.gc}.htm`);
  const m = h?.match(/<meta property="og:description" content="([^"]*)"/);
  r.gcDesc = m?.[1]?.trim() ?? null;
  if (++n % 40 === 0) console.error("gcatholic", n);
  await dorme(400);
}
// 5) MassTimes: a catedral perto das coordenadas da diocese
const coords = Object.fromEntries(dioceses.map((d) => [d[0], [d[8], d[9], d[11], d[7]]]));
coords.Q1364130 = [-19.9325, -43.9338, "Catedral de Nossa Senhora da Boa Viagem", "Belo Horizonte"];
coords.Q1149429 = [-8.0153, -34.8417, "Catedral da Sé de Olinda", "Olinda"];
n = 0;
for (const [id, r] of Object.entries(res)) {
  const [lat, lon] = coords[id] ?? [];
  if (lat == null) continue;
  const d = await json(`https://apiv4.updateparishdata.org/Churchs/?lat=${lat}&long=${lon}&pg=1`, NAV);
  const cats = (Array.isArray(d) ? d : []).filter((c) => c.church_type_name === "Cathedral" || /catedral|\bs[ée]\b|cathedral/i.test(c.name));
  const c = cats.sort((a, b) => Number(a.distance) - Number(b.distance))[0];
  r.mt = c ? { id: c.id, nome: c.name, km: Number(c.distance), tipo: c.church_type_name, n: (c.church_worship_times ?? []).length, atualizado: c.last_update, cidade: c.church_address_city_name } : null;
  if (++n % 40 === 0) console.error("masstimes", n);
  await dorme(300);
}
for (const r of Object.values(res)) Object.assign(r, { bispo: bispos[r.bispoQid] ?? null });
fs.writeFileSync(saida, JSON.stringify(res, null, 1));
const v = Object.values(res);
console.log("dioceses", v.length, "| com bispo wikidata", v.filter((r) => r.bispo).length, "| foto P18", v.filter((r) => r.bispo?.p18).length, "| foto wikipedia", v.filter((r) => !r.bispo?.p18 && r.bispo?.wiki).length,
  "| gcatholic desc", v.filter((r) => r.gcDesc).length, "| vacante", v.filter((r) => /vacant/i.test(r.gcDesc ?? "")).length,
  "| catedral masstimes", v.filter((r) => r.mt && r.mt.km < 1.5 && r.mt.n > 0).length);
