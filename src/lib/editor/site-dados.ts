import "server-only";
import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import { pastaDados } from "../baixada-dados";
import { comPadrao, limparSite, type Site } from "./tipos";

/**
 * Conteúdo do portal editado no painel (/admin): seções da página inicial e menu.
 * Fica em site.json na pasta de dados do servidor (a mesma da programação, que sobrevive às publicações).
 * Sem arquivo salvo, vale o conteúdo padrão de tipos.ts (o portal como era antes do painel).
 */
export const TAG_SITE = "site-editor";
const arquivo = () => path.join(pastaDados(), "site.json");
const arquivoRascunho = () => path.join(pastaDados(), "site-rascunho.json");

async function lerArquivo(): Promise<Site | null> {
  try {
    const bruto = JSON.parse(await readFile(arquivo(), "utf-8"));
    return { ...limparSite(bruto), atualizado: typeof bruto?.atualizado === "string" ? bruto.atualizado : undefined };
  } catch {
    return null;
  }
}

/** Conteúdo em vigor (com cache; ao publicar no painel o cache é trocado na hora). */
export async function lerSite(): Promise<Site> {
  "use cache";
  cacheTag(TAG_SITE);
  cacheLife({ stale: 30, revalidate: 300, expire: 86_400 });
  return comPadrao(await lerArquivo());
}

/** Grava (arquivo temporário e troca de nome: nunca fica pela metade) e invalida o cache. */
export async function salvarSite(bruto: unknown): Promise<Site> {
  const limpo = limparSite(bruto);
  if (!limpo.secoes.length) throw new Error("A página precisa de ao menos uma seção.");
  const site: Site = { ...limpo, atualizado: new Date().toISOString() };
  const tmp = `${arquivo()}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(site, null, 1));
  await rename(tmp, arquivo());
  revalidateTag(TAG_SITE, { expire: 0 });
  return comPadrao(site);
}

/** Rascunho do painel (o que está sendo editado e ainda não foi publicado), só para a prévia /admin/previa. */
export async function lerRascunho(): Promise<Site | null> {
  try {
    return comPadrao(limparSite(JSON.parse(await readFile(arquivoRascunho(), "utf-8"))));
  } catch {
    return null;
  }
}

export async function salvarRascunho(bruto: unknown): Promise<void> {
  const tmp = `${arquivoRascunho()}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(limparSite(bruto)));
  await rename(tmp, arquivoRascunho());
}
