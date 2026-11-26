"use client";

import { useState } from "react";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { BibliaModal } from "@/components/biblia/BibliaModal";
import LIVROS from "@/lib/biblia-livros.json";

type Livro = { slug: string; nome: string; abrev: string; testamento: "AT" | "NT"; capitulos: number };
type Leitura = { livro: string; cap: number; modo: "texto" | "livro" };
const livros = LIVROS as Livro[];

/** Coluna da direita de Conexão Santos: a Bíblia no visual da página inicial, lida nesta página. */
export function ColunaBiblia() {
  const [livro, setLivro] = useState("");
  const [cap, setCap] = useState("");
  const [leitura, setLeitura] = useState<Leitura | null>(null);
  const atual = livros.find((l) => l.slug === livro);

  const ler = (modo: Leitura["modo"]) => {
    if (!livro) return;
    setLeitura({ livro, cap: Number(cap || 1), modo });
  };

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
          <label>
            <span className="sr-only">Livro</span>
            <select
              value={livro}
              onChange={(e) => {
                setLivro(e.target.value);
                setCap("");
              }}
            >
              <option value="">Selecione o livro</option>
              <optgroup label="Antigo Testamento">
                {livros.filter((l) => l.testamento === "AT").map((l) => (
                  <option key={l.slug} value={l.slug}>{l.nome}</option>
                ))}
              </optgroup>
              <optgroup label="Novo Testamento">
                {livros.filter((l) => l.testamento === "NT").map((l) => (
                  <option key={l.slug} value={l.slug}>{l.nome}</option>
                ))}
              </optgroup>
            </select>
          </label>
          <label>
            <span className="sr-only">Capítulo</span>
            <select value={cap} onChange={(e) => setCap(e.target.value)} disabled={!atual}>
              <option value="">Capítulo</option>
              {atual && Array.from({ length: atual.capitulos }, (_, i) => (
                <option key={i + 1} value={i + 1}>Capítulo {i + 1}</option>
              ))}
            </select>
          </label>
          <button type="button" className="btn btn-gold" onClick={() => ler("texto")} disabled={!livro}>
            Ler capítulo
          </button>
          <button type="button" className="btn btn-soft" onClick={() => ler("livro")} disabled={!livro}>
            Ler como livro
          </button>
        </div>
        <blockquote>
          <p>“Vossa palavra é um facho que ilumina meus passos, uma luz em meu caminho.”</p>
          <footer>Salmo 118,105</footer>
        </blockquote>
      </section>
      {leitura && (
        <BibliaModal
          livroInicial={leitura.livro}
          capInicial={leitura.cap}
          modoInicial={leitura.modo}
          onClose={() => setLeitura(null)}
        />
      )}
    </div>
  );
}
