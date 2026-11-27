import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import { pastaDados } from "./baixada-dados";
import { normalizarProgramacao, PROGRAMACAO, type Programa } from "./programacao";

/**
 * Programação da rádio editada no painel (/admin/programacao), guardada em programacao.json na pasta de dados
 * do servidor (a mesma do painel da Baixada Santista, que sobrevive às publicações).
 * Sem arquivo salvo, vale a programação escrita em src/lib/programacao.ts.
 */
export const TAG_PROGRAMACAO = "programacao";
const arquivo = () => path.join(pastaDados(), "programacao.json");

async function lerArquivo(): Promise<Programa[] | null> {
  try {
    const lista = normalizarProgramacao(JSON.parse(await readFile(arquivo(), "utf-8")));
    return lista.length ? lista : null;
  } catch {
    return null;
  }
}

/** Programação em vigor (com cache; ao salvar no painel o cache é trocado na hora). */
export async function lerProgramacao(): Promise<Programa[]> {
  "use cache";
  cacheTag(TAG_PROGRAMACAO);
  cacheLife({ stale: 30, revalidate: 300, expire: 86_400 });
  return (await lerArquivo()) ?? PROGRAMACAO;
}

/** Grava a programação (arquivo temporário e troca de nome: nunca fica pela metade) e invalida o cache. */
export async function salvarProgramacao(lista: unknown): Promise<Programa[]> {
  const limpa = normalizarProgramacao(lista);
  if (!limpa.length) throw new Error("A programação precisa de ao menos um programa válido (dia, horário e nome).");
  const tmp = `${arquivo()}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(limpa, null, 1));
  await rename(tmp, arquivo());
  revalidateTag(TAG_PROGRAMACAO, { expire: 0 });
  return limpa;
}
