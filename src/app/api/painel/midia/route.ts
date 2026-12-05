import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";
import { COOKIE, pastaArquivos, sessaoValida } from "@/lib/baixada-dados";

const IMAGEM = /\.(jpe?g|png|webp|gif)$/i;
const VIDEO = /\.(mp4|webm|mov|m4v)$/i;

/** Biblioteca de mídia do painel: os arquivos já enviados (fotos e vídeos), do mais novo ao mais antigo. */
export async function GET(request: NextRequest) {
  if (!(await sessaoValida(request.cookies.get(COOKIE)?.value))) {
    return Response.json({ erro: "Entre com a senha do painel." }, { status: 401 });
  }
  const pasta = pastaArquivos();
  const nomes = await readdir(pasta).catch(() => [] as string[]);
  const itens = await Promise.all(
    nomes
      .filter((n) => IMAGEM.test(n) || VIDEO.test(n))
      .map(async (n) => {
        const s = await stat(path.join(pasta, n)).catch(() => null);
        return s && { url: `/api/baixada/arquivo/${n}`, nome: n.replace(/^[a-z0-9]+-[a-z0-9]+-/i, ""), tipo: IMAGEM.test(n) ? "imagem" : "video", tamanho: s.size, em: s.mtimeMs };
      }),
  );
  const lista = itens.filter((i) => i !== null).sort((a, b) => b.em - a.em).slice(0, 300);
  return Response.json({ midia: lista }, { headers: { "Cache-Control": "no-store" } });
}
