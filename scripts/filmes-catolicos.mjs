// Lê a pasta filmes-catolicos/ e gera src/lib/filmes-catolicos.json para o catálogo "Filmes da fé".
// Roda sozinho antes de cada build (npm run build) e do modo de desenvolvimento (npm run dev).
//
// Cada filme é um arquivo na pasta:
//   - um atalho de internet (.url), criado ao arrastar o link do YouTube do navegador para a pasta;
//     o nome do arquivo vira o título do filme;
//   - ou um arquivo de texto (.txt) com linhas "campo: valor":
//       titulo, youtube (ou link), ano, tema, formato, direcao, sinopse
// Arquivos que começam com "LEIA-ME" são ignorados. A ordem no site segue o nome dos arquivos.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const PASTA = "filmes-catolicos";
const SAIDA = "src/lib/filmes-catolicos.json";
const TEMAS = ["Jesus", "Maria", "Apóstolos", "Santos", "Igreja"];
const FORMATOS = ["Filme", "Série", "Minissérie", "Animação", "Documentário"];

const idDoYoutube = (url = "") =>
  url.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/)?.[1] ?? null;

const lerTexto = (arq) => readFileSync(arq, "utf8").replace(/^﻿/, "");

/** "Campo: valor" -> { campo: valor } (sem acento e em minúsculas no nome do campo) */
function campos(texto) {
  const out = {};
  for (const linha of texto.split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Za-zÀ-ÿ]+)\s*[:=]\s*(.+?)\s*$/);
    if (m) out[m[1].normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()] = m[2];
  }
  return out;
}

const escolher = (valor, lista, padrao) => lista.find((x) => x.toLowerCase() === String(valor ?? "").trim().toLowerCase()) ?? padrao;
const slug = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

if (!existsSync(PASTA)) mkdirSync(PASTA, { recursive: true });
const filmes = [];
const avisos = [];

for (const nome of readdirSync(PASTA).sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true }))) {
  if (/^leia-me/i.test(nome) || nome.startsWith(".")) continue;
  const arq = path.join(PASTA, nome);
  const ext = path.extname(nome).toLowerCase();
  const base = path.basename(nome, path.extname(nome)).replace(/^\d+[\s._-]+/, ""); // "01 - Título" -> "Título"
  let c = {};
  if (ext === ".url") c = { youtube: lerTexto(arq).match(/^URL=(.+)$/m)?.[1]?.trim() };
  else if (ext === ".txt" || ext === ".md") {
    const t = lerTexto(arq);
    c = campos(t);
    // Um .txt só com o link também vale
    if (!c.youtube && !c.link) c.youtube = t.match(/https?:\/\/\S+/)?.[0];
  } else {
    avisos.push(`${nome}: tipo de arquivo não usado (coloque o link do YouTube num .txt ou arraste o link para a pasta)`);
    continue;
  }
  const yt = idDoYoutube(c.youtube ?? c.link ?? c.url);
  if (!yt) {
    avisos.push(`${nome}: não achei um link do YouTube`);
    continue;
  }
  const titulo = (c.titulo ?? base).trim();
  filmes.push({
    id: `${slug(titulo)}-${yt}`,
    titulo,
    ano: (c.ano ?? "").trim(),
    direcao: (c.direcao ?? "").trim(),
    formato: escolher(c.formato, FORMATOS, "Filme"),
    tema: escolher(c.tema, TEMAS, "Jesus"),
    sinopse: (c.sinopse ?? "").trim(),
    yt,
    canal: (c.canal ?? "").trim(),
  });
}

writeFileSync(SAIDA, JSON.stringify(filmes, null, 2) + "\n");
console.log(`Filmes da fé: ${filmes.length} filme(s) na pasta ${PASTA}/`);
for (const a of avisos) console.warn(`  aviso: ${a}`);
