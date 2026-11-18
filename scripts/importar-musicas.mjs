// Importa o repertório do Músicas para Missa (musicasparamissa.com.br), com autorização da rádio.
// Uso: node scripts/importar-musicas.mjs          (retoma de onde parou; use --tudo para baixar de novo)
// Saída em public/musicas/:
//   indice.json            [{ s: slug, t: título, m: momento da missa, v: tem vídeo }]
//   p/<00..ff>.json        { [slug]: música } — música = { s, t, m, yt: [ids do YouTube], linhas: [{ k: "a"|"l", x: texto, r?: refrão }] }
//   calendario.json        { "dd/mm/aaaa": { t: celebração, s: slug, d: destaque } }
//   dias/<slug>.json       { t, data, secoes: [{ n: momento, texto?, musicas: [[slug, título]] }] }
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const BASE = "https://musicasparamissa.com.br";
const UA = "conexaocatolica-portal/1.0 (+https://conexao-catolica.vercel.app; importacao autorizada)";
const OUT = "public/musicas";
const TUDO = process.argv.includes("--tudo");
const PARALELO = 4;
const PAUSA_MS = 250;

/** Mesmo cálculo de src/components/musicas/pacote.ts: em que pacote (0–255) fica a música. */
const pacoteDe = (slug) => {
  let h = 5381;
  for (let i = 0; i < slug.length; i++) h = ((h * 33) ^ slug.charCodeAt(i)) >>> 0;
  return (h % 256).toString(16).padStart(2, "0");
};

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

async function baixar(url, tentativas = 3) {
  for (let i = 0; i < tentativas; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20000) });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (e) {
      if (i === tentativas - 1) throw e;
      await dormir(1500 * (i + 1));
    }
  }
  return null;
}

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#039": "'" };
const desescapar = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z#0-9]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
const semTags = (s) => desescapar(s.replace(/<[^>]+>/g, ""));

/** Cifra: cada linha vira acorde ("a") ou letra ("l"); trechos em negrito (<strong>) são o refrão. */
function lerCifra(pre) {
  const linhas = [];
  let refrao = false;
  for (const bruta of pre.replace(/\r/g, "").split("\n")) {
    if (/<strong>/i.test(bruta)) refrao = true;
    const temAcorde = /<b>/i.test(bruta);
    const foraDosAcordes = semTags(bruta.replace(/<b>.*?<\/b>/gi, "")).trim();
    const texto = semTags(bruta).replace(/\s+$/, "");
    if (temAcorde && (!foraDosAcordes || /:\s*$/.test(foraDosAcordes))) linhas.push({ k: "a", x: texto });
    else linhas.push(refrao && texto.trim() ? { k: "l", x: texto, r: 1 } : { k: "l", x: texto });
    if (/<\/strong>/i.test(bruta)) refrao = false;
  }
  // tira linhas vazias do começo e do fim, e vazias repetidas
  while (linhas.length && !linhas[0].x.trim()) linhas.shift();
  while (linhas.length && !linhas[linhas.length - 1].x.trim()) linhas.pop();
  return linhas.filter((l, i) => l.x.trim() || (linhas[i - 1] && linhas[i - 1].x.trim()));
}

/** Sem cifra: a letra (com <br/>) vira linhas de letra. */
function lerLetra(html) {
  const linhas = [];
  let refrao = false;
  for (const parte of html.split(/<br\s*\/?>/i)) {
    if (/<strong>/i.test(parte)) refrao = true;
    const x = semTags(parte).replace(/\s+/g, " ").trim();
    linhas.push(refrao && x ? { k: "l", x, r: 1 } : { k: "l", x });
    if (/<\/strong>/i.test(parte)) refrao = false;
  }
  while (linhas.length && !linhas[linhas.length - 1].x) linhas.pop();
  return linhas;
}

function lerMusica(slug, html) {
  const t = semTags(html.match(/id=['"]titulo-musica['"][^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? slug).trim();
  const yt = [...html.matchAll(/youtube(?:-nocookie)?\.com\/embed\/([\w-]{6,})/g)].map((m) => m[1]);
  const pre = html.match(/<pre id=['"]div-cifra['"][^>]*>([\s\S]*?)<\/pre>/i)?.[1];
  let linhas = pre ? lerCifra(pre) : [];
  if (!linhas.some((l) => l.k === "l" && l.x.trim())) {
    const letra = html.match(/id="letra"[\s\S]*?<\/div>\s*<\/div>([\s\S]*?)<div id="cifra"/i)?.[1] ?? "";
    linhas = lerLetra(letra);
  }
  // Aba "info": título, créditos (LETRA:, MÚSICA:, CANAL:...) e para quando é o canto ("CANTO DE COMUNHÃO PARA ...").
  const infoHtml = html.match(/id="info"[^>]*>([\s\S]*?)<\/div>/i)?.[1] ?? "";
  const info = infoHtml
    .split(/<br\s*\/?>/i)
    .map((l) => semTags(l).replace(/\s+/g, " ").trim())
    .filter((l) => l && l.toUpperCase() !== t.toUpperCase());
  const ehMomento = (l) => /^(canto|salmo|aclama|hino|ato |santo|cordeiro|pai[- ]nosso|am[eé]m|ora[cç][aã]o|refr[aã]o|ant[ií]fona|doxologia|sequ[eê]ncia|m[uú]sica (de|para)|kyrie|gl[oó]ria)/i.test(l);
  const linhaMomento = info.find(ehMomento) ?? "";
  const iMomento = info.indexOf(linhaMomento);
  // "CANTO DE COMUNHÃO PARA O 2º DOMINGO..." -> momento "Canto de comunhão" e para "O 2º domingo..."
  const [antes, ...depois] = linhaMomento.split(/\s+PARA\b\s*/i);
  const frase = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "");
  const m = frase(antes.replace(/[:.\s]+$/, "").replace(/\s+(d[oa]s?|de|n[oa]s?|em)$/i, ""));
  let para = depois.join(" para ").trim();
  if (!para && iMomento >= 0 && info[iMomento + 1] && !/:/.test(info[iMomento + 1])) para = info[iMomento + 1];
  const cr = info.filter((l, i) => i !== iMomento && l !== para && /^[A-ZÀ-Ú ]{3,25}:/.test(l));
  const musica = { s: slug, t, m, yt: [...new Set(yt)], linhas };
  if (para) musica.para = frase(para);
  if (cr.length) musica.cr = cr;
  return musica;
}

function lerCelebracao(html) {
  const t = semTags(html.match(/<h2 class="page-title">([\s\S]*?)<\/h2>/i)?.[1] ?? "").trim();
  const data = semTags(html.match(/<h2 class="page-title">[\s\S]*?<\/h2>\s*<h3>([\s\S]*?)<\/h3>/i)?.[1] ?? "").trim();
  const ini = html.indexOf('sugestoes-para" id="accorside1"');
  const corpo = ini >= 0 ? html.slice(ini) : html;
  const secoes = [];
  const re = /accordion-toggle[^>]*>([\s\S]*?)<\/a>\s*<\/div>\s*<div[^>]*accordion-body[^>]*>([\s\S]*?)(?=<div class="accordion-heading|<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*<div class="col-sm-4)/g;
  for (const m of corpo.matchAll(re)) {
    const n = semTags(m[1]).replace(/\s+/g, " ").trim().replace(/\s*-\s*Sugest(?:ões|ão) de (?:Músicas|melodia):?\s*$/i, "").trim();
    const bloco = m[2];
    const musicas = [...bloco.matchAll(/href="\/musica\/([^"/]+)\/?"[^>]*>([\s\S]*?)<\/a>/g)].map((x) => [x[1], semTags(x[2]).replace(/\s+/g, " ").trim()]);
    const textoHtml = bloco.match(/class="text-content">([\s\S]*?)<\/div>/i)?.[1];
    const texto = textoHtml ? semTags(textoHtml.replace(/<br\s*\/?>/gi, "\n")).replace(/[ \t]+/g, " ").trim() : undefined;
    if (n) secoes.push(texto ? { n, texto, musicas } : { n, musicas });
  }
  return { t, data, secoes };
}

async function emLotes(itens, fn, rotulo) {
  let feitos = 0;
  let i = 0;
  const trabalhador = async () => {
    while (i < itens.length) {
      const item = itens[i++];
      let baixou = false;
      try {
        baixou = (await fn(item)) !== false;
      } catch (e) {
        console.error(`  falhou: ${item} (${e.message})`);
      }
      feitos++;
      if (feitos % 200 === 0 || feitos === itens.length) console.log(`  ${rotulo}: ${feitos}/${itens.length}`);
      if (baixou) await dormir(PAUSA_MS); // só espera entre downloads de verdade
    }
  };
  await Promise.all(Array.from({ length: PARALELO }, trabalhador));
}

const CACHE = "dados/musicas-m"; // uma por música, fora do site (não vai no deploy)
await mkdir(CACHE, { recursive: true });
await mkdir(`${OUT}/p`, { recursive: true });
await mkdir(`${OUT}/dias`, { recursive: true });

// 1) Calendário e celebrações
console.log("Calendário…");
const datas = JSON.parse(await baixar(`${BASE}/datas.json`));
// O datas.json só traz alguns meses: guarda os dias que já vieram antes, para o calendário poder voltar no tempo.
const calendario = existsSync(`${OUT}/calendario.json`) ? JSON.parse(await readFile(`${OUT}/calendario.json`, "utf8")) : {};
for (const [data, v] of Object.entries(datas)) calendario[data] = { t: v.title, s: v.url.replace(/^\/sugestoes-para\//, "").replace(/\/$/, ""), d: v.destaque ? 1 : 0 };
await writeFile(`${OUT}/calendario.json`, JSON.stringify(calendario));
const mapa = await baixar(`${BASE}/sitemap.xml`);
// Todas as celebrações do site (qualquer ano): o calendário calcula a de cada data em src/components/musicas/liturgia-calc.ts.
const todasCelebracoes = [...mapa.matchAll(/<loc>https:\/\/musicasparamissa\.com\.br\/sugestoes-para\/([^<\/]+)\/?<\/loc>/g)].map((m) => m[1]);
const slugsDias = [...new Set([...Object.values(calendario).map((c) => c.s), ...todasCelebracoes])];
await emLotes(
  slugsDias,
  async (slug) => {
    const arq = `${OUT}/dias/${slug}.json`;
    if (!TUDO && existsSync(arq)) return false;
    const html = await baixar(`${BASE}/sugestoes-para/${slug}/`);
    if (html) await writeFile(arq, JSON.stringify(lerCelebracao(html)));
  },
  "celebrações",
);
// Títulos das celebrações com sugestões, para o calendário saber quais existem
const celebracoes = {};
for (const slug of slugsDias) {
  const arq = `${OUT}/dias/${slug}.json`;
  if (!existsSync(arq)) continue;
  const c = JSON.parse(await readFile(arq, "utf8"));
  if (c.t && c.secoes?.length) celebracoes[slug] = c.t;
}
await writeFile(`${OUT}/celebracoes.json`, JSON.stringify(celebracoes));

// 2) Músicas (todas as do mapa do site)
console.log("Músicas…");
const slugs = [...new Set([...mapa.matchAll(/<loc>https:\/\/musicasparamissa\.com\.br\/musica\/([^<\/]+)\/?<\/loc>/g)].map((m) => m[1]))];
console.log(`  ${slugs.length} músicas no mapa do site`);
await emLotes(
  slugs,
  async (slug) => {
    const arq = `${CACHE}/${slug}.json`;
    if (!TUDO && existsSync(arq)) return false;
    const html = await baixar(`${BASE}/musica/${slug}/`);
    if (html) await writeFile(arq, JSON.stringify(lerMusica(slug, html)));
  },
  "músicas",
);

// 3) Índice para a busca
const indice = [];
const pacotes = {};
for (const slug of slugs) {
  const arq = `${CACHE}/${slug}.json`;
  if (!existsSync(arq)) continue;
  const m = JSON.parse(await readFile(arq, "utf8"));
  indice.push({ s: m.s, t: m.t, m: m.m, v: m.yt.length ? 1 : 0 });
  (pacotes[pacoteDe(m.s)] ??= {})[m.s] = m;
}
// 4) Pacotes: as músicas vão em 256 arquivos (o plano gratuito da Vercel limita a quantidade de arquivos por dia)
for (const [n, conteudo] of Object.entries(pacotes)) await writeFile(`${OUT}/p/${n}.json`, JSON.stringify(conteudo));
indice.sort((a, b) => a.t.localeCompare(b.t, "pt-BR"));
await writeFile(`${OUT}/indice.json`, JSON.stringify(indice));
console.log(`Pronto: ${indice.length} músicas, ${slugsDias.length} celebrações.`);
