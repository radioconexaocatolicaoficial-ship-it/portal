"use client";

import { useState } from "react";
import { abrirBiblia, useUltimaLeitura } from "./estado";
import { LeitorBiblia } from "./LeitorBiblia";
import { buscar } from "./livros";

/** Busca por livro ou referência e o atalho para continuar a leitura. Também monta o leitor da página. */
export function BibliaInicio() {
  const ultima = useUltimaLeitura();
  const [texto, setTexto] = useState("");
  const achados = buscar(texto);

  const abrir = (i: number) => {
    const r = achados[i];
    if (!r) return;
    abrirBiblia(r.livro.slug, r.cap, r.verso);
    setTexto("");
  };

  return (
    <div className="bl-inicio">
      <form
        className="bl-busca"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          abrir(0);
        }}
      >
        <label htmlFor="bl-busca">Ir para um livro ou passagem</label>
        <div className="bl-busca-campo">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input id="bl-busca" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ex.: Salmos 22, Jo 3,16, Romanos" autoComplete="off" />
          <button type="submit" className="btn btn-gold" disabled={!achados.length}>
            Abrir
          </button>
        </div>
        {texto && (
          <ul className="bl-sugestoes">
            {achados.length ? (
              achados.map((r, i) => (
                <li key={r.livro.slug}>
                  <button type="button" onClick={() => abrir(i)}>
                    <b>
                      {r.livro.nome}
                      {r.cap ? ` ${r.cap}` : ""}
                      {r.verso ? `,${r.verso}` : ""}
                    </b>
                    <span>{r.cap ? "Abrir a passagem" : `${r.livro.capitulos} capítulos`}</span>
                  </button>
                </li>
              ))
            ) : (
              <li className="bl-sem">Nenhum livro com esse nome.</li>
            )}
          </ul>
        )}
      </form>

      {ultima && (
        <button type="button" className="bl-continuar" onClick={() => abrirBiblia(ultima.livro.slug, ultima.cap, ultima.verso > 1 ? ultima.verso : null)}>
          <span className="bl-continuar-icone" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11" />
            </svg>
          </span>
          <span>
            <small>Continuar lendo</small>
            <b>
              {ultima.livro.nome} {ultima.cap}
            </b>
          </span>
          <span className="bl-continuar-seta" aria-hidden="true">
            ›
          </span>
        </button>
      )}

      <LeitorBiblia />
    </div>
  );
}
