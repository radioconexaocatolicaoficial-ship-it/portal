// Horários de missa da catedral no site de cada diocese do Brasil (para as que o MassTimes não tem).
// Uso: node catedrais.mjs levantamento.json dioceses-mundo.json saida.json
import fs from "node:fs";
const [, , levPath, basePath, saida] = process.argv;
const NAV = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36" };
const abs = (u, b) => { try { return new URL(u, b).href; } catch { return null; } };
const sa = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const html = async (u) => {
  try {
    const r = await fetch(u, { headers: NAV, signal: AbortSignal.timeout(15000), redirect: "follow" });
    if (!r.ok || !/html/.test(r.headers.get("content-type") ?? "")) return null;
    return { url: r.url, h: await r.text() };
  } catch {
    return null;
  }
};
const texto = (h) =>
  h
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/(p|li|div|h\d|tr|td)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&[a-z]+;/g, (e) => ({ "&aacute;": "á", "&eacute;": "é", "&atilde;": "ã", "&ccedil;": "ç", "&ordm;": "º", "&amp;": "&" })[e] ?? " ")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);

const DIA = /\b(domingos?|segundas?|tercas?|quartas?|quintas?|sextas?|sabados?|diariamente|todos os dias|de segunda|seg\.?|ter\.?|qua\.?|qui\.?|sex\.?|sab\.?|dom\.?)\b/;
const HORA = /\b\d{1,2}\s?h(\s?\d{2})?\b|\b\d{1,2}:\d{2}\b/;
const NAO = /secretaria|atendimento|expediente|escritorio|cnpj|cep|telefone|whats|confiss|adorac|terco|batismo|catequese|reuniao|ensaio|curso|inscric/;

/** Linhas de horário de missa num trecho de página que fala de missa. */
function horarios(linhas) {
  const achadas = [];
  linhas.forEach((l, i) => {
    const t = sa(l);
    if (l.length > 140 || !DIA.test(t) || !HORA.test(t) || NAO.test(t)) return;
    const contexto = sa(linhas.slice(Math.max(0, i - 8), i + 1).join(" "));
    if (!/missa|celebrac|eucarist|horario/.test(contexto)) return;
    achadas.push(l.replace(/^[•·\-–*\s]+/, ""));
  });
  const unicas = [...new Set(achadas)];
  return unicas.some((l) => /\bdomingo/.test(sa(l))) && unicas.length >= 2 && unicas.length <= 14 ? unicas : null;
}

const lev = JSON.parse(fs.readFileSync(levPath, "utf8"));
const ATUAIS = JSON.parse(fs.readFileSync("sites-atuais.json", "utf8"));
const base = Object.fromEntries(JSON.parse(fs.readFileSync(basePath, "utf8")).filter((l) => l[3] === "BR").map((l) => [l[0], l]));
const resultado = {};
let feitos = 0;
for (const [qid, r] of Object.entries(lev)) {
  if (r.mt && r.mt.km < 1.5 && r.mt.n > 0) continue;
  const atual = ATUAIS[qid];
  const antigo = base[qid]?.[10] ?? { Q1364130: "https://arquidiocesebh.org.br/", Q1149429: "https://arquidioceseolindarecife.org/" }[qid];
  const site = atual ?? antigo;
  if (!site) continue;
  const home = (await html(site)) ?? (atual && antigo ? await html(antigo) : null);
  if (!home) continue;
  const host = new URL(home.url).host;
  const links = [...home.h.matchAll(/<a[^>]+href="([^"#]+)"[^>]*>([\s\S]{0,160}?)<\/a>/gi)]
    .map((m) => ({ u: abs(m[1], home.url), t: sa(m[1] + " " + m[2].replace(/<[^>]+>/g, " ")) }))
    .filter((l) => /catedral|\bse\b|matriz/.test(l.t))
    .filter((l) => l.u && (() => { try { return new URL(l.u).host === host || /catedral/.test(new URL(l.u).host); } catch { return false; } })());
  // Busca interna do WordPress: páginas fixas da catedral primeiro; notícias de eventos ficam de fora
  const EVENTO = /celebra|ordena|encerra|lanca|visita|semana santa|natal|pascoa|corpus|festa|novena|trezena|jubil|posse|aniversario|setimo dia|velorio|homenage|retiro|encontro/;
  const doWp = [];
  for (const busca of ["horários missas catedral", "catedral"]) {
    try {
      const r = await fetch(new URL(`/wp-json/wp/v2/search?search=${encodeURIComponent(busca)}&per_page=10`, home.url), { headers: NAV, signal: AbortSignal.timeout(15000) });
      const d = r.ok ? await r.json() : [];
      for (const i of Array.isArray(d) ? d : []) {
        const t = sa(String(i.title ?? ""));
        if (!/catedral|\bse\b|horario/.test(t) || EVENTO.test(t)) continue;
        doWp.push({ u: i.url, p: (i.subtype === "post" ? 0 : 2) + (/horario/.test(t) ? 2 : 0) });
      }
    } catch {}
  }
  doWp.sort((x, y) => y.p - x.p);
  const visitar = [...new Set([...doWp.map((l) => l.u), ...links.map((l) => l.u)])].slice(0, 6);
  let achou = null;
  for (const u of visitar) {
    const p = await html(u);
    if (!p) continue;
    const linhas = horarios(texto(p.h));
    if (linhas) { achou = { horarios: linhas, fonte: p.url }; break; }
    // um nível abaixo: links de horários/missas dentro da página da catedral
    const sub = [...p.h.matchAll(/<a[^>]+href="([^"#]+)"[^>]*>([\s\S]{0,120}?)<\/a>/gi)]
      .map((m) => ({ u: abs(m[1], p.url), t: sa(m[1] + " " + m[2]) }))
      .filter((l) => l.u)
      .filter((l) => /horario|missa|celebrac/.test(l.t))
      .slice(0, 2);
    for (const s of sub) {
      const q = await html(s.u);
      const l2 = q && horarios(texto(q.h));
      if (l2) { achou = { horarios: l2, fonte: q.url }; break; }
    }
    if (achou) break;
  }
  if (achou) resultado[qid] = achou;
  if (++feitos % 25 === 0) console.error("sites", feitos, "achados", Object.keys(resultado).length);
}
fs.writeFileSync(saida, JSON.stringify(resultado, null, 1));
console.log("catedrais com horario pelo site:", Object.keys(resultado).length);
