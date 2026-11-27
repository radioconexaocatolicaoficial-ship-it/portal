"use client";

import { useEffect, useState } from "react";
import type { Dia, Programa } from "@/lib/programacao";

const LOGIN = "/api/baixada/admin/login";
const DIAS: { dia: Dia; titulo: string }[] = [
  { dia: "Seg-Sex", titulo: "Segunda a sexta" },
  { dia: "Sábado", titulo: "Sábado" },
  { dia: "Domingo", titulo: "Domingo" },
];

type Linha = Programa & { chave: number };
let contador = 0;
const comChave = (p: Programa): Linha => ({ ...p, chave: ++contador });

/** Painel da programação da rádio: o que for salvo aqui aparece no portal, no app e no site da rádio. */
export function PainelProgramacao() {
  const [estado, setEstado] = useState<"carregando" | "login" | "pronto">("carregando");
  const [primeiro, setPrimeiro] = useState(false);
  const [senha, setSenha] = useState("");
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [mudou, setMudou] = useState(false);

  const carregar = async () => {
    const r = await fetch("/api/programacao", { cache: "no-store" });
    const d = (await r.json()) as { programacao: Programa[] };
    setLinhas(d.programacao.map(comChave));
    setMudou(false);
    setEstado("pronto");
  };

  useEffect(() => {
    fetch(LOGIN, { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { logado: boolean; senhaDefinida: boolean }) => {
        setPrimeiro(!d.senhaDefinida);
        if (d.logado) return carregar();
        setEstado("login");
      })
      .catch(() => setEstado("login"));
  }, []);

  // Aviso ao sair da página com alterações não salvas
  useEffect(() => {
    if (!mudou) return;
    const alerta = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", alerta);
    return () => removeEventListener("beforeunload", alerta);
  }, [mudou]);

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch(LOGIN, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ senha }) });
    if (r.ok) {
      setAviso(null);
      await carregar();
    } else setAviso({ tipo: "erro", texto: (await r.json().catch(() => ({}))).erro ?? "Não foi possível entrar." });
  };

  const sair = async () => {
    await fetch(LOGIN, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sair: true }) });
    setEstado("login");
    setSenha("");
  };

  const mudar = (chave: number, campo: keyof Programa, valor: string) => {
    setLinhas((l) => l.map((p) => (p.chave === chave ? { ...p, [campo]: valor } : p)));
    setMudou(true);
    setAviso(null);
  };
  const remover = (chave: number) => {
    setLinhas((l) => l.filter((p) => p.chave !== chave));
    setMudou(true);
  };
  const acrescentar = (dia: Dia) => {
    setLinhas((l) => [...l, comChave({ dia, hora: "", nome: "", desc: "" })]);
    setMudou(true);
  };

  const salvar = async () => {
    const incompletas = linhas.filter((p) => !p.hora || !p.nome.trim());
    if (incompletas.length) {
      setAviso({ tipo: "erro", texto: "Preencha o horário e o nome de todos os programas (ou remova as linhas vazias)." });
      return;
    }
    setSalvando(true);
    try {
      const r = await fetch("/api/programacao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programacao: linhas.map(({ dia, hora, nome, desc }) => ({ dia, hora, nome, desc })) }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro ?? "Não foi possível salvar.");
      setLinhas((d.programacao as Programa[]).map(comChave));
      setMudou(false);
      setAviso({ tipo: "ok", texto: "Programação salva! Ela já aparece no portal, no app e no site da rádio." });
    } catch (e) {
      setAviso({ tipo: "erro", texto: e instanceof Error ? e.message : "Não foi possível salvar." });
    } finally {
      setSalvando(false);
    }
  };

  if (estado === "carregando") return <p className="pg-carregando">Carregando…</p>;

  if (estado === "login")
    return (
      <form onSubmit={entrar} className="adm-login">
        <h1>Programação da rádio</h1>
        <p>{primeiro ? "Primeiro acesso: crie a senha do painel (mínimo 8 caracteres)." : "Digite a senha do painel (a mesma do painel da Diocese de Santos)."}</p>
        <input type="password" className="campo-bs" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" />
        {aviso && <p className="bs-erro">{aviso.texto}</p>}
        <button type="submit" className="dio-btn w-full">
          Entrar
        </button>
      </form>
    );

  return (
    <div className="pg-painel">
      <header className="pg-topo">
        <div>
          <h1>Programação da rádio</h1>
          <p>Nomes, dias e horários dos programas. Ao salvar, o portal, o app e o site da rádio mostram a nova programação na hora. Fora dos horários cadastrados toca a Conexão Musical.</p>
        </div>
        <button type="button" className="dio-btn-leve" onClick={sair}>
          Sair
        </button>
      </header>

      {DIAS.map(({ dia, titulo }) => {
        const doDia = linhas.filter((p) => p.dia === dia).sort((a, b) => (a.hora || "99").localeCompare(b.hora || "99"));
        return (
          <section key={dia} className="pg-dia" aria-labelledby={`pg-${dia}`}>
            <h2 id={`pg-${dia}`}>
              {titulo} <small>{doDia.length} {doDia.length === 1 ? "programa" : "programas"}</small>
            </h2>
            <ul>
              {doDia.map((p) => (
                <li key={p.chave} className="pg-linha">
                  <label>
                    <span>Horário</span>
                    <input type="time" className="campo-bs" value={p.hora} onChange={(e) => mudar(p.chave, "hora", e.target.value)} required />
                  </label>
                  <label className="pg-nome">
                    <span>Nome do programa</span>
                    <input className="campo-bs" value={p.nome} maxLength={80} placeholder="Ex.: Terço da Família" onChange={(e) => mudar(p.chave, "nome", e.target.value)} required />
                  </label>
                  <label className="pg-desc">
                    <span>Descrição curta</span>
                    <input className="campo-bs" value={p.desc} maxLength={160} placeholder="Ex.: Rezando o terço ao entardecer." onChange={(e) => mudar(p.chave, "desc", e.target.value)} />
                  </label>
                  <button type="button" className="pg-remover" onClick={() => remover(p.chave)} aria-label={`Remover ${p.nome || "este programa"}`}>
                    Remover
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="dio-btn-leve" onClick={() => acrescentar(dia)}>
              + Acrescentar programa em {titulo.toLowerCase()}
            </button>
          </section>
        );
      })}

      <div className="pg-salvar">
        {aviso && <p className={aviso.tipo === "ok" ? "pg-ok" : "bs-erro"}>{aviso.texto}</p>}
        <button type="button" className="dio-btn" onClick={salvar} disabled={salvando || !mudou}>
          {salvando ? "Salvando…" : mudou ? "Salvar programação" : "Nada para salvar"}
        </button>
      </div>
    </div>
  );
}
