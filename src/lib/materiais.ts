import "server-only";
import { timingSafeEqual } from "node:crypto";
import { list, put } from "@vercel/blob";

/**
 * Materiais da paróquia no Espaço Litúrgico: formações próprias (arquivos e vídeos) e comentários da missa.
 * Ficam no Vercel Blob: os arquivos enviados e um índice em JSON. Quem envia precisa da senha
 * ESPACO_LITURGICO_SENHA (variável de ambiente na Vercel).
 */
export type Material = {
  id: string;
  tipo: "arquivo" | "video" | "comentario";
  titulo: string;
  descricao?: string;
  /** Arquivo enviado (Blob) ou link do vídeo (YouTube) */
  url?: string;
  nome?: string;
  /** Para comentários: o dia da missa ("aaaa-mm-dd") e o texto */
  data?: string;
  texto?: string;
  criado: string;
};

const INDICE = "espaco-liturgico/indice.json";

export const armazenamentoAtivo = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN) && Boolean(process.env.ESPACO_LITURGICO_SENHA);

export function senhaConfere(senha: unknown) {
  const certa = process.env.ESPACO_LITURGICO_SENHA;
  if (!certa || typeof senha !== "string") return false;
  const a = Buffer.from(senha);
  const b = Buffer.from(certa);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function lerMateriais(): Promise<Material[]> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return [];
  const { blobs } = await list({ prefix: INDICE, limit: 1 });
  const blob = blobs.find((b) => b.pathname === INDICE);
  if (!blob) return [];
  const res = await fetch(`${blob.url}?v=${blob.uploadedAt.getTime()}`, { cache: "no-store" });
  return res.ok ? ((await res.json()) as Material[]) : [];
}

export async function salvarMateriais(itens: Material[]) {
  await put(INDICE, JSON.stringify(itens), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

/** Aceita só links do YouTube (vídeo normal, curto ou shorts) e devolve o id do vídeo. */
export function idDoYoutube(url: string) {
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/);
  return m?.[1] ?? null;
}
