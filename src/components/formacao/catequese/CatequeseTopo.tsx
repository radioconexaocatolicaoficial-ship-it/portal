"use client";

import { useState } from "react";
import { abrirBiblia } from "@/components/biblia/leitor/estado";
import { Janela } from "@/components/InfoModais";
import { CATECISMO, INSCRICAO, SACRAMENTOS, type Passagem, type Sacramento } from "./conteudo";

export type NoticiaCatequese = { id: string; titulo: string; resumo: string; fonte: string; link: string; imagem: string | null; data: string };

function Capa({ src, className }: { src: string | null; className: string }) {
  const [falhou, setFalhou] = useState(false);
  return (
    <span className={className} aria-hidden="true">
      {src && !falhou ? (
        <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFalhou(true)} />
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5c-3-.5-6 0-8 1.5ZM12 6v14.5" />
        </svg>
      )}
    </span>
  );
}

/** Fecha a janela aberta e abre a passagem no leitor da Bíblia da página. */
export function BotaoBiblia({ passagem, antes, className = "btn btn-soft" }: { passagem: Passagem; antes?: () => void; className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        antes?.();
        abrirBiblia(passagem.slug, passagem.cap, passagem.verso);
      }}
    >
      Ler {passagem.ref} na Bíblia
    </button>
  );
}

/** Coluna de texto da catequese: como se inscrever, atalhos e notícias, tudo em janelas na própria página. */
export function CatequeseRecursos({ noticias }: { noticias: NoticiaCatequese[] }) {
  const [catecismo, setCatecismo] = useState(false);
  const [noticia, setNoticia] = useState<NoticiaCatequese | null>(null);

  return (
    <>
      <ol className="ct-passos">
        {INSCRICAO.map((t, i) => (
          <li key={t}>
            <span>{i + 1}</span>
            {t}
          </li>
        ))}
      </ol>

      <div className="ct-recursos">
        <button type="button" onClick={() => setCatecismo(true)}>
          <b>O Catecismo em 4 partes</b>
          <span>O que cremos, celebramos, vivemos e rezamos</span>
        </button>
        <button type="button" onClick={() => abrirBiblia("sao-marcos")}>
          <b>Bíblia Sagrada</b>
          <span>Comece pelo Evangelho de São Marcos</span>
        </button>
        <a href="#devocionario">
          <b>Orações para aprender</b>
          <span>Pai-Nosso, Ave-Maria, Creio, Santo Anjo e as orações das crianças</span>
        </a>
      </div>

      {noticias.length > 0 && (
        <div className="ct-noticias">
          <h3>Notícias da catequese</h3>
          <ul>
            {noticias.map((n) => (
              <li key={n.id}>
                <button type="button" className="ct-noticia" onClick={() => setNoticia(n)}>
                  <Capa src={n.imagem} className="ct-noticia-capa" />
                  <span className="ct-noticia-txt">
                    <b>{n.titulo}</b>
                    <small>
                      <em>{n.fonte}</em>
                      {n.data}
                    </small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Janela aberta={catecismo} onFechar={() => setCatecismo(false)} titulo="O Catecismo da Igreja Católica" subtitulo="Tudo o que a Igreja crê e ensina, em quatro partes" className="ct-janela">
        <div className="ct-janela-corpo">
          <ol className="ct-catecismo">
            {CATECISMO.map((c, i) => (
              <li key={c.titulo}>
                <span className="ct-cat-num">{i + 1}</span>
                <div>
                  <b>{c.titulo}</b>
                  <small>{c.parte}</small>
                  <p>{c.texto}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="ct-nota">Para estudar em grupo, leiam um tema por encontro e terminem com a passagem bíblica citada pelo próprio Catecismo.</p>
          <div className="ct-acoes">
            <a className="btn btn-gold" href="https://www.vatican.va/archive/cathechism_po/index_new/prima-pagina-cic_po.html" target="_blank" rel="noopener">
              Texto completo no site do Vaticano
            </a>
          </div>
        </div>
      </Janela>

      <Janela aberta={noticia !== null} onFechar={() => setNoticia(null)} titulo={noticia?.titulo ?? "Notícia"} subtitulo={noticia && `${noticia.fonte} · ${noticia.data}`} className="ct-janela">
        {noticia && (
          <div className="ct-janela-corpo">
            {noticia.imagem && <Capa src={noticia.imagem} className="ct-noticia-foto" />}
            <p className="ct-resumo">{noticia.resumo}</p>
            <div className="ct-acoes">
              <a className="btn btn-soft" href={noticia.link}>
                Ler a notícia completa
              </a>
            </div>
          </div>
        )}
      </Janela>
    </>
  );
}

const GRUPOS: Sacramento["grupo"][] = ["Iniciação cristã", "Cura", "Serviço da comunhão"];

/** Os sete sacramentos em cartões; cada um abre uma janela com o essencial para se preparar. */
export function Sacramentos() {
  const [aberto, setAberto] = useState<Sacramento | null>(null);
  const fechar = () => setAberto(null);

  return (
    <div className="ct-sacramentos">
      {GRUPOS.map((g) => (
        <div key={g} className="ct-sac-grupo">
          <h3>Sacramentos {g === "Cura" ? "de cura" : g === "Iniciação cristã" ? "da iniciação cristã" : "do serviço da comunhão"}</h3>
          <ul>
            {SACRAMENTOS.filter((s) => s.grupo === g).map((s) => (
              <li key={s.id}>
                <button type="button" className={`ct-sac ct-sac-${s.id}`} onClick={() => setAberto(s)}>
                  <b>{s.nome}</b>
                  <span>{s.resumo}</span>
                  <i>Como se preparar ›</i>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <Janela
        aberta={aberto !== null}
        onFechar={fechar}
        titulo={aberto?.nome ?? "Sacramento"}
        subtitulo={aberto ? `Sacramento ${aberto.grupo === "Cura" ? "de cura" : `da ${aberto.grupo.toLowerCase()}`}` : undefined}
        className="ct-janela"
      >
        {aberto && (
          <div className="ct-janela-corpo">
            <p className="ct-resumo">{aberto.resumo}</p>
            <dl className="ct-ficha">
              <div>
                <dt>O sinal</dt>
                <dd>{aberto.sinal}</dd>
              </div>
              <div>
                <dt>Quem pode receber</dt>
                <dd>{aberto.quem}</dd>
              </div>
              <div>
                <dt>Preparação</dt>
                <dd>{aberto.preparacao}</dd>
              </div>
              <div>
                <dt>O que levar</dt>
                <dd>
                  <ul>
                    {aberto.documentos.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
            <p className="ct-nota">{aberto.cic}. Os detalhes (idade, duração e documentos) podem variar em cada paróquia: confirme na secretaria.</p>
            <div className="ct-acoes">
              <BotaoBiblia passagem={aberto.biblia} antes={fechar} className="btn btn-gold" />
            </div>
          </div>
        )}
      </Janela>
    </div>
  );
}
