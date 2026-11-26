"use client";

import { upload } from "@vercel/blob/client";
import { useEffect, useState } from "react";
import { Janela } from "@/components/InfoModais";
import { type Bloco, DuasColunas } from "./DuasColunas";
import { VideoYoutube } from "./Formacao";

/**
 * Materiais da paróquia: formações próprias (arquivos e vídeos) e comentários das missas.
 * Todos veem; só a equipe, com a senha, envia e remove.
 */
export type Material = {
  id: string;
  tipo: "arquivo" | "video" | "comentario";
  titulo: string;
  descricao?: string;
  url?: string;
  nome?: string;
  data?: string;
  texto?: string;
  criado: string;
};
type Lista = { ativo: boolean | null; itens: Material[] };

let pedido: Promise<Lista> | null = null;
const ouvintes = new Set<(l: Lista) => void>();
function recarregar() {
  pedido = fetch("/api/materiais", { cache: "no-store" })
    .then((r) => (r.ok ? (r.json() as Promise<Lista>) : { ativo: false, itens: [] }))
    .catch(() => ({ ativo: false, itens: [] }));
  pedido.then((l) => ouvintes.forEach((f) => f(l)));
  return pedido;
}

/** Lista dos materiais (uma busca só, compartilhada entre as abas). */
export function useMateriais(): Lista {
  const [lista, setLista] = useState<Lista>({ ativo: null, itens: [] });
  useEffect(() => {
    ouvintes.add(setLista);
    (pedido ?? recarregar()).then(setLista);
    return () => {
      ouvintes.delete(setLista);
    };
  }, []);
  return lista;
}

const idYoutube = (url = "") => url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/)?.[1] ?? null;
const dataBr = (iso = "") => iso.split("-").reverse().join("/");

const extensao = (m: Material) => (m.nome ?? m.url ?? "").split("?")[0].split(".").pop()?.toLowerCase() ?? "";

/** Arquivo da paróquia aberto numa janela do portal: PDF e imagem aparecem ali; os outros formatos, para baixar. */
function JanelaArquivo({ arquivo, onFechar }: { arquivo: Material | null; onFechar: () => void }) {
  const ext = arquivo ? extensao(arquivo) : "";
  return (
    <Janela aberta={Boolean(arquivo)} onFechar={onFechar} titulo={arquivo?.titulo ?? "Arquivo"} subtitulo={arquivo?.nome} className="el-janela">
      {arquivo?.url &&
        (ext === "pdf" ? (
          <iframe className="el-arquivo-ver" src={arquivo.url} title={arquivo.titulo} />
        ) : /^(png|jpe?g|webp|gif)$/.test(ext) ? (
          <img className="el-arquivo-img" src={arquivo.url} alt={arquivo.titulo} />
        ) : (
          <p className="el-card-texto">Este tipo de arquivo não pode ser mostrado aqui. Baixe para abrir no seu aparelho.</p>
        ))}
      {arquivo?.descricao && <p className="mt-3 text-[0.95rem] text-[var(--tinta-2)]">{arquivo.descricao}</p>}
      {arquivo?.url && (
        <a className="btn btn-soft mt-4" href={arquivo.url} download={arquivo.nome ?? true}>
          Baixar o arquivo
        </a>
      )}
    </Janela>
  );
}

export function Paroquia({ antes = [] }: { antes?: Bloco[] }) {
  const { ativo, itens } = useMateriais();
  // A aba só é montada no navegador (depois de escolhida), então dá para ler a sessão direto
  const [senha, setSenha] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem("cc-equipe-liturgia");
    } catch {
      return null; // sem armazenamento: pede a senha de novo
    }
  });
  const [arquivo, setArquivo] = useState<Material | null>(null);
  const formacoes = itens.filter((m) => m.tipo !== "comentario");
  const comentarios = itens.filter((m) => m.tipo === "comentario").sort((a, b) => (b.data ?? "").localeCompare(a.data ?? ""));


  const remover = async (id: string) => {
    if (!senha || !confirm("Remover este material?")) return;
    await fetch("/api/materiais", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ senha, acao: "remover", id }) });
    recarregar();
  };

  const conteudo = (
    <div className="el-paroquia el-bloco">
      <JanelaArquivo arquivo={arquivo} onFechar={() => setArquivo(null)} />
      <section aria-labelledby="t-form-par">
        <h2 id="t-form-par" className="headline text-[1.5rem] font-extrabold">
          Formações da paróquia
        </h2>
        {ativo === null ? (
          <p className="mt-2 text-[var(--tinta-2)]" role="status">
            Carregando…
          </p>
        ) : !formacoes.length ? (
          <p className="mt-2 text-[var(--tinta-2)]">
            {ativo ? "Ainda não há formações enviadas. A equipe de liturgia pode enviar arquivos e vídeos logo abaixo." : "Os arquivos e vídeos de formação da paróquia vão aparecer aqui."}
          </p>
        ) : (
          <ul className="el-materiais">
            {formacoes.map((m) => {
              const yt = m.tipo === "video" ? idYoutube(m.url) : null;
              return (
                <li key={m.id} className="el-material">
                  {yt ? (
                    <VideoYoutube video={{ id: yt, titulo: m.titulo, canal: "Formação da paróquia" }} />
                  ) : (
                    <button type="button" onClick={() => setArquivo(m)} className="el-arquivo">
                      <span className="el-arquivo-tipo" aria-hidden="true">
                        {(m.nome ?? m.url ?? "").split(".").pop()?.slice(0, 4).toUpperCase()}
                      </span>
                      <span>
                        <strong>{m.titulo}</strong>
                        <span className="block text-sm text-[var(--tinta-2)]">Abrir arquivo{m.nome ? `: ${m.nome}` : ""}</span>
                      </span>
                    </button>
                  )}
                  {m.descricao && <p className="mt-2 text-[0.95rem] text-[var(--tinta-2)]">{m.descricao}</p>}
                  {senha && (
                    <button type="button" className="el-remover" onClick={() => remover(m.id)}>
                      Remover
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {comentarios.length > 0 && (
        <section className="mt-10" aria-labelledby="t-coment-par">
          <h2 id="t-coment-par" className="headline text-[1.5rem] font-extrabold">
            Comentários das missas
          </h2>
          <ul className="mt-3 space-y-3">
            {comentarios.map((c) => (
              <li key={c.id} className="el-bloco">
                <p className="text-sm font-bold text-[var(--acento)]">Missa de {dataBr(c.data)}</p>
                <h3 className="font-bold">{c.titulo}</h3>
                <p className="mt-1 whitespace-pre-line">{c.texto}</p>
                {senha && (
                  <button type="button" className="el-remover" onClick={() => remover(c.id)}>
                    Remover
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <AreaDaEquipe
        ativo={ativo}
        senha={senha}
        onEntrar={(s) => {
          setSenha(s);
          try {
            sessionStorage.setItem("cc-equipe-liturgia", s);
          } catch {}
        }}
        onSair={() => {
          setSenha(null);
          try {
            sessionStorage.removeItem("cc-equipe-liturgia");
          } catch {}
        }}
      />
    </div>
  );
  return <DuasColunas blocos={[...antes, { chave: "paroquia", conteudo }]} />;
}

function AreaDaEquipe({ ativo, senha, onEntrar, onSair }: { ativo: boolean | null; senha: string | null; onEntrar: (s: string) => void; onSair: () => void }) {
  const [tentativa, setTentativa] = useState("");
  const [tipo, setTipo] = useState<"arquivo" | "video" | "comentario">("arquivo");
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [enviando, setEnviando] = useState<number | null>(null);

  if (ativo === false) {
    return (
      <section className="el-equipe" aria-labelledby="t-equipe">
        <h2 id="t-equipe" className="headline text-[1.35rem] font-extrabold">
          Área da equipe de liturgia
        </h2>
        <p className="mt-2 text-[var(--tinta-2)]">O envio de materiais ainda não foi ativado no portal.</p>
      </section>
    );
  }
  if (ativo === null) return null;

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    const r = await fetch("/api/materiais", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ senha: tentativa, acao: "conferir" }) });
    if (r.ok) onEntrar(tentativa);
    else setStatus({ ok: false, msg: "Senha incorreta." });
  };

  const enviar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!senha) return;
    const form = e.currentTarget;
    const f = new FormData(form);
    const corpo: Record<string, unknown> = { senha, tipo, titulo: f.get("titulo"), descricao: f.get("descricao") };
    setStatus(null);
    try {
      if (tipo === "arquivo") {
        const arquivo = f.get("arquivo");
        if (!(arquivo instanceof File) || !arquivo.size) throw new Error("Escolha um arquivo.");
        setEnviando(0);
        const nome = arquivo.name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w.-]+/g, "-");
        const blob = await upload(`espaco-liturgico/formacoes/${nome}`, arquivo, {
          access: "public",
          handleUploadUrl: "/api/materiais/upload",
          clientPayload: JSON.stringify({ senha }),
          multipart: arquivo.size > 20 * 1024 * 1024,
          onUploadProgress: (p) => setEnviando(Math.round(p.percentage)),
        });
        Object.assign(corpo, { url: blob.url, nome: arquivo.name });
      } else if (tipo === "video") {
        corpo.url = f.get("url");
      } else {
        Object.assign(corpo, { data: f.get("data"), texto: f.get("texto") });
      }
      const r = await fetch("/api/materiais", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
      const j = (await r.json()) as { ok: boolean; erro?: string };
      if (!j.ok) throw new Error(j.erro ?? "Não foi possível salvar.");
      form.reset();
      setStatus({ ok: true, msg: "Material publicado." });
      recarregar();
    } catch (err) {
      setStatus({ ok: false, msg: err instanceof Error ? err.message : "Não foi possível enviar." });
    } finally {
      setEnviando(null);
    }
  };

  return (
    <section className="el-equipe" aria-labelledby="t-equipe">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="t-equipe" className="headline text-[1.35rem] font-extrabold">
          Área da equipe de liturgia
        </h2>
        {senha && (
          <button type="button" className="el-remover" onClick={onSair}>
            Sair
          </button>
        )}
      </div>

      {!senha ? (
        <form onSubmit={entrar} className="mt-3 flex flex-wrap items-end gap-2">
          <label className="el-campo min-w-0 flex-1">
            <span>Senha da equipe</span>
            <input type="password" value={tentativa} onChange={(e) => setTentativa(e.target.value)} autoComplete="current-password" required />
          </label>
          <button type="submit" className="pill-btn pill-gold">
            Entrar
          </button>
        </form>
      ) : (
        <form onSubmit={enviar} className="mt-3 grid gap-3">
          <div className="mp-grupo w-fit" role="radiogroup" aria-label="O que enviar">
            {(
              [
                ["arquivo", "Arquivo"],
                ["video", "Vídeo do YouTube"],
                ["comentario", "Comentário da missa"],
              ] as const
            ).map(([v, nome]) => (
              <button key={v} type="button" role="radio" aria-checked={tipo === v} className="mp-opcao" onClick={() => setTipo(v)}>
                {nome}
              </button>
            ))}
          </div>
          <label className="el-campo">
            <span>Título</span>
            <input name="titulo" required maxLength={140} placeholder={tipo === "comentario" ? "Comentário inicial" : "Encontro de formação de leitores"} />
          </label>
          {tipo === "arquivo" && (
            <label className="el-campo">
              <span>Arquivo (PDF, Word, PowerPoint, imagem, áudio ou vídeo, até 200 MB)</span>
              <input name="arquivo" type="file" required accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.mp3,.m4a,.mp4,.webm,.mov" />
            </label>
          )}
          {tipo === "video" && (
            <label className="el-campo">
              <span>Link do vídeo no YouTube</span>
              <input name="url" type="url" required placeholder="https://www.youtube.com/watch?v=…" />
            </label>
          )}
          {tipo === "comentario" && (
            <>
              <label className="el-campo">
                <span>Dia da missa</span>
                <input name="data" type="date" required />
              </label>
              <label className="el-campo">
                <span>Texto do comentário</span>
                <textarea name="texto" required rows={6} maxLength={8000} />
              </label>
            </>
          )}
          {tipo !== "comentario" && (
            <label className="el-campo">
              <span>Descrição (opcional)</span>
              <textarea name="descricao" rows={2} maxLength={600} />
            </label>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className="pill-btn pill-gold" disabled={enviando !== null}>
              {enviando !== null ? `Enviando… ${enviando}%` : "Publicar"}
            </button>
          </div>
        </form>
      )}
      {status && (
        <p className={`mt-3 font-semibold ${status.ok ? "text-[var(--lit)]" : "text-[var(--vivo)]"}`} role="status">
          {status.msg}
        </p>
      )}
    </section>
  );
}
