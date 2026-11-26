"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Janela } from "@/components/InfoModais";
import type { Celebracao, DiaCalendario } from "@/lib/musicas";
import { ehFimDeSemana, NOME_GRAU, rotuloMomento } from "./festas";
import { dataPorExtenso, MesCompacto, NavMes, useHoje } from "./calendario-comum";
import { buscarCelebracoes, criarResolvedor, type Resolvedor, vizinho } from "./calendario-livre";
import { Salmista } from "./Salmista";

/**
 * Espaço do Músico: o calendário do mês com todos os dias (sábados, domingos e festas em destaque).
 * Navega por qualquer mês e ano, passado ou futuro; tocar num dia abre os cantos sugeridos para cada momento da missa.
 */
export function MusicasCard({ dias }: { dias: DiaCalendario[] }) {
  const hoje = useHoje();
  const [nomes, setNomes] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    let vivo = true;
    buscarCelebracoes().then((n) => vivo && setNomes(n));
    return () => {
      vivo = false;
    };
  }, []);
  const resolver = useMemo(() => criarResolvedor(dias, nomes), [dias, nomes]);
  const [aberto, setAberto] = useState<string | null>(null);
  const [salmo, setSalmo] = useState<string | null>(null);
  const [verMes, setVerMes] = useState(false);
  const [mesEscolhido, setMesEscolhido] = useState<string | null>(null);
  const deHoje = hoje ? (resolver(hoje) ?? (vizinho(resolver, hoje, 1) ? resolver(vizinho(resolver, hoje, 1)!) : null)) : null;
  const mes = mesEscolhido ?? hoje?.slice(0, 7) ?? null;

  const abrir = (iso: string) => {
    setVerMes(false);
    setAberto(iso);
  };

  return (
    <section className="diocese-card musicas-card text-white" aria-labelledby="musicas-card-t">
      <svg viewBox="0 0 24 24" className="musicas-card-nota" aria-hidden="true" fill="currentColor">
        <path d="M9 18.5a3 3 0 1 1-2-2.83V5.5l12-2.5v12a3 3 0 1 1-2-2.83V7.1l-8 1.67Z" />
      </svg>
      <div className="ec-card">
        <div className="ec-card-info">
          <h2 id="musicas-card-t" className="headline text-[1.3rem] font-extrabold leading-tight">
            Espaço do Músico
          </h2>
          {deHoje ? (
            <p className="ec-card-hoje">
              <span className="font-bold text-[var(--ouro)]">{deHoje.iso === hoje ? "Hoje" : dataPorExtenso(deHoje.iso)}:</span> {deHoje.t}
            </p>
          ) : (
            <p className="ec-card-hoje">{hoje ? "O calendário das próximas missas está sendo atualizado." : "Os cantos de cada momento da missa."}</p>
          )}
          <div className="ec-card-botoes">
            {deHoje && (
              <button type="button" onClick={() => abrir(deHoje.iso)} className="pill-btn pill-gold">
                Cantos {deHoje.iso === hoje ? "de hoje" : "da próxima missa"}
              </button>
            )}
            {deHoje && (
              <button type="button" onClick={() => setSalmo(deHoje.iso)} className="musicas-card-btn">
                <svg viewBox="0 0 24 24" className="mr-1.5 size-4" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M12 3v11.5a3 3 0 1 1-2-2.83M12 3c2 2.5 5 3 6 6" />
                </svg>
                Salmista
              </button>
            )}
          </div>
          <Link href="/musicos" className="ec-card-busca">
            Buscar música
          </Link>
        </div>

        {/* Calendário do mês com todos os dias */}
        <div className="ec-card-cal">
          {mes ? <NavMes mes={mes} hoje={hoje} onMudar={setMesEscolhido} /> : <div className="ec-card-mes" />}
          <div className="ec-card-grade">
            {["D", "S", "T", "Q", "Q", "S", "S"].map((s, j) => (
              <span key={j} className={`ec-card-cab${j === 0 || j === 6 ? " fds" : ""}`} aria-hidden="true">
                {s}
              </span>
            ))}
            {mes
              ? (() => {
                  const [ano, m] = mes.split("-").map(Number);
                  const primeiro = new Date(ano, m - 1, 1).getDay();
                  const total = new Date(ano, m, 0).getDate();
                  return [
                    ...Array.from({ length: primeiro }, (_, j) => <span key={`v${j}`} aria-hidden="true" />),
                    ...Array.from({ length: total }, (_, j) => {
                      const iso = `${mes}-${String(j + 1).padStart(2, "0")}`;
                      const d = resolver(iso);
                      const classe = `ec-card-dia${d ? ` tem grau-${d.grau}` : " passou"}${ehFimDeSemana(iso) ? " fds" : ""}${hoje === iso ? " hoje" : ""}${d && hoje && iso < hoje ? " antes" : ""}`;
                      const festa = d && (d.grau === "solenidade" || d.grau === "festa" || d.grau === "memoria");
                      return d ? (
                        <button
                          key={iso}
                          type="button"
                          className={classe}
                          onClick={() => abrir(iso)}
                          aria-label={`${iso === hoje ? "Hoje, " : ""}${dataPorExtenso(iso)}: ${d.t}${festa ? ` (${NOME_GRAU[d.grau]})` : ""}. Ver os cantos`}
                        >
                          {j + 1}
                        </button>
                      ) : (
                        <span key={iso} className={classe} aria-hidden="true">
                          {j + 1}
                        </span>
                      );
                    }),
                  ];
                })()
              : Array.from({ length: 35 }, (_, j) => <span key={j} className="ec-card-dia passou" aria-hidden="true" />)}
          </div>
        </div>
      </div>

      <Salmista resolver={resolver} iso={salmo} hoje={hoje} onEscolher={setSalmo} onFechar={() => setSalmo(null)} />
      <MissaDoDia resolver={resolver} iso={aberto} hoje={hoje} verMes={verMes} onVerMes={setVerMes} onEscolher={abrir} onFechar={() => setAberto(null)} />
    </section>
  );
}

/** Janela com a missa do dia: os momentos da celebração e os cantos sugeridos para cada um. */
function MissaDoDia({
  resolver,
  iso,
  hoje,
  verMes,
  onVerMes,
  onEscolher,
  onFechar,
}: {
  resolver: Resolvedor;
  iso: string | null;
  hoje: string | null;
  verMes: boolean;
  onVerMes: (v: boolean) => void;
  onEscolher: (iso: string) => void;
  onFechar: () => void;
}) {
  const dia = iso ? resolver(iso) : null;
  const anterior = iso ? vizinho(resolver, iso, -1) : null;
  const seguinte = iso ? vizinho(resolver, iso, 1) : null;
  const [celebracoes, setCelebracoes] = useState<Record<string, Celebracao | "erro">>({});
  const cel = dia ? celebracoes[dia.s] : undefined;

  useEffect(() => {
    if (!dia || celebracoes[dia.s]) return;
    let vivo = true;
    fetch(`/musicas/dias/${dia.s}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((c: Celebracao) => vivo && setCelebracoes((t) => ({ ...t, [dia.s]: c })))
      .catch(() => vivo && setCelebracoes((t) => ({ ...t, [dia.s]: "erro" })));
    return () => {
      vivo = false;
    };
  }, [dia, celebracoes]);

  const momentos = cel && cel !== "erro" ? cel.secoes.filter((s) => s.musicas.length > 0) : [];
  const festa = dia && dia.grau !== "comum";

  return (
    <Janela
      aberta={Boolean(dia)}
      onFechar={onFechar}
      titulo={dia ? dia.t : "Espaço do Músico"}
      className="ec-janela"
      subtitulo={
        dia && (
          <span className="flex flex-wrap items-center gap-2">
            <span className="first-letter:uppercase">{dia.iso === hoje ? `Hoje, ${dataPorExtenso(dia.iso)}` : dataPorExtenso(dia.iso)}</span>
            {festa && <span className={`ec-grau grau-${dia.grau}`}>{NOME_GRAU[dia.grau]}</span>}
          </span>
        )
      }
    >
      {dia && (
        <>
          <div className="ec-nav">
            <button type="button" className="carrossel-seta-cal" onClick={() => anterior && onEscolher(anterior)} disabled={!anterior} aria-label="Dia anterior">
              ‹
            </button>
            <button type="button" className="ec-btn-mes ec-btn-mes-claro" onClick={() => onVerMes(!verMes)} aria-expanded={verMes}>
              <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
                <path d="M3.5 10h17M8 3v4M16 3v4" />
              </svg>
              {verMes ? "Fechar calendário" : "Escolher outro dia"}
            </button>
            <button type="button" className="carrossel-seta-cal" onClick={() => seguinte && onEscolher(seguinte)} disabled={!seguinte} aria-label="Próximo dia">
              ›
            </button>
          </div>

          {verMes && <MesCompacto resolver={resolver} escolhido={dia.iso} hoje={hoje} onEscolher={onEscolher} />}

          {!cel ? (
            <p className="mt-5 text-[var(--tinta-2)]" role="status">
              Carregando os cantos…
            </p>
          ) : cel === "erro" || !momentos.length ? (
            <p className="mt-5 text-[var(--tinta-2)]">
              Ainda não há sugestões de cantos para este dia. Procure na{" "}
              <Link href="/musicos" className="font-bold text-[var(--acento)] underline">
                busca de músicas
              </Link>
              .
            </p>
          ) : (
            <ol className="ec-momentos" aria-label="Momentos da missa">
              {momentos.map((m, k) => (
                <li key={`${m.n}-${k}`}>
                  <details open={k === 0}>
                    <summary>
                      <span className="ec-momento-n">{rotuloMomento(m.n)}</span>
                      <span className="ec-momento-1">{m.musicas[0][1]}</span>
                      <span className="ec-momento-qtd">
                        {m.musicas.length} {m.musicas.length === 1 ? "opção" : "opções"}
                      </span>
                    </summary>
                    <ul>
                      {m.musicas.map(([s, t]) => (
                        <li key={s}>
                          <Link href={`/musicas/${encodeURIComponent(s)}`}>{t}</Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            <Link href={`/musicas/dia/${dia.s}`} className="pill-btn pill-gold">
              Abrir a missa completa
            </Link>
            <Link href="/musicos" className="pill-btn">
              Buscar música
            </Link>
          </div>
        </>
      )}
    </Janela>
  );
}
