"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

export type AbaFormacao = {
  /** Âncora da primeira seção da aba (links como #id abrem a aba). */
  id: string;
  /** Endereço próprio da aba (ex.: /bibliacatolica): vira o endereço ao abrir a aba. */
  rota?: string;
  /** A aba é um atalho para outra página (ex.: a Bíblia abre o app da Bíblia). */
  link?: string;
  rotulo: string;
  /** Frase curta do card. */
  descricao: string;
  d: string;
  /** Todas as âncoras de seções dentro da aba (links como #biblia abrem a aba certa). */
  ancoras: string[];
  conteudo: React.ReactNode;
  /** Conteúdo da aba que fica depois do banner da rádio (fora do bloco das abas). */
  depois?: React.ReactNode;
};

const EVENTO = "formacao:aba";
const assinar = (avisar: () => void) => {
  window.addEventListener("hashchange", avisar);
  window.addEventListener("popstate", avisar);
  window.addEventListener(EVENTO, avisar);
  return () => {
    window.removeEventListener("hashchange", avisar);
    window.removeEventListener("popstate", avisar);
    window.removeEventListener(EVENTO, avisar);
  };
};
/** Endereço atual: caminho + "#" + âncora (o caminho escolhe a aba; a âncora, a seção). */
const lerEndereco = () => `${window.location.pathname}#${decodeURIComponent(window.location.hash.slice(1))}`;

/**
 * Abas da página Formação: cada área fica num painel e só a aba aberta aparece.
 * Os painéis fechados continuam montados (escondidos), para não perder o que a pessoa preencheu.
 */
export function FormacaoAbas({ abas, inicial }: { abas: AbaFormacao[]; inicial?: string }) {
  const endereco = useSyncExternalStore(assinar, lerEndereco, () => "#");
  const i = endereco.indexOf("#");
  const caminho = endereco.slice(0, i);
  const hash = endereco.slice(i + 1);
  // Âncora de uma seção (#biblia) > endereço da aba (/bibliacatolica) > aba pedida pela página > primeira aba
  const ativa =
    abas.find((a) => hash && a.ancoras.includes(hash)) ??
    abas.find((a) => a.rota && a.rota === caminho) ??
    abas.find((a) => a.id === inicial) ??
    abas[0];
  const barra = useRef<HTMLDivElement>(null);
  const botoes = useRef<(HTMLButtonElement | null)[]>([]);

  // Ao abrir uma seção, ela para logo abaixo do cabeçalho do site, que muda de altura entre celular e computador.
  useEffect(() => {
    const cab = document.querySelector<HTMLElement>("header.site-header");
    const el = barra.current?.parentElement;
    if (!cab || !el) return;
    const medir = () => el.style.setProperty("--fm-topo", `${Math.round(cab.getBoundingClientRect().height)}px`);
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(cab);
    return () => obs.disconnect();
  }, []);

  // Ao abrir uma aba (ou seguir um link #secao), leva até a seção, logo abaixo das abas.
  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash)?.scrollIntoView({ block: "start" });
  }, [hash]);

  const abrir = (a: AbaFormacao) => {
    if (a.link) {
      window.location.href = a.link;
      return;
    }
    if (a.rota) {
      if (a.id !== ativa.id || hash) history.pushState(null, "", a.rota);
      window.dispatchEvent(new Event(EVENTO));
      // Sem âncora no endereço, leva até a seção da aba aqui mesmo
      requestAnimationFrame(() => document.getElementById(a.id)?.scrollIntoView({ block: "start" }));
      return;
    }
    if (a.id === ativa.id && hash) return;
    history.pushState(null, "", `#${a.id}`);
    window.dispatchEvent(new Event(EVENTO));
  };

  const teclas = (e: React.KeyboardEvent, i: number) => {
    const destino = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    const n = (destino + abas.length) % abas.length;
    botoes.current[n]?.focus();
    if (!abas[n].link) abrir(abas[n]);
  };

  return (
    <>
      <div className="fm-abas-area">
        <div ref={barra} className="fm-abas-barra">
          <div className="max-w-site">
            <div className="fm-abas" role="tablist" aria-label="Áreas da Formação">
              {abas.map((a, i) => {
                const sel = a.id === ativa.id;
                return (
                  <button
                    key={a.id}
                    ref={(el) => {
                      botoes.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`fm-aba-${a.id}`}
                    aria-selected={sel}
                    aria-controls={`fm-painel-${a.id}`}
                    tabIndex={sel ? 0 : -1}
                    className="fm-aba"
                    onClick={() => abrir(a)}
                    onKeyDown={(e) => teclas(e, i)}
                  >
                    <span className="fm-aba-icone" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <path d={a.d} />
                      </svg>
                    </span>
                    <b className="fm-aba-titulo">{a.rotulo}</b>
                    <span className="fm-aba-texto">{a.descricao}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div className="fm-paineis">
          {abas.map((a) => (
            <div key={a.id} id={`fm-painel-${a.id}`} role="tabpanel" aria-labelledby={`fm-aba-${a.id}`} hidden={a.id !== ativa.id} className="fm-painel">
              {a.conteudo}
            </div>
          ))}
        </div>
      </div>
      {abas.map(
        (a) =>
          a.depois && (
            <div key={a.id} className="fm-depois" hidden={a.id !== ativa.id}>
              {a.depois}
            </div>
          ),
      )}
    </>
  );
}
