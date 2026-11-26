"use client";

import { useState } from "react";
import { Janela } from "@/components/InfoModais";
import { DOCUMENTOS, INSTRUMENTOS, PARTES, POSTURA, QUIZ, TEMPOS, type Documento, type Parte } from "./conteudo";

const PARTES_ABAS = [
  { id: "postura", nome: "O músico na missa", info: "Postura e atitudes" },
  { id: "partes", nome: "Parte por parte", info: `${PARTES.length} momentos` },
  { id: "tempos", nome: "Tempos litúrgicos", info: "O que muda no ano" },
  { id: "instrumentos", nome: "Instrumentos", info: "O que a Igreja diz" },
  { id: "documentos", nome: "Documentos", info: `${DOCUMENTOS.length} textos da Igreja` },
  { id: "quiz", nome: "Teste", info: `${QUIZ.length} perguntas` },
] as const;

type Aba = (typeof PARTES_ABAS)[number]["id"];

function Fonte({ children }: { children: React.ReactNode }) {
  return <small className="fl-fonte">{children}</small>;
}

function Quiz() {
  const [respostas, setRespostas] = useState<(number | null)[]>(() => QUIZ.map(() => null));
  const feitas = respostas.filter((r) => r !== null).length;
  const certas = respostas.filter((r, i) => r === QUIZ[i].certa).length;

  return (
    <div className="fl-quiz">
      <div className="fl-quiz-placar" aria-live="polite">
        <b>
          {certas} de {QUIZ.length}
        </b>
        <span>
          {feitas === QUIZ.length ? (certas === QUIZ.length ? "Parabéns: você está pronto para servir na liturgia!" : "Reveja as explicações e tente de novo.") : `${feitas} respondida${feitas === 1 ? "" : "s"}`}
        </span>
        {feitas > 0 && (
          <button type="button" className="btn btn-soft" onClick={() => setRespostas(QUIZ.map(() => null))}>
            Recomeçar
          </button>
        )}
      </div>
      <ol className="fl-perguntas">
        {QUIZ.map((q, i) => {
          const r = respostas[i];
          return (
            <li key={q.pergunta} className="fl-pergunta">
              <p>{q.pergunta}</p>
              <div className="fl-opcoes">
                {q.opcoes.map((o, j) => (
                  <button
                    key={o}
                    type="button"
                    disabled={r !== null}
                    className={r === null ? "" : j === q.certa ? "certa" : j === r ? "errada" : ""}
                    onClick={() => setRespostas((l) => l.map((x, k) => (k === i ? j : x)))}
                  >
                    {o}
                  </button>
                ))}
              </div>
              {r !== null && (
                <p className={`fl-explicacao ${r === q.certa ? "certa" : "errada"}`}>
                  <b>{r === q.certa ? "Certo!" : "Não é bem assim."}</b> {q.explicacao}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Formação litúrgica para músicos: postura, cada parte da missa, tempos, instrumentos e documentos da Igreja. */
export function FormacaoMusicos() {
  const [aba, setAba] = useState<Aba>("postura");
  const [parte, setParte] = useState<Parte | null>(null);
  const [doc, setDoc] = useState<Documento | null>(null);

  return (
    <section className="sec fl-sec scroll-mt-28" id="formacao-musicos" aria-labelledby="formacao-musicos-t">
      <div className="max-w-site">
        <div className="fl-cab">
          <div>
            <span className="eyebrow">Formação litúrgica</span>
            <h2 id="formacao-musicos-t">Formação para músicos de liturgia</h2>
            <p className="lead">Como agir na missa, o que cantar em cada parte, o que muda em cada tempo, quais instrumentos usar e o que dizem o Concílio Vaticano II e os documentos da Igreja.</p>
          </div>
          <blockquote className="fl-citacao">
            <p>“A música sacra será tanto mais santa quanto mais intimamente unida estiver à acção litúrgica.”</p>
            <cite>Concílio Vaticano II, Sacrosanctum Concilium 112</cite>
          </blockquote>
        </div>

        <div className="ct-abas fl-abas" role="tablist" aria-label="Temas da formação">
          {PARTES_ABAS.map((a) => (
            <button key={a.id} type="button" role="tab" aria-selected={aba === a.id} aria-controls={`fl-${a.id}`} className="ct-aba fl-aba" onClick={() => setAba(a.id)}>
              <b>{a.nome}</b>
              <small>{a.info}</small>
            </button>
          ))}
        </div>

        <div className="fl-painel" id={`fl-${aba}`} role="tabpanel" key={aba}>
          {aba === "postura" && (
            <ol className="fl-postura">
              {POSTURA.map((p, i) => (
                <li key={p.titulo}>
                  <span className="fl-num">{i + 1}</span>
                  <h3>{p.titulo}</h3>
                  <p>{p.texto}</p>
                  {p.fonte && <Fonte>{p.fonte}</Fonte>}
                </li>
              ))}
            </ol>
          )}

          {aba === "partes" && (
            <>
              <p className="fl-intro">Toque em cada momento para ver o que é, o que cantar, o que evitar e onde a Igreja diz isso.</p>
              <ol className="fl-partes">
                {PARTES.map((p, i) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => setParte(p)}>
                      <span className="fl-num">{i + 1}</span>
                      <span>
                        <small>{p.rito}</small>
                        <b>{p.nome}</b>
                      </span>
                      <i aria-hidden="true">›</i>
                    </button>
                  </li>
                ))}
              </ol>
            </>
          )}

          {aba === "tempos" && (
            <ul className="fl-tempos">
              {TEMPOS.map((t) => (
                <li key={t.id} style={{ "--fl-cor": t.cor } as React.CSSProperties}>
                  <div className="fl-tempo-cab">
                    <h3>{t.nome}</h3>
                    <span>
                      <i aria-hidden="true" />
                      {t.corNome}
                    </span>
                  </div>
                  <p>{t.texto}</p>
                  <ul>
                    {t.regras.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                  <Fonte>{t.fonte}</Fonte>
                </li>
              ))}
            </ul>
          )}

          {aba === "instrumentos" && (
            <div className="fl-instr">
              <blockquote className="fl-citacao fl-citacao-grande">
                <p>“{INSTRUMENTOS.citacao}”</p>
                <cite>Concílio Vaticano II, Sacrosanctum Concilium 120</cite>
              </blockquote>
              <ul className="fl-colunas">
                {INSTRUMENTOS.colunas.map((c) => (
                  <li key={c.id} className={`fl-col-${c.id}`}>
                    <h3>{c.titulo}</h3>
                    <p>{c.texto}</p>
                    <Fonte>{c.fonte}</Fonte>
                  </li>
                ))}
              </ul>
              <div className="fl-duas">
                <div>
                  <h3 className="fl-sub">Como usar os instrumentos na missa</h3>
                  <ul className="fl-regras">
                    {INSTRUMENTOS.regras.map((r) => (
                      <li key={r.texto}>
                        {r.texto} <Fonte>{r.fonte}</Fonte>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="fl-historia">
                  <h3 className="fl-sub">De Pio X ao Concílio</h3>
                  <p>{INSTRUMENTOS.historia}</p>
                </div>
              </div>
            </div>
          )}

          {aba === "documentos" && (
            <ul className="fl-docs">
              {[...DOCUMENTOS]
                .sort((a, b) => a.ano - b.ano)
                .map((d) => (
                  <li key={d.id}>
                    <button type="button" onClick={() => setDoc(d)}>
                      <span className="fl-ano">{d.ano}</span>
                      <b>{d.nome}</b>
                      <small>{d.autor}</small>
                      <span className="fl-doc-resumo">{d.resumo}</span>
                    </button>
                  </li>
                ))}
            </ul>
          )}

          {aba === "quiz" && <Quiz />}
        </div>
      </div>

      <Janela aberta={parte !== null} onFechar={() => setParte(null)} titulo={parte?.nome ?? "Parte da missa"} subtitulo={parte?.rito} className="ct-janela fl-janela">
        {parte && (
          <div className="ct-janela-corpo">
            <p className="ct-resumo">{parte.oQue}</p>
            <div className="fl-bloco fl-bloco-sim">
              <h3>O que cantar</h3>
              <p>{parte.cantar}</p>
            </div>
            <div className="fl-bloco fl-bloco-nao">
              <h3>O que evitar</h3>
              <p>{parte.evite}</p>
            </div>
            <p className="ct-nota">Fonte: {parte.fonte}</p>
            <div className="ct-acoes">
              {PARTES.indexOf(parte) > 0 && (
                <button type="button" className="btn btn-soft" onClick={() => setParte(PARTES[PARTES.indexOf(parte) - 1])}>
                  ‹ Anterior
                </button>
              )}
              {PARTES.indexOf(parte) < PARTES.length - 1 && (
                <button type="button" className="btn btn-gold" onClick={() => setParte(PARTES[PARTES.indexOf(parte) + 1])}>
                  Próximo momento ›
                </button>
              )}
            </div>
          </div>
        )}
      </Janela>

      <Janela aberta={doc !== null} onFechar={() => setDoc(null)} titulo={doc?.nome ?? "Documento"} subtitulo={doc && `${doc.tipo} · ${doc.autor}, ${doc.ano}`} className="ct-janela fl-janela">
        {doc && (
          <div className="ct-janela-corpo">
            <p className="ct-resumo">{doc.resumo}</p>
            {doc.trechos.length > 0 && (
              <>
                <h3>O que o documento diz</h3>
                <ul className="fl-trechos">
                  {doc.trechos.map((t) => (
                    <li key={t.texto}>
                      <span>n. {t.n}</span>
                      <p>“{t.texto}”</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {doc.link && (
              <div className="ct-acoes">
                <a className="btn btn-gold" href={doc.link} target="_blank" rel="noopener">
                  Ler o texto completo no site do Vaticano{doc.idioma ? ` (${doc.idioma})` : ""}
                </a>
              </div>
            )}
          </div>
        )}
      </Janela>
    </section>
  );
}
