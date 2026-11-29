#!/usr/bin/env node
/**
 * Auditoria de SEO do portal: rastreia as páginas internas a partir da capa e do sitemap e confere
 * código HTTP, redirecionamentos, título, descrição, canonical, robots, H1 e JSON-LD no HTML do servidor.
 *
 * Uso: node scripts/seo-crawl.mjs [http://localhost:3002] [limite=400]
 * Saída: resumo no terminal e o detalhe em seo-crawl.json.
 */
import { writeFileSync } from "node:fs";

const BASE = (process.argv[2] ?? "http://localhost:3002").replace(/\/$/, "");
const LIMITE = Number(process.argv[3] ?? 400);
const PRIVADAS = /^\/(admin|api|_next|app\/|terco\/voz|biblia\/voz)/;

const tag = (html, re) => (html.match(re)?.[1] ?? "").trim();
const decod = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

async function pegar(caminho) {
  const ini = Date.now();
  try {
    const r = await fetch(BASE + caminho, { redirect: "manual", headers: { "User-Agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" }, signal: AbortSignal.timeout(60_000) });
    const tipo = r.headers.get("content-type") ?? "";
    const html = /html/.test(tipo) ? await r.text() : "";
    return { status: r.status, local: r.headers.get("location"), html, ms: Date.now() - ini };
  } catch (e) {
    return { status: 0, erro: String(e), html: "", ms: Date.now() - ini };
  }
}

function analisar(html) {
  const head = html.split("</head>")[0] ?? "";
  const links = [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((m) => decod(m[1]));
  return {
    title: decod(tag(head, /<title[^>]*>([^<]*)<\/title>/i)),
    description: decod(tag(head, /<meta name="description" content="([^"]*)"/i)),
    canonical: tag(head, /<link rel="canonical" href="([^"]*)"/i),
    robots: tag(head, /<meta name="robots" content="([^"]*)"/i),
    ogImage: tag(head, /<meta property="og:image" content="([^"]*)"/i),
    h1: (html.match(/<h1[\s>]/g) ?? []).length,
    jsonld: [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => {
      try {
        const d = JSON.parse(m[1]);
        const g = d["@graph"] ?? [d];
        return g.map((x) => x["@type"]);
      } catch {
        return ["JSON-INVALIDO"];
      }
    }),
    hrefVazio: links.filter((h) => h === "#" || h === "").length,
    imgSemAlt: (html.match(/<img\b(?![^>]*\balt=)[^>]*>/g) ?? []).length,
    links,
  };
}

const fila = ["/"];
const vistos = new Set(fila);
const paginas = [];

// Sitemap entra na fila também (confere se cada URL dele responde 200 e é canônica).
const sm = await pegar("/sitemap.xml");
const doSitemap = sm.status === 200 ? [] : null;
if (sm.status === 200) {
  const xml = await (await fetch(BASE + "/sitemap.xml")).text();
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const p = new URL(m[1]).pathname;
    doSitemap.push(p);
    if (!vistos.has(p)) {
      vistos.add(p);
      fila.push(p);
    }
  }
}

while (fila.length && paginas.length < LIMITE) {
  const lote = fila.splice(0, 6);
  const res = await Promise.all(lote.map(async (c) => ({ c, r: await pegar(c) })));
  for (const { c, r } of res) {
    const a = r.html ? analisar(r.html) : null;
    paginas.push({ caminho: c, status: r.status, local: r.local, ms: r.ms, ...(a ? { ...a, links: undefined } : {}) });
    const novos = a ? a.links : r.local ? [r.local] : [];
    for (const h of novos) {
      let u;
      try {
        u = new URL(h, BASE + c);
      } catch {
        continue;
      }
      if (u.origin !== new URL(BASE).origin) continue;
      const p = u.pathname;
      if (PRIVADAS.test(p) || vistos.has(p) || /\.(png|jpe?g|webp|svg|pdf|mp3|mp4|xml|json|js|css|ico|txt)$/i.test(p)) continue;
      vistos.add(p);
      fila.push(p);
    }
  }
}

const porStatus = {};
for (const p of paginas) porStatus[p.status] = (porStatus[p.status] ?? 0) + 1;
const ok = paginas.filter((p) => p.status === 200);
const titulos = new Map();
for (const p of ok) titulos.set(p.title, [...(titulos.get(p.title) ?? []), p.caminho]);
const problemas = {
  erros: paginas.filter((p) => p.status >= 400 || p.status === 0).map((p) => `${p.status} ${p.caminho}`),
  redirecionamentos: paginas.filter((p) => p.status >= 300 && p.status < 400).map((p) => `${p.status} ${p.caminho} -> ${p.local}`),
  semCanonical: ok.filter((p) => !p.canonical && !/noindex/.test(p.robots)).map((p) => p.caminho),
  canonicalDiferente: ok.filter((p) => p.canonical && new URL(p.canonical).pathname.replace(/\/$/, "") !== p.caminho.replace(/\/$/, "")).map((p) => `${p.caminho} -> ${p.canonical}`),
  semDescricao: ok.filter((p) => !p.description).map((p) => p.caminho),
  h1Errado: ok.filter((p) => p.h1 !== 1).map((p) => `${p.caminho} (${p.h1})`),
  noindex: ok.filter((p) => /noindex/.test(p.robots)).map((p) => p.caminho),
  titulosRepetidos: [...titulos].filter(([, l]) => l.length > 1).map(([t, l]) => `${t} :: ${l.slice(0, 4).join(", ")}${l.length > 4 ? ` (+${l.length - 4})` : ""}`),
  hrefVazio: ok.filter((p) => p.hrefVazio).map((p) => `${p.caminho} (${p.hrefVazio})`),
  imgSemAlt: ok.filter((p) => p.imgSemAlt).map((p) => `${p.caminho} (${p.imgSemAlt})`),
  sitemapNaoOk: (doSitemap ?? []).filter((c) => paginas.find((p) => p.caminho === c)?.status !== 200),
  lentas: ok.filter((p) => p.ms > 3000).map((p) => `${p.caminho} ${p.ms}ms`),
};
writeFileSync("seo-crawl.json", JSON.stringify({ base: BASE, total: paginas.length, porStatus, sitemap: doSitemap?.length ?? null, problemas, paginas }, null, 2));
console.log(JSON.stringify({ total: paginas.length, porStatus, sitemap: doSitemap?.length ?? "SEM SITEMAP", ...Object.fromEntries(Object.entries(problemas).map(([k, v]) => [k, { n: v.length, ex: v.slice(0, 8) }])) }, null, 1));
