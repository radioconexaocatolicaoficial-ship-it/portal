"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { FONTES, getPrefs, getPrefsServer, PADRAO, type Prefs, setPrefs, subscribe, type Tema, temaEfetivo } from "./prefs";
import { alvoDaPagina, estaFalando, estaFalandoServer, lerGuiado, pararLeitura, subscribeVoz, suportaVoz } from "./speech";

const usePrefs = () => useSyncExternalStore(subscribe, getPrefs, getPrefsServer);
const useFalando = () => useSyncExternalStore(subscribeVoz, estaFalando, estaFalandoServer);
const useMontado = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

/* ---------- Ícones ---------- */
const SolIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const LuaIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
  </svg>
);
const AcessoIcon = ({ className = "size-6" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="7.2" r="1.3" fill="currentColor" stroke="none" />
    <path d="M7.5 9.8 12 11l4.5-1.2M12 11v3.2M12 14.2l-2.3 4M12 14.2l2.3 4" />
  </svg>
);
const VozIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
  </svg>
);
const PararIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="currentColor">
    <rect x="6" y="6" width="12" height="12" rx="2" />
  </svg>
);

/* ---------- Botão rápido de tema claro/escuro ---------- */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const prefs = usePrefs();
  const montado = useMontado();
  const escuro = montado && temaEfetivo(prefs) === "escuro";
  return (
    <button
      type="button"
      className={`a11y-icon-btn ${className}`}
      onClick={() => setPrefs({ tema: escuro ? "claro" : "escuro" })}
      aria-pressed={escuro}
      aria-label="Tema escuro"
      title={escuro ? "Voltar ao tema claro" : "Ativar o tema escuro"}
    >
      {escuro ? <SolIcon /> : <LuaIcon />}
    </button>
  );
}

/* ---------- Leitura em voz alta ---------- */
export function ReadAloudButton({ label = "Ouvir esta página", className = "" }: { label?: string; className?: string }) {
  const falando = useFalando();
  const montado = useMontado();
  if (!montado || !suportaVoz()) return null;
  return (
    <button
      type="button"
      className={`read-aloud ${className}`}
      aria-pressed={falando}
      onClick={() => (falando ? pararLeitura() : lerGuiado(alvoDaPagina()))}
    >
      {falando ? <PararIcon /> : <VozIcon />}
      {falando ? "Parar leitura" : label}
    </button>
  );
}

/* ---------- "Ouvir" em cada seção ---------- */
/** Botão que lê em voz alta a seção onde está (ou a página inteira, no título da página). */
export function OuvirSecao({ pagina = false, className = "" }: { pagina?: boolean; className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [ativo, setAtivo] = useState(false);
  const montado = useMontado();
  useEffect(
    () =>
      subscribeVoz(() => {
        if (!estaFalando()) setAtivo(false);
      }),
    [],
  );
  if (!montado || !suportaVoz()) return null;
  const ouvir = () => {
    if (ativo) {
      pararLeitura();
      return;
    }
    const b = ref.current;
    if (!b) return;
    const alvo = pagina ? alvoDaPagina() : (b.closest<HTMLElement>("section, article, aside") ?? b.parentElement);
    if (!alvo) return;
    lerGuiado(alvo);
    setAtivo(true);
  };
  return (
    <button
      ref={ref}
      type="button"
      onClick={ouvir}
      className={`ouvir-secao ${className}`}
      aria-pressed={ativo}
      aria-label={ativo ? "Parar a leitura" : pagina ? "Ouvir esta página" : "Ouvir esta seção"}
    >
      {ativo ? <PararIcon /> : <VozIcon />}
      <span>{ativo ? "Parar" : "Ouvir"}</span>
    </button>
  );
}

/* ---------- Painel de acessibilidade ---------- */
const NOME_FONTE: Record<number, string> = { 100: "Normal", 112.5: "Grande", 125: "Maior", 150: "Máximo" };
const TEMAS: { v: Tema; nome: string; dica: string }[] = [
  { v: "claro", nome: "Claro", dica: "Fundo branco" },
  { v: "escuro", nome: "Escuro", dica: "Menos brilho" },
  { v: "auto", nome: "Automático", dica: "Segue o aparelho" },
];
const OPCOES: { k: keyof Pick<Prefs, "contraste" | "movimento" | "links" | "espaco" | "toque">; nome: string; dica: string }[] = [
  { k: "contraste", nome: "Alto contraste", dica: "Textos e bordas mais fortes, para baixa visão." },
  { k: "movimento", nome: "Sem movimento", dica: "Para fotossensibilidade: tira animações, piscadas e o fundo que se move, e suaviza o brilho das fotos." },
  { k: "links", nome: "Destacar links", dica: "Sublinha tudo o que é clicável." },
  { k: "espaco", nome: "Espaçamento de leitura", dica: "Mais espaço entre letras, palavras e linhas. Ajuda pessoas com dislexia." },
  { k: "toque", nome: "Ouvir ao tocar", dica: "Toque em qualquer texto do site para ouvi-lo. Num link, o primeiro toque lê e o segundo abre." },
];

export function A11yButton({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const prefs = usePrefs();
  const montado = useMontado();
  const id = useId();
  const p = montado ? prefs : PADRAO;
  const ativo = montado && JSON.stringify(prefs) !== JSON.stringify(PADRAO);

  const abrir = () => ref.current?.showModal();
  const fechar = () => ref.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        className={compact ? `a11y-icon-btn ${className}` : `a11y-btn ${className}`}
        aria-haspopup="dialog"
        aria-label={compact ? "Acessibilidade: tamanho do texto, tema escuro, contraste e leitura em voz alta" : undefined}
        title="Acessibilidade"
      >
        <AcessoIcon className={compact ? "size-6" : "size-5"} />
        {!compact && <span className="hidden xl:inline">Acessibilidade</span>}
        {ativo && <span className="a11y-dot" aria-hidden="true" />}
      </button>

      <dialog
        ref={ref}
        className="a11y-panel"
        aria-labelledby={`${id}-t`}
        onClick={(e) => {
          // Toque fora do painel fecha.
          if (e.target === e.currentTarget) fechar();
        }}
      >
        <div className="a11y-panel-inner">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id={`${id}-t`} className="headline text-[1.75rem] font-extrabold leading-none">
                Acessibilidade
              </h2>
              <p className="mt-1.5 text-[0.95rem] text-[var(--tinta-2)]">Ajuste o portal do seu jeito. Fica salvo neste aparelho.</p>
            </div>
            <button type="button" onClick={fechar} className="a11y-close" aria-label="Fechar o painel de acessibilidade">
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <fieldset className="a11y-group">
            <legend>Tamanho do texto</legend>
            <div className="a11y-seg a11y-seg-4">
              {FONTES.map((f) => (
                <label key={f}>
                  <input type="radio" name={`${id}-fonte`} checked={p.fonte === f} onChange={() => setPrefs({ fonte: f })} />
                  <span>
                    <span aria-hidden="true" style={{ fontSize: `${0.85 + (f - 100) / 100}rem` }} className="font-extrabold">
                      A
                    </span>
                    <small>{NOME_FONTE[f]}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="a11y-group">
            <legend>Tema</legend>
            <div className="a11y-seg">
              {TEMAS.map((t) => (
                <label key={t.v}>
                  <input type="radio" name={`${id}-tema`} checked={p.tema === t.v} onChange={() => setPrefs({ tema: t.v })} />
                  <span>
                    <strong>{t.nome}</strong>
                    <small>{t.dica}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <ul className="a11y-switches">
            {OPCOES.map((o) => (
              <li key={o.k}>
                <button type="button" role="switch" aria-checked={p[o.k]} onClick={() => setPrefs({ [o.k]: !p[o.k] })} aria-describedby={`${id}-${o.k}`}>
                  <span className="min-w-0 flex-1 text-left">
                    <strong className="block">{o.nome}</strong>
                    <span id={`${id}-${o.k}`} className="block text-[0.88rem] font-normal text-[var(--tinta-2)]">
                      {o.dica}
                    </span>
                  </span>
                  <span className="a11y-switch" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>

          <div className="a11y-group">
            <p className="a11y-legend">Leitura em voz alta</p>
            <ReadAloudButton className="w-full justify-center" />
            <p className="mt-2 text-[0.88rem] text-[var(--tinta-2)]">
              Usa a voz do seu aparelho. O portal também funciona com leitores de tela como NVDA, TalkBack e VoiceOver.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={fechar} className="pill-btn flex-1 justify-center">
              Pronto
            </button>
            <button type="button" onClick={() => setPrefs(PADRAO)} className="a11y-secundario flex-1" disabled={!ativo}>
              Restaurar padrão
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
