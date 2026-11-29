import "server-only";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pastaDados } from "./baixada-dados";
import type { Article } from "./news";

/**
 * Arquivo das notícias já publicadas no portal (pasta de dados, que sobrevive às publicações).
 * As buscas das editorias de assunto devolvem listas diferentes a cada leitura: sem o arquivo, a mesma notícia
 * aparecia, sumia (404) e voltava. Com ele, o endereço continua respondendo por 30 dias desde que a notícia apareceu.
 */
type Guardada = Article & { arquivadaEm: string };

const DIAS = 30;
const MAXIMO = 2000;
const arquivo = () => path.join(pastaDados(), "arquivo-noticias.json");

let memoria: { dados: Record<string, Guardada>; lidoEm: number } | null = null;

function ler(): Record<string, Guardada> {
  if (memoria && Date.now() - memoria.lidoEm < 60_000) return memoria.dados;
  let dados: Record<string, Guardada> = {};
  try {
    dados = JSON.parse(readFileSync(arquivo(), "utf-8")) as Record<string, Guardada>;
  } catch {
    /* ainda sem arquivo */
  }
  memoria = { dados, lidoEm: Date.now() };
  return dados;
}

/** Guarda as notícias novas da lista atual e tira as que passaram de 30 dias no arquivo. Só grava quando muda. */
export function arquivarNoticias(lista: Article[]) {
  try {
    const dados = { ...ler() };
    const agora = new Date().toISOString();
    let mudou = false;
    for (const a of lista) {
      if (dados[a.id]) continue;
      dados[a.id] = { ...a, arquivadaEm: agora };
      mudou = true;
    }
    const limite = new Date(Date.now() - DIAS * 864e5).toISOString();
    const vivas = Object.values(dados)
      .filter((a) => a.arquivadaEm >= limite)
      .sort((a, b) => b.arquivadaEm.localeCompare(a.arquivadaEm))
      .slice(0, MAXIMO);
    if (vivas.length !== Object.keys(dados).length) mudou = true;
    if (!mudou) return;
    const novo = Object.fromEntries(vivas.map((a) => [a.id, a]));
    writeFileSync(arquivo(), JSON.stringify(novo));
    memoria = { dados: novo, lidoEm: Date.now() };
  } catch {
    /* sem disco disponível: segue sem arquivar */
  }
}

/** Notícia que já saiu da lista atual, se ainda estiver no arquivo. */
export function noticiaArquivada(id: string): Article | null {
  const g = ler()[id];
  if (!g) return null;
  const { arquivadaEm: _, ...a } = g;
  return a;
}

/** id -> slug de todas as notícias do arquivo (para o proxy não responder 404). */
export function idsArquivados(): Record<string, string> {
  return Object.fromEntries(Object.values(ler()).map((a) => [a.id, a.slug]));
}
