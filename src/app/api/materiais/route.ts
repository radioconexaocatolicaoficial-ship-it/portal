import { del } from "@vercel/blob";
import { connection } from "next/server";
import { armazenamentoAtivo, idDoYoutube, lerMateriais, type Material, salvarMateriais, senhaConfere } from "@/lib/materiais";

/**
 * Materiais da paróquia (Espaço Litúrgico).
 * GET: lista pública. POST: adicionar ou remover (precisa da senha da equipe).
 */
export async function GET() {
  await connection(); // sempre a lista atual, nunca a do momento do build
  if (!armazenamentoAtivo()) return Response.json({ ativo: false, itens: [] });
  try {
    const itens = await lerMateriais();
    return Response.json({ ativo: true, itens }, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } });
  } catch {
    return Response.json({ ativo: true, itens: [], erro: true });
  }
}

const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  if (!armazenamentoAtivo()) return Response.json({ ok: false, erro: "O envio de materiais ainda não foi ativado." }, { status: 503 });
  const corpo = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!corpo || !senhaConfere(corpo.senha)) return Response.json({ ok: false, erro: "Senha incorreta." }, { status: 401 });

  const itens = await lerMateriais();

  if (corpo.acao === "conferir") return Response.json({ ok: true });

  if (corpo.acao === "remover") {
    const id = texto(corpo.id, 64);
    const alvo = itens.find((i) => i.id === id);
    if (!alvo) return Response.json({ ok: false, erro: "Material não encontrado." }, { status: 404 });
    if (alvo.tipo === "arquivo" && alvo.url) await del(alvo.url).catch(() => {});
    await salvarMateriais(itens.filter((i) => i.id !== id));
    return Response.json({ ok: true });
  }

  const tipo = corpo.tipo;
  const titulo = texto(corpo.titulo, 140);
  if (!titulo) return Response.json({ ok: false, erro: "Dê um título ao material." }, { status: 400 });
  const novo: Material = { id: crypto.randomUUID(), tipo: "arquivo", titulo, descricao: texto(corpo.descricao, 600) || undefined, criado: new Date().toISOString() };

  if (tipo === "video") {
    const url = texto(corpo.url, 300);
    if (!idDoYoutube(url)) return Response.json({ ok: false, erro: "Cole o link de um vídeo do YouTube." }, { status: 400 });
    Object.assign(novo, { tipo: "video", url });
  } else if (tipo === "arquivo") {
    const url = texto(corpo.url, 500);
    // Só arquivos do nosso próprio armazenamento (enviados pela rota /api/materiais/upload)
    if (!/^https:\/\/[\w-]+\.public\.blob\.vercel-storage\.com\/espaco-liturgico\//.test(url)) {
      return Response.json({ ok: false, erro: "Envie o arquivo de novo." }, { status: 400 });
    }
    Object.assign(novo, { tipo: "arquivo", url, nome: texto(corpo.nome, 200) || undefined });
  } else if (tipo === "comentario") {
    const data = texto(corpo.data, 10);
    const conteudo = texto(corpo.texto, 8000);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return Response.json({ ok: false, erro: "Escolha o dia da missa." }, { status: 400 });
    if (!conteudo) return Response.json({ ok: false, erro: "Escreva o comentário." }, { status: 400 });
    Object.assign(novo, { tipo: "comentario", data, texto: conteudo });
  } else {
    return Response.json({ ok: false, erro: "Tipo de material inválido." }, { status: 400 });
  }

  await salvarMateriais([novo, ...itens]);
  return Response.json({ ok: true, item: novo });
}
