"use client";

import { useCallback, useEffect, useState } from "react";
import type { Aviso, Campo, DadosBaixada, Enquete, Formulario, Midia, Redes } from "@/lib/baixada-dados";

type Aba = "avisos" | "formularios" | "enquetes";
const API = "/api/baixada/admin";

async function post(acao: unknown): Promise<DadosBaixada> {
  const r = await fetch(`${API}/dados`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(acao) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).erro ?? "Não foi possível salvar.");
  return r.json();
}

/** Envia um arquivo com barra de progresso (XHR mostra o andamento do envio). */
function enviarArquivo(arquivo: File, progresso: (p: number) => void): Promise<Midia> {
  return new Promise((ok, falha) => {
    const x = new XMLHttpRequest();
    x.open("PUT", `${API}/upload?nome=${encodeURIComponent(arquivo.name)}`);
    x.upload.onprogress = (e) => e.lengthComputable && progresso(Math.round((e.loaded / e.total) * 100));
    x.onload = () => {
      const d = JSON.parse(x.responseText || "{}");
      if (x.status >= 200 && x.status < 300) ok(d);
      else falha(new Error(d.erro ?? (x.status === 413 ? "Arquivo grande demais para o servidor." : "Falha no envio.")));
    };
    x.onerror = () => falha(new Error("A conexão caiu durante o envio."));
    x.send(arquivo);
  });
}

const tamanho = (b: number) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);
const vazioAviso = (): Aviso => ({ id: "", titulo: "", texto: "", midias: [], data: "", publicado: true, destaque: false });
const vazioForm = (): Formulario => ({ id: "", titulo: "", descricao: "", campos: [{ id: "", rotulo: "Nome", tipo: "texto", obrigatorio: true }], ativo: true, data: "" });
const vazioEnquete = (): Enquete => ({ id: "", pergunta: "", opcoes: [{ id: "", texto: "", votos: 0 }, { id: "", texto: "", votos: 0 }], ativa: true, data: "" });

/* ---------------- Login ---------------- */
function Login({ primeiro, aoEntrar }: { primeiro: boolean; aoEntrar: () => void }) {
  const [senha, setSenha] = useState("");
  const [confirma, setConfirma] = useState("");
  const [erro, setErro] = useState("");
  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (primeiro && senha !== confirma) return setErro("As duas senhas não são iguais.");
    const r = await fetch(`${API}/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ senha }) });
    if (r.ok) aoEntrar();
    else setErro((await r.json().catch(() => ({}))).erro ?? "Não foi possível entrar.");
  };
  return (
    <form onSubmit={entrar} className="adm-login">
      <h1>Painel da Diocese de Santos</h1>
      <p>{primeiro ? "Primeiro acesso: crie a senha do painel (mínimo 8 caracteres). Guarde bem: ela será pedida sempre." : "Digite a senha do painel."}</p>
      <input type="password" className="campo-bs" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete={primeiro ? "new-password" : "current-password"} required minLength={8} />
      {primeiro && <input type="password" className="campo-bs" placeholder="Repita a senha" value={confirma} onChange={(e) => setConfirma(e.target.value)} autoComplete="new-password" required />}
      {erro && <p className="bs-erro">{erro}</p>}
      <button type="submit" className="dio-btn w-full">
        {primeiro ? "Criar senha e entrar" : "Entrar"}
      </button>
    </form>
  );
}

/* ---------------- Avisos ---------------- */
function EditorAviso({ inicial, aoSalvar, aoCancelar }: { inicial: Aviso; aoSalvar: (d: DadosBaixada) => void; aoCancelar: () => void }) {
  const [a, setA] = useState(inicial);
  const [envios, setEnvios] = useState<{ nome: string; pct: number; erro?: string }[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const adicionar = async (lista: FileList | null) => {
    for (const f of Array.from(lista ?? [])) {
      setEnvios((x) => [...x, { nome: f.name, pct: 0 }]);
      try {
        const m = await enviarArquivo(f, (pct) => setEnvios((x) => x.map((e) => (e.nome === f.name ? { ...e, pct } : e))));
        setA((x) => ({ ...x, midias: [...x.midias, m] }));
        setEnvios((x) => x.filter((e) => e.nome !== f.name));
      } catch (e) {
        setEnvios((x) => x.map((v) => (v.nome === f.name ? { ...v, erro: (e as Error).message } : v)));
      }
    }
  };

  const salvar = async () => {
    if (!a.titulo.trim()) return setErro("Escreva um título.");
    // Confere se cada link é mesmo da rede indicada (o servidor descarta os outros).
    const site: Record<keyof Redes, [RegExp, string]> = {
      instagram: [/instagram\.com\//i, "Instagram"],
      facebook: [/(facebook\.com|fb\.watch|fb\.me)\//i, "Facebook"],
      tiktok: [/tiktok\.com\//i, "TikTok"],
      whatsapp: [/(wa\.me|whatsapp\.com)\/|^[\d\s()+-]{8,}$/i, "WhatsApp"],
    };
    for (const k of Object.keys(site) as (keyof Redes)[]) {
      const v = a.redes?.[k]?.trim();
      if (v && !site[k][0].test(v)) return setErro(`O link do ${site[k][1]} não é do ${site[k][1]}. Confira e cole de novo.`);
    }
    setSalvando(true);
    try {
      aoSalvar(await post({ tipo: "aviso", item: a }));
    } catch (e) {
      setErro((e as Error).message);
    }
    setSalvando(false);
  };

  return (
    <div className="adm-editor">
      <label className="bs-rotulo">Título</label>
      <input className="campo-bs" value={a.titulo} onChange={(e) => setA({ ...a, titulo: e.target.value })} placeholder="Ex.: Festa de São Vicente no domingo" />
      <label className="bs-rotulo">Texto</label>
      <textarea className="campo-bs" rows={8} value={a.texto} onChange={(e) => setA({ ...a, texto: e.target.value })} placeholder="Cole aqui o texto que chegou no WhatsApp" />

      <label className="bs-rotulo">Fotos, vídeos, PDFs e documentos</label>
      <label className="adm-upload">
        <input type="file" multiple accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.mp3,.m4a,.ogg" onChange={(e) => adicionar(e.target.files)} />
        <span>Toque para escolher os arquivos (pode escolher vários)</span>
      </label>
      {envios.map((e) => (
        <p key={e.nome} className={e.erro ? "bs-erro" : "adm-progresso"}>
          {e.nome}: {e.erro ?? `${e.pct}%`}
          {!e.erro && <span style={{ width: `${e.pct}%` }} />}
        </p>
      ))}
      {a.midias.length > 0 && (
        <ul className="adm-midias">
          {a.midias.map((m) => (
            <li key={m.url}>
              {m.tipo === "imagem" ? <img src={m.url} alt="" /> : <span className="adm-midia-tipo">{m.tipo === "video" ? "Vídeo" : m.tipo === "pdf" ? "PDF" : "Arquivo"}</span>}
              <small>
                {m.nome} ({tamanho(m.tamanho)})
              </small>
              <button type="button" onClick={() => setA({ ...a, midias: a.midias.filter((x) => x.url !== m.url) })}>
                Remover
              </button>
            </li>
          ))}
        </ul>
      )}
      <label className="bs-rotulo">Ou link do YouTube (opcional)</label>
      <input className="campo-bs" value={a.youtube ?? ""} onChange={(e) => setA({ ...a, youtube: e.target.value })} placeholder="https://youtu.be/..." />

      <p className="bs-rotulo">Links das redes (opcional)</p>
      <div className="adm-redes">
        {(
          [
            ["instagram", "Instagram", "https://www.instagram.com/p/..."],
            ["facebook", "Facebook", "https://www.facebook.com/..."],
            ["tiktok", "TikTok", "https://www.tiktok.com/@.../video/..."],
            ["whatsapp", "WhatsApp", "Número (13 99999-9999) ou link do grupo"],
          ] as [keyof Redes, string, string][]
        ).map(([k, nome, exemplo]) => (
          <label key={k} className="adm-rede">
            <span>{nome}</span>
            <input className="campo-bs" value={a.redes?.[k] ?? ""} onChange={(e) => setA({ ...a, redes: { ...a.redes, [k]: e.target.value } })} placeholder={exemplo} inputMode={k === "whatsapp" ? "url" : "url"} />
          </label>
        ))}
      </div>

      <label className="adm-check">
        <input type="checkbox" checked={a.publicado} onChange={(e) => setA({ ...a, publicado: e.target.checked })} /> Publicado na página
      </label>
      {erro && <p className="bs-erro">{erro}</p>}
      <div className="adm-acoes">
        <button type="button" className="dio-btn" onClick={salvar} disabled={salvando || envios.some((e) => !e.erro)}>
          {salvando ? "Salvando…" : "Salvar"}
        </button>
        <button type="button" className="dio-btn-leve" onClick={aoCancelar}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

/* ---------------- Formulários ---------------- */
const TIPOS_CAMPO: { v: Campo["tipo"]; t: string }[] = [
  { v: "texto", t: "Texto curto" },
  { v: "textoLongo", t: "Texto longo" },
  { v: "telefone", t: "Telefone" },
  { v: "email", t: "E-mail" },
  { v: "data", t: "Data" },
  { v: "escolha", t: "Escolha (lista)" },
];

function EditorFormulario({ inicial, aoSalvar, aoCancelar }: { inicial: Formulario; aoSalvar: (d: DadosBaixada) => void; aoCancelar: () => void }) {
  const [f, setF] = useState(inicial);
  const [erro, setErro] = useState("");
  const mudarCampo = (i: number, c: Partial<Campo>) => setF({ ...f, campos: f.campos.map((x, k) => (k === i ? { ...x, ...c } : x)) });
  const salvar = async () => {
    if (!f.titulo.trim() || !f.campos.length) return setErro("Escreva o título e pelo menos uma pergunta.");
    try {
      aoSalvar(await post({ tipo: "formulario", item: f }));
    } catch (e) {
      setErro((e as Error).message);
    }
  };
  return (
    <div className="adm-editor">
      <label className="bs-rotulo">Título do formulário</label>
      <input className="campo-bs" value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} placeholder="Ex.: Inscrição para o retiro de jovens" />
      <label className="bs-rotulo">Explicação (opcional)</label>
      <textarea className="campo-bs" rows={3} value={f.descricao} onChange={(e) => setF({ ...f, descricao: e.target.value })} />
      <p className="bs-rotulo">Perguntas</p>
      {f.campos.map((c, i) => (
        <div key={i} className="adm-campo">
          <input className="campo-bs" value={c.rotulo} onChange={(e) => mudarCampo(i, { rotulo: e.target.value })} placeholder="Pergunta" />
          <select className="campo-bs" value={c.tipo} onChange={(e) => mudarCampo(i, { tipo: e.target.value as Campo["tipo"] })}>
            {TIPOS_CAMPO.map((t) => (
              <option key={t.v} value={t.v}>
                {t.t}
              </option>
            ))}
          </select>
          {c.tipo === "escolha" && (
            <input className="campo-bs" value={(c.opcoes ?? []).join(", ")} onChange={(e) => mudarCampo(i, { opcoes: e.target.value.split(",").map((o) => o.trim()) })} placeholder="Opções separadas por vírgula" />
          )}
          <label className="adm-check">
            <input type="checkbox" checked={c.obrigatorio} onChange={(e) => mudarCampo(i, { obrigatorio: e.target.checked })} /> Obrigatória
          </label>
          <button type="button" className="dio-btn-leve" onClick={() => setF({ ...f, campos: f.campos.filter((_, k) => k !== i) })}>
            Remover
          </button>
        </div>
      ))}
      <button type="button" className="dio-btn-leve" onClick={() => setF({ ...f, campos: [...f.campos, { id: "", rotulo: "", tipo: "texto", obrigatorio: false }] })}>
        + Pergunta
      </button>
      <label className="adm-check">
        <input type="checkbox" checked={f.ativo} onChange={(e) => setF({ ...f, ativo: e.target.checked })} /> Aberto na página (recebendo respostas)
      </label>
      {erro && <p className="bs-erro">{erro}</p>}
      <div className="adm-acoes">
        <button type="button" className="dio-btn" onClick={salvar}>
          Salvar
        </button>
        <button type="button" className="dio-btn-leve" onClick={aoCancelar}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

function Respostas({ f }: { f: Formulario }) {
  const [r, setR] = useState<Record<string, string>[] | null>(null);
  useEffect(() => {
    fetch(`${API}/respostas?form=${f.id}`)
      .then((x) => x.json())
      .then((d) => setR(d.respostas ?? []));
  }, [f.id]);
  if (!r) return <p className="bs-form-desc">Carregando respostas…</p>;
  return (
    <div className="adm-respostas">
      <p>
        <strong>{r.length}</strong> {r.length === 1 ? "resposta" : "respostas"}{" "}
        {r.length > 0 && (
          <a href={`${API}/respostas?form=${f.id}&formato=csv`} className="underline">
            Baixar planilha (Excel)
          </a>
        )}
      </p>
      {r.slice(-5).reverse().map((x, i) => (
        <dl key={i}>
          {Object.entries(x).map(([k, v]) => (
            <div key={k}>
              <dt>{k === "em" ? "Enviado em" : k}</dt>
              <dd>{k === "em" ? new Date(v).toLocaleString("pt-BR") : v}</dd>
            </div>
          ))}
        </dl>
      ))}
    </div>
  );
}

/* ---------------- Enquetes ---------------- */
function EditorEnquete({ inicial, aoSalvar, aoCancelar }: { inicial: Enquete; aoSalvar: (d: DadosBaixada) => void; aoCancelar: () => void }) {
  const [e, setE] = useState(inicial);
  const [erro, setErro] = useState("");
  const salvar = async () => {
    const opcoes = e.opcoes.filter((o) => o.texto.trim());
    if (!e.pergunta.trim() || opcoes.length < 2) return setErro("Escreva a pergunta e pelo menos duas opções.");
    try {
      aoSalvar(await post({ tipo: "enquete", item: { ...e, opcoes } }));
    } catch (x) {
      setErro((x as Error).message);
    }
  };
  return (
    <div className="adm-editor">
      <label className="bs-rotulo">Pergunta</label>
      <input className="campo-bs" value={e.pergunta} onChange={(x) => setE({ ...e, pergunta: x.target.value })} placeholder="Ex.: Qual o melhor horário para a missa de domingo?" />
      <p className="bs-rotulo">Opções</p>
      {e.opcoes.map((o, i) => (
        <div key={i} className="adm-campo">
          <input className="campo-bs" value={o.texto} onChange={(x) => setE({ ...e, opcoes: e.opcoes.map((y, k) => (k === i ? { ...y, texto: x.target.value } : y)) })} placeholder={`Opção ${i + 1}`} />
          {o.votos > 0 && <small>{o.votos} votos</small>}
          <button type="button" className="dio-btn-leve" onClick={() => setE({ ...e, opcoes: e.opcoes.filter((_, k) => k !== i) })}>
            Remover
          </button>
        </div>
      ))}
      <button type="button" className="dio-btn-leve" onClick={() => setE({ ...e, opcoes: [...e.opcoes, { id: "", texto: "", votos: 0 }] })}>
        + Opção
      </button>
      <label className="adm-check">
        <input type="checkbox" checked={e.ativa} onChange={(x) => setE({ ...e, ativa: x.target.checked })} /> Aberta na página
      </label>
      {erro && <p className="bs-erro">{erro}</p>}
      <div className="adm-acoes">
        <button type="button" className="dio-btn" onClick={salvar}>
          Salvar
        </button>
        <button type="button" className="dio-btn-leve" onClick={aoCancelar}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

/* ---------------- Trocar senha ---------------- */
function TrocarSenha({ aoTerminar }: { aoTerminar: () => void }) {
  const [atual, setAtual] = useState("");
  const [nova, setNova] = useState("");
  const [repete, setRepete] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const trocar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nova !== repete) return setMsg({ ok: false, t: "As duas novas senhas não são iguais." });
    const r = await fetch(`${API}/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ senha: atual, nova }) });
    const d = await r.json().catch(() => ({}));
    if (r.ok) {
      setMsg({ ok: true, t: "Senha trocada. Use a nova senha nos próximos acessos." });
      setAtual("");
      setNova("");
      setRepete("");
    } else setMsg({ ok: false, t: d.erro ?? "Não foi possível trocar a senha." });
  };
  return (
    <form onSubmit={trocar} className="adm-editor grid max-w-md gap-1">
      <label className="bs-rotulo">Senha atual</label>
      <input type="password" className="campo-bs" value={atual} onChange={(e) => setAtual(e.target.value)} autoComplete="current-password" required />
      <label className="bs-rotulo">Nova senha (mínimo 8 caracteres)</label>
      <input type="password" className="campo-bs" value={nova} onChange={(e) => setNova(e.target.value)} autoComplete="new-password" required minLength={8} />
      <label className="bs-rotulo">Repita a nova senha</label>
      <input type="password" className="campo-bs" value={repete} onChange={(e) => setRepete(e.target.value)} autoComplete="new-password" required minLength={8} />
      {msg && <p className={msg.ok ? "bs-ok" : "bs-erro"}>{msg.t}</p>}
      <div className="adm-acoes">
        <button type="submit" className="dio-btn">
          Trocar senha
        </button>
        <button type="button" className="dio-btn-leve" onClick={aoTerminar}>
          Voltar
        </button>
      </div>
    </form>
  );
}

/* ---------------- Painel ---------------- */
export function PainelBaixada() {
  const [sessao, setSessao] = useState<{ logado: boolean; senhaDefinida: boolean; pasta: string } | null>(null);
  const [dados, setDados] = useState<DadosBaixada | null>(null);
  const [aba, setAba] = useState<Aba>("avisos");
  const [editando, setEditando] = useState<Aviso | Formulario | Enquete | null>(null);
  const [vendoRespostas, setVendoRespostas] = useState<string | null>(null);
  const [vendoSenha, setVendoSenha] = useState(false);

  const carregar = useCallback(async () => {
    const s = await (await fetch(`${API}/login`)).json();
    setSessao(s);
    if (s.logado) setDados(await (await fetch(`${API}/dados`)).json());
  }, []);
  useEffect(() => {
    carregar();
  }, [carregar]);

  if (!sessao || (sessao.logado && !dados))
    return (
      <div className="wp-entrar">
        <p className="adm-carregando">Carregando…</p>
      </div>
    );
  if (!sessao.logado)
    return (
      <div className="wp-entrar">
        <Login primeiro={!sessao.senhaDefinida} aoEntrar={carregar} />
      </div>
    );
  if (!dados) return null;

  const apagar = async (colecao: Aba, id: string, nome: string) => {
    if (!confirm(`Apagar "${nome}"? Não dá para desfazer.`)) return;
    setDados(await post({ tipo: "apagar", colecao, id }));
  };
  const salvo = (d: DadosBaixada) => {
    setDados(d);
    setEditando(null);
  };
  const sair = async () => {
    await fetch(`${API}/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sair: true }) });
    carregar();
  };

  const MENU: [Aba, string, string][] = [
    ["avisos", "Notícias e avisos", "M4 5h16v14H4zM8 9h8M8 13h8M8 17h5"],
    ["formularios", "Formulários", "M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4"],
    ["enquetes", "Enquetes", "M5 20V10M12 20V4M19 20v-7"],
  ];
  const contagem = { avisos: dados.avisos.length, formularios: dados.formularios.length, enquetes: dados.enquetes.length };
  const titulos = { avisos: "Notícias e avisos", formularios: "Formulários", enquetes: "Enquetes" };

  return (
    <div className="wp">
      <header className="wp-barra">
        <span className="wp-barra-marca">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 3v18M7 8h10" />
          </svg>
          Painel · Diocese de Santos
        </span>
        <a href="/baixada-santista" target="_blank" className="wp-barra-link">
          Ver a página
        </a>
      </header>

      <aside className="wp-lateral" aria-label="Menu do painel">
        <nav>
          <ul>
            {MENU.map(([id, nome, d]) => (
              <li key={id}>
                <button
                  type="button"
                  className="wp-item"
                  aria-current={aba === id && !vendoSenha ? "page" : undefined}
                  onClick={() => {
                    setAba(id);
                    setEditando(null);
                    setVendoSenha(false);
                  }}
                >
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={d} />
                  </svg>
                  <span>{nome}</span>
                  <small>{contagem[id]}</small>
                </button>
              </li>
            ))}
          </ul>
          <ul className="wp-lateral-fim">
            <li>
              <a href="/baixada-santista" target="_blank" className="wp-item">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
                </svg>
                <span>Ver página</span>
              </a>
            </li>
            <li>
              <button type="button" className="wp-item" aria-current={vendoSenha ? "page" : undefined} onClick={() => setVendoSenha(true)}>
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3" />
                </svg>
                <span>Trocar senha</span>
              </button>
            </li>
            <li>
              <button type="button" className="wp-item" onClick={sair}>
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />
                </svg>
                <span>Sair</span>
              </button>
            </li>
          </ul>
        </nav>
      </aside>

      <main className="wp-conteudo">
        <h1 className="wp-titulo">{vendoSenha ? "Trocar senha" : editando ? (editando.id ? `Editar: ${titulos[aba].toLowerCase()}` : `Novo: ${titulos[aba].toLowerCase()}`) : titulos[aba]}</h1>
        <div className="wp-caixa">
          {vendoSenha ? (
            <TrocarSenha aoTerminar={() => setVendoSenha(false)} />
          ) : (
          <>
      <div className="dio-painel">
        {editando ? (
          aba === "avisos" ? (
            <EditorAviso inicial={editando as Aviso} aoSalvar={salvo} aoCancelar={() => setEditando(null)} />
          ) : aba === "formularios" ? (
            <EditorFormulario inicial={editando as Formulario} aoSalvar={salvo} aoCancelar={() => setEditando(null)} />
          ) : (
            <EditorEnquete inicial={editando as Enquete} aoSalvar={salvo} aoCancelar={() => setEditando(null)} />
          )
        ) : (
          <>
            <button type="button" className="dio-btn" onClick={() => setEditando(aba === "avisos" ? vazioAviso() : aba === "formularios" ? vazioForm() : vazioEnquete())}>
              + {aba === "avisos" ? "Nova notícia ou aviso" : aba === "formularios" ? "Novo formulário" : "Nova enquete"}
            </button>
            <ul className="adm-lista">
              {aba === "avisos" &&
                dados.avisos.map((a) => (
                  <li key={a.id}>
                    <div>
                      <strong>{a.titulo}</strong>
                      <small>
                        {new Date(a.data).toLocaleDateString("pt-BR")} · {a.midias.length} arquivo(s) · {a.publicado ? "publicado" : "rascunho"}
                      </small>
                    </div>
                    <button type="button" className="dio-btn-leve" onClick={() => setEditando(a)}>
                      Editar
                    </button>
                    <button type="button" className="dio-btn-leve" onClick={() => apagar("avisos", a.id, a.titulo)}>
                      Apagar
                    </button>
                  </li>
                ))}
              {aba === "formularios" &&
                dados.formularios.map((f) => (
                  <li key={f.id} className="adm-lista-form">
                    <div>
                      <strong>{f.titulo}</strong>
                      <small>
                        {f.campos.length} pergunta(s) · {f.ativo ? "aberto" : "fechado"}
                      </small>
                    </div>
                    <button type="button" className="dio-btn-leve" onClick={() => setVendoRespostas(vendoRespostas === f.id ? null : f.id)}>
                      Respostas
                    </button>
                    <button type="button" className="dio-btn-leve" onClick={() => setEditando(f)}>
                      Editar
                    </button>
                    <button type="button" className="dio-btn-leve" onClick={() => apagar("formularios", f.id, f.titulo)}>
                      Apagar
                    </button>
                    {vendoRespostas === f.id && <Respostas f={f} />}
                  </li>
                ))}
              {aba === "enquetes" &&
                dados.enquetes.map((e) => (
                  <li key={e.id}>
                    <div>
                      <strong>{e.pergunta}</strong>
                      <small>
                        {e.opcoes.reduce((s, o) => s + o.votos, 0)} votos · {e.ativa ? "aberta" : "encerrada"}
                      </small>
                    </div>
                    <button type="button" className="dio-btn-leve" onClick={() => setEditando(e)}>
                      Editar
                    </button>
                    <button type="button" className="dio-btn-leve" onClick={() => apagar("enquetes", e.id, e.pergunta)}>
                      Apagar
                    </button>
                  </li>
                ))}
            </ul>
          </>
        )}
      </div>
          </>
          )}
        </div>
        {sessao.pasta && <p className="adm-pasta">Arquivos guardados no servidor em: {sessao.pasta}</p>}
      </main>
    </div>
  );
}
