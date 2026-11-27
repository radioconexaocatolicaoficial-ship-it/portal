"use client";

import { useState } from "react";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { BibliaModal } from "@/components/biblia/BibliaModal";
import { useUltimaLeitura } from "@/components/biblia/leitor/estado";

/** Atalhos do card: cada um abre o app da Bíblia direto na aba certa. */
const ATALHOS = [
  { aba: "biblia", nome: "Ler", texto: "73 livros", d: "M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11" },
  { aba: "ouvir", nome: "Ouvir", texto: "Voz e música", d: "M3 14v-2a9 9 0 0 1 18 0v2M3 14h3v6H4a1 1 0 0 1-1-1zM21 14h-3v6h2a1 1 0 0 0 1-1z" },
  { aba: "catecismo", nome: "Catecismo", texto: "As 4 partes", d: "M12 3 3 8h18zM5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 21h18" },
  { aba: "documentos", nome: "Documentos", texto: "Concílios e Papas", d: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6" },
];

/** Coluna da direita de Conexão Santos: o card da Bíblia, que leva ao app da Bíblia (celular, tablet e computador). */
export function ColunaBiblia() {
  const ultima = useUltimaLeitura();
  const [leitura, setLeitura] = useState<{ livro: string; cap: number } | null>(null);

  return (
    <div className="conexao-biblia">
      <section className="biblia-home" aria-label="Bíblia Sagrada">
        <div className="biblia-home-topo">
          <span className="eyebrow light">Bíblia</span>
          <h2>Bíblia Sagrada</h2>
          <p>Tradução Ave-Maria · 73 livros</p>
          <OuvirSecao />
        </div>
        <div className="biblia-home-corpo">
          <a href="/biblia/app" className="bh-app">
            <span className="bh-app-icone" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11M11.5 7v6M9 9.5h5" />
              </svg>
            </span>
            <span className="bh-app-txt">
              <b>Abrir o app da Bíblia</b>
              <small>Ler, ouvir, Catecismo e documentos</small>
            </span>
            <svg className="bh-app-seta" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </a>
          <ul className="bh-atalhos">
            {ATALHOS.map((a) => (
              <li key={a.aba}>
                <a href={`/biblia/app#${a.aba}`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={a.d} />
                  </svg>
                  <b>{a.nome}</b>
                  <small>{a.texto}</small>
                </a>
              </li>
            ))}
          </ul>
          {ultima && (
            <button type="button" className="bh-continuar" onClick={() => setLeitura({ livro: ultima.livro.slug, cap: ultima.cap })}>
              <small>Continuar lendo</small>
              <b>
                {ultima.livro.nome} {ultima.cap}
              </b>
            </button>
          )}
          <p className="bh-telas">No celular, no tablet e no computador.</p>
        </div>
        <blockquote>
          <p>“Vossa palavra é um facho que ilumina meus passos, uma luz em meu caminho.”</p>
          <footer>Salmo 118,105</footer>
        </blockquote>
      </section>
      {leitura && <BibliaModal livroInicial={leitura.livro} capInicial={leitura.cap} modoInicial="texto" onClose={() => setLeitura(null)} />}
    </div>
  );
}
