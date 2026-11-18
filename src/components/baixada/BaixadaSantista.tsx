"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "../icons";
import { usePlayer } from "../player/PlayerProvider";
import { Janela } from "../InfoModais";

export type Paroquia = {
  nome: string;
  cidade: string;
  foto: string | null;
  telefone: string | null;
  endereco: string | null;
  clero: string[];
  missas: string[];
  link: string;
};

const SECOES = [
  { id: "eventos", label: "Eventos" },
  { id: "noticias", label: "Notícias" },
  { id: "bispo", label: "Bispo" },
  { id: "paroquias", label: "Paróquias" },
];

export type Clerigo = {
  nome: string;
  tipo: "Diocesano" | "Religioso" | "Diácono";
  foto: string | null;
  nascimento: string | null;
  ordenacao: string | null;
  link: string | null;
  paroquias: { nome: string; cidade: string; funcao: string }[];
};

const semAcento = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/** Submenu fixo no mesmo estilo do site da rádio, com play à direita. */
export function SubMenuBaixada({ extras = [] }: { extras?: { id: string; label: string }[] }) {
  // Os extras (ex.: Avisos) só aparecem quando a seção existe na página (o conteúdo chega depois).
  const [presentes, setPresentes] = useState<string[]>([]);
  useEffect(() => {
    const ver = () => setPresentes(extras.filter((e) => document.getElementById(e.id)).map((e) => e.id));
    ver();
    const mo = new MutationObserver(ver);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const itens = [...SECOES, ...extras.filter((e) => presentes.includes(e.id))];
  const [atual, setAtual] = useState(itens[0].id);
  const { toggle, isPlaying, isCurrent, status, live } = usePlayer();
  const tocando = isPlaying(live);
  const lista = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (es) => {
        const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (v) setAtual(v.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    itens.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presentes.length]);

  useEffect(() => {
    const ul = lista.current;
    const el = ul?.querySelector<HTMLElement>('[aria-current="true"]');
    if (ul && el) ul.scrollTo({ left: el.offsetLeft - (ul.clientWidth - el.clientWidth) / 2, behavior: "smooth" });
  }, [atual]);

  return (
    <nav aria-label="Navegação da Diocese de Santos" className="dio-sub">
      <div className="dio-sub-inner max-w-site">
        <span className="dio-sub-marca">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v18M7 8h10" />
          </svg>
          Diocese de Santos
        </span>
        <ul ref={lista} className="dio-sub-lista">
          {itens.map((i) => (
            <li key={i.id}>
              <a href={`#${i.id}`} className="dio-sub-link" aria-current={atual === i.id ? "true" : undefined}>
                {i.label}
              </a>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => toggle(live)} className="dio-sub-play" aria-pressed={tocando} aria-label={tocando ? "Pausar a rádio" : "Ouvir a rádio ao vivo"}>
          {isCurrent(live) && status === "loading" ? <span className="spinner" /> : tocando ? <PauseIcon className="size-4" /> : <PlayIcon className="ml-0.5 size-4" />}
        </button>
      </div>
    </nav>
  );
}

/** Janela com tudo da paróquia: foto, endereço, telefone, mapa, missas e clero. */
function JanelaParoquia({ p, onFechar }: { p: Paroquia | null; onFechar: () => void }) {
  const lugar = p ? `${p.nome}, ${(p.endereco ?? p.cidade).replace(/\s*\|\s*/g, ", ")}` : "";
  return (
    <Janela aberta={Boolean(p)} onFechar={onFechar} titulo={p?.nome ?? "Paróquia"} subtitulo={p ? `${p.cidade}, Diocese de Santos` : undefined} className="bs-janela">
      {p && (
        <div className="bs-janela-corpo">
          {p.foto && <img src={p.foto} alt={`Fachada da ${p.nome}`} className="bs-janela-foto" referrerPolicy="no-referrer" />}
          <div className="bs-janela-grade">
            <div>
              {p.endereco && (
                <>
                  <h4>Endereço</h4>
                  <p>{p.endereco}</p>
                </>
              )}
              {p.telefone && (
                <>
                  <h4>Telefone</h4>
                  <p>
                    <a href={`tel:${p.telefone.replace(/\D/g, "")}`} className="underline">
                      {p.telefone}
                    </a>
                  </p>
                </>
              )}
              {p.missas.length > 0 && (
                <>
                  <h4>Horários de missas</h4>
                  <ul>
                    {p.missas.map((m, k) => (
                      <li key={k}>{m}</li>
                    ))}
                  </ul>
                </>
              )}
              {p.clero.length > 0 && (
                <>
                  <h4>Clero</h4>
                  <ul>
                    {p.clero.map((m, k) => (
                      <li key={k}>{m}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            {p.endereco && (
              <div>
              <iframe
                className="bs-janela-mapa"
                title={`Mapa: ${p.nome}`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(lugar)}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            <div className="bs-rotas">
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(lugar)}&travelmode=driving`} target="_blank" rel="noopener" className="bs-rota bs-rota-carro">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2.5M19 16v2.5M3.5 11h17M8 13.5h.01M16 13.5h.01" />
                </svg>
                Rota de carro ou moto
              </a>
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(lugar)}&travelmode=transit`} target="_blank" rel="noopener" className="bs-rota">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 3h12a2 2 0 0 1 2 2v12H4V5a2 2 0 0 1 2-2ZM4 11h16M4 7h16M7 17v3M17 17v3M7.5 14h.01M16.5 14h.01" />
                </svg>
                Como chegar de transporte público
              </a>
            </div>
              </div>
            )}
          </div>
          <p className="bs-janela-nota">Dados do site oficial da Diocese de Santos. Confirme os horários com a paróquia.</p>
        </div>
      )}
    </Janela>
  );
}

/** Todas as paróquias da Diocese de Santos, por cidade, com busca. */
export function Paroquias({ paroquias }: { paroquias: Paroquia[] }) {
  const cidades = useMemo(() => [...new Set(paroquias.map((p) => p.cidade))], [paroquias]);
  const [cidade, setCidade] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [aberta, setAberta] = useState<string | null>(null);

  const visiveis = paroquias.filter((p) => {
    if (cidade && p.cidade !== cidade) return false;
    const q = semAcento(busca.trim());
    return !q || semAcento(`${p.nome} ${p.cidade} ${p.endereco ?? ""} ${p.clero.join(" ")}`).includes(q);
  });

  return (
    <div>
      <div className="dio-cabeca mt-4">
        <div className="dio-chips !mt-0" role="group" aria-label="Cidades">
          <button type="button" className="dio-chip" aria-pressed={cidade === null} onClick={() => setCidade(null)}>
            Todas <small>{paroquias.length}</small>
          </button>
          {cidades.map((c) => (
            <button key={c} type="button" className="dio-chip" aria-pressed={cidade === c} onClick={() => setCidade(c)}>
              {c} <small>{paroquias.filter((p) => p.cidade === c).length}</small>
            </button>
          ))}
        </div>
        <label className="dio-campo dio-campo-curto">
          <span className="sr-only">Buscar paróquia</span>
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar paróquia, bairro ou padre" autoComplete="off" />
        </label>
      </div>

      <ul className="bs-paroquias">
        {visiveis.map((p) => (
          <li key={p.link}>
            <button type="button" className="bs-paroquia" onClick={() => setAberta(p.link)} aria-haspopup="dialog">
              {p.foto ? <img src={p.foto} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className="bs-paroquia-sem-foto" aria-hidden="true">✝</span>}
              <span className="bs-paroquia-corpo">
                <span className="dio-tipo">{p.cidade}</span>
                <span className="bs-paroquia-nome">{p.nome}</span>
                {p.endereco && <span className="dio-onde">{p.endereco}</span>}
                <span className="bs-paroquia-mais">Missas, contato e mapa</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <JanelaParoquia p={paroquias.find((x) => x.link === aberta) ?? null} onFechar={() => setAberta(null)} />
      {visiveis.length === 0 && <p className="dio-vazio">Nenhuma paróquia encontrada. Tente outro nome ou bairro.</p>}
    </div>
  );
}

const TIPOS_CLERO: { id: Clerigo["tipo"] | null; label: string }[] = [
  { id: null, label: "Todos" },
  { id: "Diocesano", label: "Padres diocesanos" },
  { id: "Religioso", label: "Padres religiosos" },
  { id: "Diácono", label: "Diáconos" },
];

/** Todo o clero da diocese, com a paróquia onde cada um atua; filtro por tipo e por cidade, e busca. */
export function Padres({ clero }: { clero: Clerigo[] }) {
  const [tipo, setTipo] = useState<Clerigo["tipo"] | null>(null);
  const [cidade, setCidade] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [todos, setTodos] = useState(false);
  const cidades = useMemo(() => [...new Set(clero.flatMap((c) => c.paroquias.map((p) => p.cidade)))].sort((a, b) => a.localeCompare(b, "pt")), [clero]);

  const visiveis = clero.filter((c) => {
    if (tipo && c.tipo !== tipo) return false;
    if (cidade && !c.paroquias.some((p) => p.cidade === cidade)) return false;
    const q = semAcento(busca.trim());
    return !q || semAcento(`${c.nome} ${c.paroquias.map((p) => `${p.nome} ${p.cidade}`).join(" ")}`).includes(q);
  });
  const LIMITE = 24;
  const mostrados = todos || busca || cidade ? visiveis : visiveis.slice(0, LIMITE);

  return (
    <div>
      <div className="dio-chips" role="group" aria-label="Tipo">
        {TIPOS_CLERO.map((t) => (
          <button key={t.label} type="button" className="dio-chip" aria-pressed={tipo === t.id} onClick={() => setTipo(t.id)}>
            {t.label} <small>{t.id ? clero.filter((c) => c.tipo === t.id).length : clero.length}</small>
          </button>
        ))}
      </div>
      <div className="dio-cabeca mt-3">
        <label className="dio-select">
          <span className="sr-only">Cidade</span>
          <select value={cidade ?? ""} onChange={(e) => setCidade(e.target.value || null)}>
            <option value="">Todas as cidades</option>
            {cidades.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="dio-campo dio-campo-curto">
          <span className="sr-only">Buscar padre ou paróquia</span>
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar padre ou paróquia" autoComplete="off" />
        </label>
      </div>

      <ul className="bs-clero">
        {mostrados.map((c) => (
          <li key={`${c.nome}${c.link}`} className="bs-padre">
            {c.foto ? <img src={c.foto} alt={`Foto de ${c.nome}`} loading="lazy" referrerPolicy="no-referrer" /> : <span className="bs-padre-sem-foto" aria-hidden="true">✝</span>}
            <div className="bs-padre-corpo">
              <span className="dio-tipo">{c.tipo === "Diácono" ? "Diácono" : `Padre ${c.tipo.toLowerCase()}`}</span>
              <h3>{c.nome}</h3>
              {c.paroquias.length > 0 ? (
                <ul className="bs-padre-paroquias">
                  {c.paroquias.map((p) => (
                    <li key={p.nome + p.cidade}>
                      {p.funcao && <strong>{p.funcao}: </strong>}
                      {p.nome}, {p.cidade}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="bs-padre-sem">Sem paróquia indicada no site da diocese</p>
              )}
              {c.ordenacao && <p className="bs-padre-data">Ordenação: {c.ordenacao}</p>}
            </div>
          </li>
        ))}
      </ul>
      {visiveis.length === 0 && <p className="dio-vazio">Ninguém encontrado. Tente outro nome ou paróquia.</p>}
      {!todos && !busca && !cidade && visiveis.length > LIMITE && (
        <button type="button" className="dio-btn-leve mt-4" onClick={() => setTodos(true)}>
          Ver todos os {visiveis.length}
        </button>
      )}
    </div>
  );
}
