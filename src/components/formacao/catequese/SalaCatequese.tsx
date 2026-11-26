"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Janela } from "@/components/InfoModais";
import { BotaoBiblia } from "./CatequeseTopo";
import { DINAMICAS_ADULTOS, DINAMICAS_CRIANCAS, EXPERIENCIAS, HISTORIAS, PARABOLAS, type Atividade, type Historia, type Parabola } from "./conteudo";

type Item = { tipo: "atividade"; dado: Atividade } | { tipo: "parabola"; dado: Parabola } | { tipo: "historia"; dado: Historia };

type Categoria = { id: string; nome: string; curto: string; descricao: string; itens: Item[] };

const atividades = (l: Atividade[]): Item[] => l.map((dado) => ({ tipo: "atividade", dado }));

const CATEGORIAS: Categoria[] = [
  {
    id: "criancas",
    nome: "Dinâmicas para crianças",
    curto: "Crianças",
    descricao: "Brincadeiras com propósito para a sala de catequese: cada uma termina numa conversa e numa passagem da Bíblia.",
    itens: atividades(DINAMICAS_CRIANCAS),
  },
  {
    id: "adultos",
    nome: "Adultos e Crisma",
    curto: "Adultos e Crisma",
    descricao: "Dinâmicas de partilha e silêncio para jovens da Crisma e catequese de adultos: menos brincadeira, mais profundidade.",
    itens: atividades(DINAMICAS_ADULTOS),
  },
  {
    id: "experiencias",
    nome: "Experiências do agir de Cristo",
    curto: "Experiências",
    descricao: "Pequenos experimentos com coisas de casa que tornam visível o que Jesus faz em nós. Teste antes do encontro.",
    itens: atividades(EXPERIENCIAS),
  },
  {
    id: "parabolas",
    nome: "Parábolas de Jesus",
    curto: "Parábolas",
    descricao: "As histórias que o próprio Jesus contava, com a mensagem, perguntas para conversar e uma dica para as crianças.",
    itens: PARABOLAS.map((dado) => ({ tipo: "parabola", dado })),
  },
  {
    id: "historias",
    nome: "Histórias contadas pelos padres",
    curto: "Histórias",
    descricao: "Histórias que padres e catequistas contam há gerações nas homilias e retiros, e vidas de santos que ensinam sem precisar de sermão.",
    itens: HISTORIAS.map((dado) => ({ tipo: "historia", dado })),
  },
];

const sem = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u00ad]/g, "")
    .toLowerCase();

function textoDe(i: Item) {
  if (i.tipo === "atividade") return [i.dado.titulo, i.dado.objetivo, i.dado.publico, ...i.dado.materiais].join(" ");
  if (i.tipo === "parabola") return [i.dado.titulo, i.dado.resumo, i.dado.mensagem, i.dado.biblia.ref].join(" ");
  return [i.dado.titulo, i.dado.origem, i.dado.licao, ...i.dado.texto].join(" ");
}

function resumoDe(i: Item) {
  if (i.tipo === "atividade") return i.dado.objetivo;
  if (i.tipo === "parabola") return i.dado.mensagem;
  return i.dado.licao;
}

function chipsDe(i: Item) {
  if (i.tipo === "atividade") return [i.dado.publico, i.dado.tempo];
  if (i.tipo === "parabola") return [i.dado.biblia.ref];
  return [i.dado.origem];
}

/** Imprime só o conteúdo da janela, num iframe oculto, para o catequista levar a folha ao encontro. */
function imprimir(el: HTMLElement | null, titulo: string) {
  if (!el) return;
  const f = document.createElement("iframe");
  f.setAttribute("aria-hidden", "true");
  f.style.cssText = "position:fixed;width:0;height:0;border:0;right:0;bottom:0";
  document.body.appendChild(f);
  const doc = f.contentDocument!;
  doc.open();
  doc.write(
    `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${titulo}</title><style>body{font:15px/1.55 Georgia,serif;color:#111;margin:28px}h1{font:800 22px system-ui,sans-serif;margin:0 0 4px}h3{font:800 14px system-ui,sans-serif;text-transform:uppercase;letter-spacing:.06em;margin:18px 0 6px}ul,ol{padding-left:22px}li{margin:3px 0}button,.ct-sem-impressao{display:none!important}.ct-chips span{display:inline-block;border:1px solid #999;border-radius:99px;padding:1px 9px;margin-right:6px;font:12px system-ui,sans-serif}.ct-cuidado,.ct-dica{border:1px solid #999;border-radius:8px;padding:8px 12px}</style></head><body><h1>${titulo}</h1>${el.innerHTML}<p style="margin-top:28px;font:12px system-ui,sans-serif;color:#555">Portal Católico · Sala de catequese</p></body></html>`,
  );
  doc.close();
  f.contentWindow!.focus();
  f.contentWindow!.print();
  setTimeout(() => f.remove(), 1000);
}

function Lista({ titulo, itens, numerada = false }: { titulo: string; itens: string[]; numerada?: boolean }) {
  const Tag = numerada ? "ol" : "ul";
  return (
    <>
      <h3>{titulo}</h3>
      <Tag className={numerada ? "ct-passos-lista" : "ct-conversa"}>
        {itens.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </Tag>
    </>
  );
}

function Ouvir({ texto }: { texto: string }) {
  const [falando, setFalando] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  if (typeof window !== "undefined" && !("speechSynthesis" in window)) return null;
  return (
    <button
      type="button"
      className="btn btn-soft"
      aria-pressed={falando}
      onClick={() => {
        const s = window.speechSynthesis;
        s.cancel();
        if (falando) return setFalando(false);
        const u = new SpeechSynthesisUtterance(texto.replace(/\u00ad/g, ""));
        u.lang = "pt-BR";
        u.rate = 0.95;
        u.onend = u.onerror = () => setFalando(false);
        setFalando(true);
        s.speak(u);
      }}
    >
      {falando ? "Parar a leitura" : "Ouvir a história"}
    </button>
  );
}

function Conteudo({ item, fechar }: { item: Item; fechar: () => void }) {
  if (item.tipo === "atividade") {
    const a = item.dado;
    return (
      <>
        <p className="ct-resumo">{a.objetivo}</p>
        {a.cuidado && (
          <p className="ct-cuidado" role="note">
            <b>Atenção:</b> {a.cuidado}
          </p>
        )}
        <h3>Materiais</h3>
        <ul className="ct-materiais">
          {a.materiais.map((m) => (
            <li key={m}>
              <label>
                <input type="checkbox" />
                <span>{m}</span>
              </label>
            </li>
          ))}
        </ul>
        <Lista titulo="Passo a passo" itens={a.passos} numerada />
        <Lista titulo="Para conversar depois" itens={a.conversa} />
        {a.biblia && (
          <div className="ct-acoes ct-sem-impressao">
            <BotaoBiblia passagem={a.biblia} antes={fechar} className="btn btn-gold" />
          </div>
        )}
      </>
    );
  }

  if (item.tipo === "parabola") {
    const p = item.dado;
    return (
      <>
        <p className="ct-resumo">{p.resumo}</p>
        <h3>A mensagem</h3>
        <p>{p.mensagem}</p>
        <p className="ct-dica">
          <b>Com as crianças:</b> {p.criancas}
        </p>
        <Lista titulo="Para conversar" itens={p.conversa} />
        <div className="ct-acoes ct-sem-impressao">
          <BotaoBiblia passagem={p.biblia} antes={fechar} className="btn btn-gold" />
        </div>
      </>
    );
  }

  const h = item.dado;
  return (
    <>
      <div className="ct-historia">
        {h.texto.map((t) => (
          <p key={t}>{t}</p>
        ))}
      </div>
      <p className="ct-dica">
        <b>A lição:</b> {h.licao}
      </p>
      <Lista titulo="Para conversar" itens={h.conversa} />
      <div className="ct-acoes ct-sem-impressao">
        <Ouvir texto={[h.titulo, ...h.texto].join(" ")} />
        {h.biblia && <BotaoBiblia passagem={h.biblia} antes={fechar} className="btn btn-gold" />}
      </div>
    </>
  );
}

/** Banco de dinâmicas, experiências, parábolas e histórias para o catequista usar no encontro. */
export function SalaCatequese() {
  const [cat, setCat] = useState(CATEGORIAS[0].id);
  const [busca, setBusca] = useState("");
  const [aberto, setAberto] = useState<{ item: Item; cat: Categoria } | null>(null);
  const corpo = useRef<HTMLDivElement>(null);

  const categoria = CATEGORIAS.find((c) => c.id === cat)!;
  const termo = sem(busca.trim());
  const itens = useMemo(() => {
    if (!termo) return categoria.itens.map((item) => ({ item, cat: categoria }));
    const raiz = termo.length > 5 ? termo.slice(0, -2) : termo;
    return CATEGORIAS.flatMap((c) => c.itens.filter((i) => sem(textoDe(i)).includes(raiz)).map((item) => ({ item, cat: c })));
  }, [termo, categoria]);

  const fechar = () => setAberto(null);
  const sortear = () => {
    const l = categoria.itens;
    setAberto({ item: l[Math.floor(Math.random() * l.length)], cat: categoria });
  };

  return (
    <section className="sec ct-sala scroll-mt-28" id="sala-catequese" aria-labelledby="sala-catequese-titulo">
      <div className="max-w-site">
        <div className="ct-sala-cab">
          <div>
            <span className="eyebrow">Para o catequista</span>
            <h2 id="sala-catequese-titulo">Sala de catequese</h2>
            <p className="lead">Dinâmicas, experiências, parábolas e histórias prontas para o encontro: materiais, passo a passo e perguntas para conversar. Abra, imprima e leve para a sala.</p>
          </div>
          <div className="ct-ferramentas">
            <label className="ct-busca">
              <span className="sr-only">Buscar na sala de catequese</span>
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar: perdão, Espírito Santo, vela…" />
            </label>
            <button type="button" className="btn btn-gold" onClick={sortear}>
              Sortear uma
            </button>
          </div>
        </div>

        <div className="ct-abas" role="tablist" aria-label="Tipo de conteúdo">
          {CATEGORIAS.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={!termo && c.id === cat}
              className={`ct-aba ct-cor-${c.id}`}
              onClick={() => {
                setCat(c.id);
                setBusca("");
              }}
            >
              <b>{c.curto}</b>
              <span>{c.itens.length}</span>
            </button>
          ))}
        </div>

        <p className="ct-descricao" aria-live="polite">
          {termo ? (itens.length ? `${itens.length} resultado${itens.length > 1 ? "s" : ""} para “${busca.trim()}”` : `Nada encontrado para “${busca.trim()}”. Tente outra palavra.`) : categoria.descricao}
        </p>

        <ul className="ct-grade">
          {itens.map(({ item, cat: c }) => (
            <li key={`${c.id}-${item.dado.id}`}>
              <button type="button" className={`ct-cartao ct-cor-${c.id}`} onClick={() => setAberto({ item, cat: c })}>
                <small>{c.curto}</small>
                <b>{item.dado.titulo}</b>
                <span className="ct-cartao-texto">{resumoDe(item)}</span>
                <span className="ct-chips">
                  {chipsDe(item).map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Janela aberta={aberto !== null} onFechar={fechar} titulo={aberto?.item.dado.titulo ?? "Sala de catequese"} subtitulo={aberto?.cat.nome} className={`ct-janela ct-cor-${aberto?.cat.id ?? "criancas"}`}>
        {aberto && (
          <div className="ct-janela-corpo" ref={corpo} key={`${aberto.cat.id}-${aberto.item.dado.id}`}>
            <p className="ct-chips">
              {chipsDe(aberto.item).map((t) => (
                <span key={t}>{t}</span>
              ))}
            </p>
            <Conteudo item={aberto.item} fechar={fechar} />
            <div className="ct-acoes ct-sem-impressao">
              <button type="button" className="btn btn-soft" onClick={() => imprimir(corpo.current, aberto.item.dado.titulo)}>
                Imprimir
              </button>
              {!termo && (
                <button type="button" className="btn btn-soft" onClick={sortear}>
                  Sortear outra
                </button>
              )}
            </div>
          </div>
        )}
      </Janela>
    </section>
  );
}
