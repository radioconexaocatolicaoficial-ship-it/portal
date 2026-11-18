"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "../icons";
import { usePlayer } from "../player/PlayerProvider";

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
  { id: "noticias", label: "Notícias" },
  { id: "paroquias", label: "Paróquias" },
];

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
        {visiveis.map((p) => {
          const id = p.link;
          const aberto = aberta === id;
          return (
            <li key={id} className="bs-paroquia">
              {p.foto ? <img src={p.foto} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className="bs-paroquia-sem-foto" aria-hidden="true">✝</span>}
              <div className="bs-paroquia-corpo">
                <span className="dio-tipo">{p.cidade}</span>
                <h3>{p.nome}</h3>
                {p.endereco && <p className="dio-onde">{p.endereco}</p>}
                {p.telefone && (
                  <p className="dio-onde">
                    <a href={`tel:${p.telefone.replace(/\D/g, "")}`}>{p.telefone}</a>
                  </p>
                )}
                {(p.missas.length > 0 || p.clero.length > 0) && (
                  <button type="button" className="bs-paroquia-mais" aria-expanded={aberto} onClick={() => setAberta(aberto ? null : id)}>
                    {aberto ? "Fechar" : "Missas e clero"}
                  </button>
                )}
                {aberto && (
                  <div className="bs-paroquia-detalhe">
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
                )}
                <p className="dio-links">
                  <a href={p.link} target="_blank" rel="noopener">
                    Página da paróquia
                  </a>
                  {p.endereco && (
                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.nome}, ${p.endereco}`)}`} target="_blank" rel="noopener">
                      Mapa
                    </a>
                  )}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      {visiveis.length === 0 && <p className="dio-vazio">Nenhuma paróquia encontrada. Tente outro nome ou bairro.</p>}
    </div>
  );
}
