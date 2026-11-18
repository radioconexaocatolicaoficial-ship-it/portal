import "server-only";
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { appendFile, readFile, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

/**
 * Conteúdo que a equipe publica na página Baixada Santista (avisos, formulários e enquetes),
 * guardado em disco no próprio servidor. A pasta fica FORA da pasta do portal, para não ser apagada
 * quando a Hostinger publica uma nova versão. Pode ser trocada pela variável DADOS_DIR.
 */

export type Midia = { url: string; nome: string; tipo: "imagem" | "video" | "pdf" | "arquivo"; tamanho: number };

export type Aviso = {
  id: string;
  titulo: string;
  texto: string;
  midias: Midia[];
  /** Link do YouTube, se preferir em vez de subir o vídeo */
  youtube?: string;
  /** Links para as redes (post, vídeo, perfil ou conversa) */
  redes?: Redes;
  data: string;
  publicado: boolean;
  destaque?: boolean;
};

export type Redes = { instagram?: string; facebook?: string; tiktok?: string; whatsapp?: string };

export type Campo = {
  id: string;
  rotulo: string;
  tipo: "texto" | "textoLongo" | "email" | "telefone" | "escolha" | "data";
  opcoes?: string[];
  obrigatorio: boolean;
};

export type Formulario = { id: string; titulo: string; descricao: string; campos: Campo[]; ativo: boolean; data: string };

export type Enquete = { id: string; pergunta: string; opcoes: { id: string; texto: string; votos: number }[]; ativa: boolean; data: string };

export type DadosBaixada = { avisos: Aviso[]; formularios: Formulario[]; enquetes: Enquete[] };

const VAZIO: DadosBaixada = { avisos: [], formularios: [], enquetes: [] };

function escolherPasta(): string {
  // Na Hostinger cada publicação roda numa pasta nova (…/domains/<site>/hbuilds/versions/<id>/):
  // os dados ficam na pasta do domínio, acima das versões, para sobreviver às publicações.
  const raizDominio = process.cwd().match(/^(.*?)[\\/]hbuilds[\\/]/)?.[1];
  const candidatas = [
    process.env.DADOS_DIR,
    raizDominio && path.join(raizDominio, "conexao-dados"),
    raizDominio ? undefined : path.resolve(process.cwd(), "..", "conexao-dados"),
    path.join(homedir(), "conexao-dados"),
    path.resolve(process.cwd(), ".dados"),
  ].filter(Boolean) as string[];
  for (const p of candidatas) {
    try {
      mkdirSync(path.join(p, "arquivos"), { recursive: true });
      mkdirSync(path.join(p, "respostas"), { recursive: true });
      return p;
    } catch {
      /* sem permissão: tenta a próxima */
    }
  }
  throw new Error("Nenhuma pasta com permissão de escrita para os dados da Baixada Santista");
}

/**
 * Reset da senha pedido pelo responsável: apaga a senha guardada uma única vez (a marca impede repetir),
 * e o painel volta à tela de primeiro acesso. Para um novo reset, troque o identificador.
 */
const RESET_SENHA = "2026-11-18-a";

function aplicarResetUnico(p: string) {
  const marca = path.join(p, `reset-senha-${RESET_SENHA}`);
  if (existsSync(marca)) return;
  try {
    rmSync(path.join(p, "senha.json"), { force: true });
    writeFileSync(marca, new Date().toISOString());
  } catch {
    /* sem permissão: mantém a senha atual */
  }
}

let pasta: string | null = null;
export function pastaDados() {
  if (!pasta) {
    pasta = escolherPasta();
    aplicarResetUnico(pasta);
  }
  return pasta;
}
export const pastaArquivos = () => path.join(pastaDados(), "arquivos");
const arquivoDados = () => path.join(pastaDados(), "baixada.json");

export async function lerDados(): Promise<DadosBaixada> {
  try {
    return { ...VAZIO, ...JSON.parse(await readFile(arquivoDados(), "utf-8")) };
  } catch {
    return structuredClone(VAZIO);
  }
}

// Grava num arquivo temporário e troca de nome: nunca deixa o JSON pela metade.
let fila: Promise<unknown> = Promise.resolve();
export function salvarDados(mudar: (d: DadosBaixada) => void | Promise<void>): Promise<DadosBaixada> {
  const tarefa = fila.then(async () => {
    const d = await lerDados();
    await mudar(d);
    const tmp = `${arquivoDados()}.${process.pid}.tmp`;
    await writeFile(tmp, JSON.stringify(d, null, 1));
    await rename(tmp, arquivoDados());
    return d;
  });
  fila = tarefa.catch(() => {});
  return tarefa;
}

export const novoId = () => randomBytes(6).toString("hex");

/** Respostas de um formulário: uma linha JSON por resposta. */
export async function guardarResposta(formId: string, resposta: Record<string, string>) {
  const linha = JSON.stringify({ em: new Date().toISOString(), ...resposta }) + "\n";
  await appendFile(path.join(pastaDados(), "respostas", `${formId.replace(/[^\w-]/g, "")}.jsonl`), linha);
}
export async function lerRespostas(formId: string): Promise<Record<string, string>[]> {
  try {
    const txt = await readFile(path.join(pastaDados(), "respostas", `${formId.replace(/[^\w-]/g, "")}.jsonl`), "utf-8");
    return txt
      .split("\n")
      .filter(Boolean)
      .map((l) => JSON.parse(l));
  } catch {
    return [];
  }
}

/* ---------- Senha do painel e sessão ---------- */

const arquivoSenha = () => path.join(pastaDados(), "senha.json");

export function senhaDefinida() {
  return Boolean(process.env.ADMIN_SENHA) || existsSync(arquivoSenha());
}

export async function definirSenha(senha: string) {
  const sal = randomBytes(16).toString("hex");
  const hash = scryptSync(senha, sal, 64).toString("hex");
  await writeFile(arquivoSenha(), JSON.stringify({ sal, hash, segredo: randomBytes(32).toString("hex") }));
}

async function lerSenha(): Promise<{ sal: string; hash: string; segredo: string } | null> {
  try {
    return JSON.parse(await readFile(arquivoSenha(), "utf-8"));
  } catch {
    return null;
  }
}

export async function conferirSenha(senha: string) {
  if (process.env.ADMIN_SENHA) {
    const a = createHash("sha256").update(senha).digest();
    const b = createHash("sha256").update(process.env.ADMIN_SENHA).digest();
    return timingSafeEqual(a, b);
  }
  const s = await lerSenha();
  if (!s) return false;
  return timingSafeEqual(Buffer.from(s.hash, "hex"), scryptSync(senha, s.sal, 64));
}

async function segredo() {
  return process.env.ADMIN_SEGREDO ?? (await lerSenha())?.segredo ?? process.env.ADMIN_SENHA ?? "";
}

export const COOKIE = "cc-admin";
const VALIDADE = 1000 * 60 * 60 * 24 * 14;

export async function criarSessao() {
  const ate = Date.now() + VALIDADE;
  const assinatura = createHmac("sha256", await segredo()).update(String(ate)).digest("hex");
  return { valor: `${ate}.${assinatura}`, ate };
}

export async function sessaoValida(valor: string | undefined) {
  if (!valor) return false;
  const [ate, assinatura] = valor.split(".");
  if (!ate || !assinatura || Number(ate) < Date.now()) return false;
  const s = await segredo();
  if (!s) return false;
  const esperado = createHmac("sha256", s).update(ate).digest("hex");
  return esperado.length === assinatura.length && timingSafeEqual(Buffer.from(esperado), Buffer.from(assinatura));
}
