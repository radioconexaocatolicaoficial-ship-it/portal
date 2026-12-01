"use client";

import { abrirBiblia, useUltimaLeitura } from "./estado";
import { GRUPOS, porSlug } from "./livros";

/** Os livros de um testamento, por grupos, como numa estante. Cada livro abre o leitor. */
export function Estante({ testamento }: { testamento: "AT" | "NT" }) {
  const ultima = useUltimaLeitura();

  return (
    <div className="bl-estante">
      {GRUPOS[testamento].map((g) => (
        <div key={g.id} className="bl-grupo" style={{ "--bl-cor": g.cor } as React.CSSProperties}>
          <div className="bl-grupo-cab">
            <h4>{g.nome}</h4>
            <span>
              {g.texto} · {g.slugs.length} {g.slugs.length === 1 ? "livro" : "livros"}
            </span>
          </div>
          <ul className="bl-livros">
            {g.slugs.map((slug) => {
              const l = porSlug.get(slug)!;
              const aqui = ultima?.livro.slug === slug;
              return (
                <li key={slug}>
                  <button type="button" className="bl-livro" onClick={() => abrirBiblia(slug, aqui ? ultima.cap : null)}>
                    <span className="bl-livro-sigla" aria-hidden="true">
                      {l.abrev}
                    </span>
                    <span className="bl-livro-nome">{l.nome}</span>
                    <span className="bl-livro-caps">{aqui ? `Você parou no ${ultima.cap}` : `${l.capitulos} ${l.capitulos === 1 ? "capítulo" : "capítulos"}`}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
