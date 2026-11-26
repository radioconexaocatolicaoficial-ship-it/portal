"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { hojeEmSaoPaulo } from "@/components/musicas/festas";
import { anoLiturgico, somarDias, useLiturgia } from "./dados";
import { Formacao } from "./Formacao";
import { Lecionario } from "./Lecionario";
import { Leituras } from "./Leituras";
import { HomiliaDoDia, SantoDoDia } from "./SantoEHomilia";

/**
 * Espaço Litúrgico: o app do leitor e do comentarista.
 * Três seções em duas colunas: as leituras do dia (com o santo e a homilia do dia), como no Lecionário,
 * e a formação do leitor. #lecionario e #formacao levam às seções.
 * `soLeituras` deixa só as leituras e o santo do dia.
 */
/** Atalhos da capa que levam direto a uma parte das leituras */
const PARTES = ["antifonas", "primeira", "salmo", "segunda", "evangelho", "comentarios"];

const useHoje = () =>
  useSyncExternalStore(
    () => () => {},
    hojeEmSaoPaulo,
    () => null,
  );

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const porExtenso = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`);
  return `${SEMANA[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
};

const parteDoEndereco = () => {
  const h = window.location.hash.slice(1);
  return PARTES.includes(h) ? h : null;
};

export function EspacoLiturgico({ soLeituras = false }: { soLeituras?: boolean }) {
  const hoje = useHoje();
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const iso = escolhido ?? hoje;
  const [parte, setParte] = useState<string | null>(null);
  const lit = useLiturgia(iso);

  // Atalhos da capa (#primeira, #salmo…) e o voltar do navegador
  useEffect(() => {
    const ler = () => {
      setParte(parteDoEndereco());
      // Dia escolhido no calendário da capa: /espaco-liturgico?dia=aaaa-mm-dd
      const dia = new URLSearchParams(window.location.search).get("dia");
      if (dia && /^\d{4}-\d{2}-\d{2}$/.test(dia)) setEscolhido(dia);
    };
    ler();
    window.addEventListener("hashchange", ler);
    return () => window.removeEventListener("hashchange", ler);
  }, []);

  const ano = iso ? anoLiturgico(iso) : null;
  const domingo = iso ? new Date(`${iso}T12:00:00`).getDay() === 0 : false;
  const dados = lit && typeof lit === "object" ? lit : null;

  const dia = (
    <div className="el-dia-bloco">
      <Cabecalho id="liturgia-titulo" eyebrow="Liturgia do dia" titulo="Leituras da missa" texto="Antífonas, leituras, salmo e Evangelho de cada dia, para o leitor, o salmista e o comentarista." />
      <div className="el-dia" style={dados ? ({ "--el-cor": dados.cor.hex } as React.CSSProperties) : undefined}>
        <button type="button" className="carrossel-seta-cal" onClick={() => iso && setEscolhido(somarDias(iso, -1))} disabled={!iso} aria-label="Dia anterior">
          ‹
        </button>
        <div className="min-w-0 flex-1">
          <p className="el-dia-data first-letter:uppercase">{iso ? (iso === hoje ? `Hoje, ${porExtenso(iso)}` : porExtenso(iso)) : " "}</p>
          <p className="el-dia-cel">
            {dados ? (
              <>
                <span className="el-cor" aria-hidden="true" />
                {dados.celebracao}
                <span className="sr-only">, cor litúrgica {dados.cor.nome}</span>
              </>
            ) : lit === "erro" ? (
              "Não foi possível carregar a liturgia deste dia."
            ) : (
              "Carregando…"
            )}
          </p>
          {ano && <p className="el-dia-ano">{domingo ? `Lecionário Dominical, Ano ${ano.ciclo}` : `Lecionário Semanal, Ano ${ano.semana} (e Ano ${ano.ciclo} aos domingos)`}</p>}
        </div>
        <button type="button" className="carrossel-seta-cal" onClick={() => iso && setEscolhido(somarDias(iso, 1))} disabled={!iso} aria-label="Próximo dia">
          ›
        </button>
      </div>
      <div className="el-dia-escolher">
        <label className="el-escolher">
          <span className="sr-only">Escolher a data</span>
          <input type="date" value={iso ?? ""} onChange={(e) => e.target.value && setEscolhido(e.target.value)} />
        </label>
        {iso !== hoje && hoje && (
          <button type="button" className="el-hoje" onClick={() => setEscolhido(null)}>
            Hoje
          </button>
        )}
      </div>
    </div>
  );

  // Em cada seção, o título entra como o primeiro bloco: as duas colunas são equilibradas com tudo junto.
  return (
    <>
      <section className="sec el3" id="liturgia-do-dia" aria-labelledby="liturgia-titulo">
        <div className="max-w-site">
          <Leituras
            iso={iso}
            lit={lit}
            parte={parte}
            antes={[
              { chave: "dia", conteudo: dia },
              { chave: "santo", conteudo: <SantoDoDia iso={iso} celebracao={dados?.celebracao} /> },
              ...(soLeituras ? [] : [{ chave: "homilia", conteudo: <HomiliaDoDia iso={iso} evangelho={dados?.evangelho} /> }]),
            ]}
          />
        </div>
      </section>

      {!soLeituras && (
        <>
          <section className="sec sec-alt el3" id="lecionario" aria-labelledby="lecionario-titulo">
            <div className="max-w-site">
              <Lecionario
                iso={iso}
                lit={lit}
                antes={[
                  {
                    chave: "cab",
                    conteudo: (
                      <div>
                        <Cabecalho
                          id="lecionario-titulo"
                          eyebrow="Lecionário"
                          titulo="Como no Lecionário"
                          texto="As leituras do mesmo dia na disposição do livro da missa, para o leitor ensaiar exatamente como vai ler no ambão."
                        />
                        {dados && (
                          <p className="el-lado-nota">
                            <strong>{dados.celebracao}</strong>
                            {ano && <span>{domingo ? `Lecionário Dominical, Ano ${ano.ciclo}` : `Lecionário Semanal, Ano ${ano.semana}`}</span>}
                          </p>
                        )}
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          </section>

          <section className="sec el3" id="formacao" aria-labelledby="formacao-titulo">
            <div className="max-w-site">
              <Formacao
                antes={[
                  {
                    chave: "cab",
                    conteudo: (
                      <Cabecalho id="formacao-titulo" eyebrow="Formação" titulo="Formação do leitor" texto="Como proclamar a Palavra: postura, voz, ritmo, pausas e o sentido de cada parte da Liturgia da Palavra." />
                    ),
                  },
                ]}
              />
            </div>
          </section>
        </>
      )}
    </>
  );
}

function Cabecalho({ id, eyebrow, titulo, texto }: { id: string; eyebrow: string; titulo: string; texto: string }) {
  return (
    <div className="mp-cab">
      <span className="eyebrow">{eyebrow}</span>
      <h2 id={id}>{titulo}</h2>
      <p className="lead">{texto}</p>
    </div>
  );
}
