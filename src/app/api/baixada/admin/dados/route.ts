import { unlink } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";
import { type Aviso, COOKIE, type Enquete, type Formulario, lerDados, novoId, pastaArquivos, salvarDados, sessaoValida } from "@/lib/baixada-dados";

const negado = () => Response.json({ erro: "Entre com a senha do painel." }, { status: 401 });

export async function GET(request: NextRequest) {
  if (!(await sessaoValida(request.cookies.get(COOKIE)?.value))) return negado();
  return Response.json(await lerDados(), { headers: { "Cache-Control": "no-store" } });
}

type Acao =
  | { tipo: "aviso"; item: Aviso }
  | { tipo: "formulario"; item: Formulario }
  | { tipo: "enquete"; item: Enquete }
  | { tipo: "apagar"; colecao: "avisos" | "formularios" | "enquetes"; id: string };

const limpo = (s: unknown, max: number) => String(s ?? "").slice(0, max);

/** Cria, atualiza ou apaga um aviso, formulário ou enquete. */
export async function POST(request: NextRequest) {
  if (!(await sessaoValida(request.cookies.get(COOKIE)?.value))) return negado();
  const acao = (await request.json()) as Acao;
  const agora = new Date().toISOString();

  const dados = await salvarDados(async (d) => {
    if (acao.tipo === "apagar") {
      const lista = d[acao.colecao] as { id: string; midias?: Aviso["midias"] }[];
      const item = lista.find((x) => x.id === acao.id);
      // Apaga do disco os arquivos do aviso removido.
      for (const m of item?.midias ?? []) {
        const nome = path.basename(m.url);
        await unlink(path.join(pastaArquivos(), nome)).catch(() => {});
      }
      (d[acao.colecao] as { id: string }[]) = lista.filter((x) => x.id !== acao.id);
      return;
    }
    if (acao.tipo === "aviso") {
      const a = acao.item;
      const item: Aviso = {
        id: a.id || novoId(),
        titulo: limpo(a.titulo, 200),
        texto: limpo(a.texto, 20000),
        midias: (a.midias ?? []).slice(0, 30),
        youtube: a.youtube ? limpo(a.youtube, 300) : undefined,
        data: a.data || agora,
        publicado: Boolean(a.publicado),
        destaque: Boolean(a.destaque),
      };
      d.avisos = [item, ...d.avisos.filter((x) => x.id !== item.id)].sort((x, y) => y.data.localeCompare(x.data));
    }
    if (acao.tipo === "formulario") {
      const f = acao.item;
      const item: Formulario = {
        id: f.id || novoId(),
        titulo: limpo(f.titulo, 200),
        descricao: limpo(f.descricao, 4000),
        campos: (f.campos ?? []).slice(0, 30).map((c) => ({
          id: c.id || novoId(),
          rotulo: limpo(c.rotulo, 200),
          tipo: c.tipo,
          opcoes: c.tipo === "escolha" ? (c.opcoes ?? []).map((o) => limpo(o, 200)).filter(Boolean).slice(0, 30) : undefined,
          obrigatorio: Boolean(c.obrigatorio),
        })),
        ativo: Boolean(f.ativo),
        data: f.data || agora,
      };
      d.formularios = [item, ...d.formularios.filter((x) => x.id !== item.id)];
    }
    if (acao.tipo === "enquete") {
      const e = acao.item;
      const antiga = d.enquetes.find((x) => x.id === e.id);
      const item: Enquete = {
        id: e.id || novoId(),
        pergunta: limpo(e.pergunta, 300),
        // Mantém os votos já recebidos das opções que continuam.
        opcoes: (e.opcoes ?? []).slice(0, 12).map((o) => ({
          id: o.id || novoId(),
          texto: limpo(o.texto, 200),
          votos: antiga?.opcoes.find((x) => x.id === o.id)?.votos ?? 0,
        })),
        ativa: Boolean(e.ativa),
        data: e.data || agora,
      };
      d.enquetes = [item, ...d.enquetes.filter((x) => x.id !== item.id)];
    }
  });
  return Response.json(dados);
}
