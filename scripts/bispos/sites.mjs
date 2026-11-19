// Site oficial atual de cada diocese do Brasil, pelo GCatholic (o do Wikidata está desatualizado em muitas).
import fs from "node:fs";
const lev = JSON.parse(fs.readFileSync("levantamento.json", "utf8"));
const NAV = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36" };
const out = {};
for (const [qid, r] of Object.entries(lev)) {
  if (!r.gc) continue;
  try {
    const h = await (await fetch(`https://gcatholic.org/dioceses/diocese/${r.gc}.htm`, { headers: NAV, signal: AbortSignal.timeout(20000) })).text();
    const m = h.match(/<span class="label">Website: <\/span><a href="([^"]+)"/);
    if (m) out[qid] = m[1];
  } catch {}
  await new Promise((r) => setTimeout(r, 350));
}
fs.writeFileSync("sites-atuais.json", JSON.stringify(out, null, 1));
console.log("sites:", Object.keys(out).length);
