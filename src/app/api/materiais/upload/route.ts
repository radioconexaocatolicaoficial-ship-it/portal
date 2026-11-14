import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { armazenamentoAtivo, senhaConfere } from "@/lib/materiais";

/**
 * Autoriza o envio direto de um arquivo do navegador para o Vercel Blob (formações da paróquia).
 * O navegador manda a senha da equipe em clientPayload; sem ela, nenhum envio é liberado.
 */
const TIPOS = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "image/jpeg",
  "image/png",
  "image/webp",
  "audio/mpeg",
  "audio/mp4",
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

export async function POST(req: Request) {
  if (!armazenamentoAtivo()) return Response.json({ error: "O envio de materiais ainda não foi ativado." }, { status: 503 });
  const body = (await req.json()) as HandleUploadBody;
  try {
    const resposta = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const { senha } = JSON.parse(clientPayload ?? "{}") as { senha?: string };
        if (!senhaConfere(senha)) throw new Error("Senha incorreta.");
        if (!pathname.startsWith("espaco-liturgico/formacoes/")) throw new Error("Caminho inválido.");
        return { allowedContentTypes: TIPOS, maximumSizeInBytes: 200 * 1024 * 1024, addRandomSuffix: true };
      },
    });
    return Response.json(resposta);
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Falha no envio." }, { status: 400 });
  }
}
