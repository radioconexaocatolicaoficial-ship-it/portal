"use client";

import { useEffect, useState } from "react";
import type { Aviso, Campo, Enquete, Formulario, Midia, Redes } from "@/lib/baixada-dados";
import { ImagemCard } from "@/components/ImagemCard";
import { ConteudoExterno } from "@/components/privacidade/ConteudoExterno";

type Conteudo = { avisos: Aviso[]; formularios: Formulario[]; enquetes: Enquete[] };

const ytId = (u?: string) => u?.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)?.[1];
const dataBr = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Sao_Paulo" });

function Midias({ midias, youtube, titulo }: { midias: Midia[]; youtube?: string; titulo: string }) {
  const fotos = midias.filter((m) => m.tipo === "imagem");
  const videos = midias.filter((m) => m.tipo === "video");
  const outros = midias.filter((m) => m.tipo === "pdf" || m.tipo === "arquivo");
  const yt = ytId(youtube);
  return (
    <>
      {yt && (
        <div className="bs-video">
          <ConteudoExterno servico="YouTube" tipo="vídeo" abrirEm={`https://www.youtube.com/watch?v=${yt}`} className="cc-encher">
            <iframe src={`https://www.youtube-nocookie.com/embed/${yt}`} title={titulo} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
          </ConteudoExterno>
        </div>
      )}
      {videos.map((v) => (
        <video key={v.url} className="bs-video" src={v.url} controls preload="metadata" playsInline />
      ))}
      {fotos.length > 0 && (
        <div className={`bs-fotos bs-fotos-${Math.min(fotos.length, 3)}`}>
          {fotos.map((f) => (
            <a key={f.url} href={f.url} target="_blank" rel="noopener">
              <ImagemCard src={f.url} alt={`Foto: ${titulo}`} />
            </a>
          ))}
        </div>
      )}
      {outros.length > 0 && (
        <ul className="bs-anexos">
          {outros.map((o) => (
            <li key={o.url}>
              <a href={o.url} target="_blank" rel="noopener">
                <span aria-hidden="true">{o.tipo === "pdf" ? "PDF" : "Arquivo"}</span> {o.nome}
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

const REDES_BOTOES: { k: keyof Redes; nome: string; cor: string; d: string }[] = [
  { k: "instagram", nome: "Ver no Instagram", cor: "#e1306c", d: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM17.5 6.5h.01" },
  { k: "facebook", nome: "Ver no Facebook", cor: "#1877f2", d: "M14 8h2.5V4.5H14A3.5 3.5 0 0 0 10.5 8v2.5H8V14h2.5v6.5H14V14h2.5l.5-3.5h-3V8Z" },
  { k: "tiktok", nome: "Ver no TikTok", cor: "#111", d: "M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.5 2.5 4.5 5 4.5" },
  { k: "whatsapp", nome: "Falar no WhatsApp", cor: "#25d366", d: "M4 20l1.3-3.9A8 8 0 1 1 8 19.1Z" },
];

/** Botões para o post, vídeo ou conversa nas redes. */
function BotoesRedes({ redes }: { redes?: Redes }) {
  const lista = REDES_BOTOES.filter((r) => redes?.[r.k]);
  if (!lista.length) return null;
  return (
    <p className="bs-redes">
      {lista.map((r) => (
        <a key={r.k} href={redes![r.k]} target="_blank" rel="noopener" style={{ "--rede": r.cor } as React.CSSProperties}>
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={r.d} />
          </svg>
          {r.nome}
        </a>
      ))}
    </p>
  );
}

function CardAviso({ a }: { a: Aviso }) {
  const [aberto, setAberto] = useState(false);
  const capa = a.midias.find((m) => m.tipo === "imagem");
  const longo = a.texto.length > 280;
  return (
    <article className="bs-aviso" id={`aviso-${a.id}`}>
      {capa && !aberto && <ImagemCard src={capa.url} className="bs-aviso-capa" />}
      <div className="bs-aviso-corpo">
        <p className="bs-aviso-data">{dataBr(a.data)}</p>
        <h3>{a.titulo}</h3>
        <div className="bs-aviso-texto">{aberto || !longo ? a.texto : `${a.texto.slice(0, 280).trimEnd()}…`}</div>
        {aberto && <Midias midias={a.midias} youtube={a.youtube} titulo={a.titulo} />}
        <BotoesRedes redes={a.redes} />
        {(longo || a.midias.length > (capa ? 1 : 0) || a.youtube) && (
          <button type="button" className="bs-paroquia-mais" onClick={() => setAberto(!aberto)} aria-expanded={aberto}>
            {aberto ? "Fechar" : "Ler tudo, fotos, vídeos e arquivos"}
          </button>
        )}
      </div>
    </article>
  );
}

function CampoForm({ c, valor, mudar }: { c: Campo; valor: string; mudar: (v: string) => void }) {
  const id = `campo-${c.id}`;
  const rotulo = (
    <label htmlFor={id} className="bs-rotulo">
      {c.rotulo}
      {c.obrigatorio && <span aria-hidden="true"> *</span>}
    </label>
  );
  if (c.tipo === "textoLongo")
    return (
      <div>
        {rotulo}
        <textarea id={id} className="campo-bs" rows={4} required={c.obrigatorio} value={valor} onChange={(e) => mudar(e.target.value)} />
      </div>
    );
  if (c.tipo === "escolha")
    return (
      <div>
        {rotulo}
        <select id={id} className="campo-bs" required={c.obrigatorio} value={valor} onChange={(e) => mudar(e.target.value)}>
          <option value="">Escolha…</option>
          {(c.opcoes ?? []).map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </div>
    );
  const tipo = { email: "email", telefone: "tel", data: "date", texto: "text" }[c.tipo] ?? "text";
  return (
    <div>
      {rotulo}
      <input id={id} type={tipo} className="campo-bs" required={c.obrigatorio} value={valor} onChange={(e) => mudar(e.target.value)} autoComplete={c.tipo === "email" ? "email" : c.tipo === "telefone" ? "tel" : "off"} />
    </div>
  );
}

function CardFormulario({ f }: { f: Formulario }) {
  const [valores, setValores] = useState<Record<string, string>>({});
  const [estado, setEstado] = useState<"" | "enviando" | "ok" | string>("");
  const enviar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEstado("enviando");
    const site = (e.currentTarget.elements.namedItem("site") as HTMLInputElement | null)?.value;
    const r = await fetch("/api/baixada/responder", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ formulario: f.id, respostas: valores, site }) });
    const d = await r.json().catch(() => ({}));
    setEstado(r.ok ? "ok" : (d.erro ?? "Não foi possível enviar. Tente de novo."));
  };
  return (
    <article className="bs-form">
      <h3>{f.titulo}</h3>
      {f.descricao && <p className="bs-form-desc">{f.descricao}</p>}
      {estado === "ok" ? (
        <p className="bs-ok" role="status">
          Recebido! Obrigado pela participação.
        </p>
      ) : (
        <form onSubmit={enviar} className="bs-form-campos">
          {f.campos.map((c) => (
            <CampoForm key={c.id} c={c} valor={valores[c.id] ?? ""} mudar={(v) => setValores((x) => ({ ...x, [c.id]: v }))} />
          ))}
          <input name="site" tabIndex={-1} autoComplete="off" className="bs-escondido" aria-hidden="true" />
          {estado && estado !== "enviando" && (
            <p className="bs-erro" role="alert">
              {estado}
            </p>
          )}
          <button type="submit" className="dio-btn" disabled={estado === "enviando"}>
            {estado === "enviando" ? "Enviando…" : "Enviar"}
          </button>
        </form>
      )}
    </article>
  );
}

function CardEnquete({ e: inicial }: { e: Enquete }) {
  const [e, setE] = useState(inicial);
  const [votou, setVotou] = useState(false);
  const [erro, setErro] = useState("");
  useEffect(() => {
    try {
      setVotou(localStorage.getItem(`voto-${inicial.id}`) === "1");
    } catch {
      /* sem armazenamento */
    }
  }, [inicial.id]);
  const total = e.opcoes.reduce((s, o) => s + o.votos, 0);
  const votar = async (opcao: string) => {
    const r = await fetch("/api/baixada/votar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enquete: e.id, opcao }) });
    const d = await r.json().catch(() => ({}));
    if (r.ok && d.enquete) setE(d.enquete);
    else setErro(d.erro ?? "Não foi possível votar.");
    setVotou(true);
    try {
      localStorage.setItem(`voto-${e.id}`, "1");
    } catch {
      /* sem armazenamento */
    }
  };
  return (
    <article className="bs-enquete">
      <p className="bs-aviso-data">Enquete</p>
      <h3>{e.pergunta}</h3>
      <ul>
        {e.opcoes.map((o) => {
          const pct = total ? Math.round((o.votos / total) * 100) : 0;
          return (
            <li key={o.id}>
              {votou ? (
                <div className="bs-barra" style={{ "--pct": `${pct}%` } as React.CSSProperties}>
                  <span>{o.texto}</span>
                  <strong>{pct}%</strong>
                </div>
              ) : (
                <button type="button" className="bs-opcao" onClick={() => votar(o.id)}>
                  {o.texto}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {votou && <p className="bs-form-desc">{total} {total === 1 ? "voto" : "votos"}</p>}
      {erro && <p className="bs-erro">{erro}</p>}
    </article>
  );
}

/** Avisos, formulários e enquetes publicados pela equipe no painel da Baixada Santista. */
export function ConteudoBaixada() {
  const [c, setC] = useState<Conteudo | null>(null);
  useEffect(() => {
    fetch("/api/baixada/conteudo")
      .then((r) => r.json())
      .then(setC)
      .catch(() => setC({ avisos: [], formularios: [], enquetes: [] }));
  }, []);
  if (!c) return null;
  const nada = !c.avisos.length && !c.formularios.length && !c.enquetes.length;
  if (nada) return null;
  return (
    <section id="avisos" className="dio-secao" aria-labelledby="bs-avisos-t">
      <div className="section-title" style={{ "--ed": "#0e7490" } as React.CSSProperties}>
        <h2 id="bs-avisos-t" className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">
          Avisos e participação
        </h2>
      </div>
      {c.avisos.length > 0 && (
        <div className="bs-avisos">
          {c.avisos.map((a) => (
            <CardAviso key={a.id} a={a} />
          ))}
        </div>
      )}
      {(c.formularios.length > 0 || c.enquetes.length > 0) && (
        <div className="bs-participe">
          {c.enquetes.map((e) => (
            <CardEnquete key={e.id} e={e} />
          ))}
          {c.formularios.map((f) => (
            <CardFormulario key={f.id} f={f} />
          ))}
        </div>
      )}
    </section>
  );
}
