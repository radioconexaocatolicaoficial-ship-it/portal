"use client";

import Link from "next/link";
import { useState } from "react";
import { Janela } from "@/components/InfoModais";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { estrofesDoSalmo, linhasDe, useCelebracao, useLiturgia } from "@/components/liturgico/dados";
import { dataPorExtenso, MesCompacto } from "./calendario-comum";
import { type Resolvedor, vizinho } from "./calendario-livre";
import { NOME_GRAU } from "./festas";

/**
 * Salmista: o salmo responsorial de cada dia para ler, salmodiar ou cantar.
 * "Cantar" traz as melodias do dia com letra e cifra (no mesmo app das músicas, com troca de tom).
 */
type Modo = "ler" | "salmodiar" | "cantar";
const MODOS: { v: Modo; nome: string }[] = [
  { v: "ler", nome: "Ler" },
  { v: "salmodiar", nome: "Salmodiar" },
  { v: "cantar", nome: "Cantar" },
];

export function Salmista({
  resolver,
  iso,
  hoje,
  onEscolher,
  onFechar,
}: {
  resolver: Resolvedor;
  iso: string | null;
  hoje: string | null;
  onEscolher: (iso: string) => void;
  onFechar: () => void;
}) {
  const dia = iso ? resolver(iso) : null;
  const anterior = iso ? vizinho(resolver, iso, -1) : null;
  const seguinte = iso ? vizinho(resolver, iso, 1) : null;
  const [modo, setModo] = useState<Modo>("ler");
  const [verMes, setVerMes] = useState(false);
  const lit = useLiturgia(dia?.iso);
  const cel = useCelebracao(dia?.s);

  const salmo = lit && typeof lit === "object" ? lit.salmo : null;
  const estrofes = salmo ? estrofesDoSalmo(salmo.texto) : [];
  const refrao = salmo?.refrao?.trim();
  const melodias = cel && typeof cel === "object" ? cel.secoes.filter((s) => /^salmo/i.test(s.n)).flatMap((s) => s.musicas) : [];

  const escolher = (novo: string) => {
    setVerMes(false);
    onEscolher(novo);
  };

  return (
    <Janela
      aberta={Boolean(dia)}
      onFechar={onFechar}
      titulo="Salmista"
      className="ec-janela"
      subtitulo={
        dia && (
          <span className="flex flex-wrap items-center gap-2">
            <span className="first-letter:uppercase">{dia.iso === hoje ? `Hoje, ${dataPorExtenso(dia.iso)}` : dataPorExtenso(dia.iso)}</span>
            {dia.grau !== "comum" && <span className={`ec-grau grau-${dia.grau}`}>{NOME_GRAU[dia.grau]}</span>}
            <span className="w-full text-[var(--tinta-2)]">{dia.t}</span>
          </span>
        )
      }
    >
      {dia && (
        <>
          <div className="ec-nav">
            <button type="button" className="carrossel-seta-cal" onClick={() => anterior && escolher(anterior)} disabled={!anterior} aria-label="Dia anterior">
              ‹
            </button>
            <button type="button" className="ec-btn-mes ec-btn-mes-claro" onClick={() => setVerMes(!verMes)} aria-expanded={verMes}>
              <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
                <path d="M3.5 10h17M8 3v4M16 3v4" />
              </svg>
              {verMes ? "Fechar calendário" : "Escolher outro dia"}
            </button>
            <button type="button" className="carrossel-seta-cal" onClick={() => seguinte && escolher(seguinte)} disabled={!seguinte} aria-label="Próximo dia">
              ›
            </button>
          </div>
          {verMes && <MesCompacto resolver={resolver} escolhido={dia.iso} hoje={hoje} onEscolher={escolher} />}

          <div className="sl-modos mp-grupo" role="radiogroup" aria-label="Como usar o salmo">
            {MODOS.map((m) => (
              <button key={m.v} type="button" role="radio" aria-checked={modo === m.v} className="mp-opcao" onClick={() => setModo(m.v)}>
                {m.nome}
              </button>
            ))}
          </div>

          {lit === "carregando" ? (
            <p className="mt-5 text-[var(--tinta-2)]" role="status">
              Carregando o salmo…
            </p>
          ) : !salmo ? (
            <p className="mt-5 text-[var(--tinta-2)]">Não foi possível carregar o salmo deste dia. Tente de novo em instantes.</p>
          ) : (
            <section className="sl-salmo" aria-label={`Salmo responsorial, ${salmo.referencia}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="sl-ref">Salmo responsorial: {salmo.referencia}</p>
                <OuvirSecao />
              </div>

              {refrao && (
                <p className="sl-refrao">
                  <span className="sl-r" aria-label="Refrão">
                    R.
                  </span>{" "}
                  {refrao}
                </p>
              )}

              {modo === "ler" &&
                estrofes.map((e, k) => (
                  <div key={k} className="sl-estrofe">
                    <p>{e}</p>
                    {refrao && <p className="sl-volta">R.</p>}
                  </div>
                ))}

              {modo === "salmodiar" && (
                <>
                  <details className="sl-dica">
                    <summary>Como salmodiar</summary>
                    <ol>
                      <li>Escolha uma nota confortável e recite cada linha nela, sem pressa (é a “corda de recitação”).</li>
                      <li>Na última palavra de cada linha, desça um pouco a voz; no fim da estrofe, desça mais e faça uma pausa.</li>
                      <li>O povo responde com o refrão depois de cada estrofe. Cante o refrão uma vez antes, para todos aprenderem.</li>
                      <li>Respire nas barras e não corte as palavras: o texto manda no ritmo, não a melodia.</li>
                    </ol>
                  </details>
                  {estrofes.map((e, k) => (
                    <div key={k} className="sl-estrofe sl-linhas">
                      {linhasDe(e).map((l, j, todas) => (
                        <p key={j}>
                          {l}
                          <span className="sl-respira" aria-hidden="true">
                            {j === todas.length - 1 ? " ‖" : " |"}
                          </span>
                        </p>
                      ))}
                      {refrao && <p className="sl-volta">R. {refrao}</p>}
                    </div>
                  ))}
                </>
              )}

              {modo === "cantar" &&
                (cel === "carregando" ? (
                  <p className="mt-4 text-[var(--tinta-2)]" role="status">
                    Carregando as melodias…
                  </p>
                ) : melodias.length ? (
                  <>
                    <p className="mt-4 text-[0.92rem] text-[var(--tinta-2)]">Toque numa melodia para abrir a letra com cifra, mudar o tom e ver o vídeo.</p>
                    <ul className="sl-melodias">
                      {melodias.map(([s, t]) => (
                        <li key={s}>
                          <Link href={`/musicas/${encodeURIComponent(s)}`}>
                            <span>{t}</span>
                            <span className="sl-cifra" aria-hidden="true">
                              Letra e cifra
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="mt-4 text-[var(--tinta-2)]">
                    Ainda não há melodias para o salmo deste dia. Use “Salmodiar” ou procure o salmo na{" "}
                    <Link href="/musicas" className="font-bold text-[var(--acento)] underline">
                      busca de músicas
                    </Link>
                    .
                  </p>
                ))}
            </section>
          )}
        </>
      )}
    </Janela>
  );
}
