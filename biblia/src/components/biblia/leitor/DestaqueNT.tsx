"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { hojeEmSaoPaulo } from "@/components/musicas/festas";
import { abrirBiblia } from "./estado";
import { carregarLivro, porSlug } from "./livros";

/** Passagens conhecidas do Novo Testamento; a do cartão muda a cada dia. */
const PASSAGENS: { titulo: string; slug: string; cap: number; de: number; ate: number }[] = [
  { titulo: "As Bem-aventuranças", slug: "sao-mateus", cap: 5, de: 3, ate: 10 },
  { titulo: "Permanecei no meu amor", slug: "sao-joao", cap: 15, de: 9, ate: 12 },
  { titulo: "O cântico de Maria", slug: "sao-lucas", cap: 1, de: 46, ate: 50 },
  { titulo: "O hino da caridade", slug: "i-corintios", cap: 13, de: 4, ate: 7 },
  { titulo: "Vinde a mim", slug: "sao-mateus", cap: 11, de: 28, ate: 30 },
  { titulo: "Na casa do Pai há muitas moradas", slug: "sao-joao", cap: 14, de: 1, ate: 3 },
  { titulo: "Nada nos separará do amor de Deus", slug: "romanos", cap: 8, de: 38, ate: 39 },
  { titulo: "A paz de Deus guardará os vossos corações", slug: "filipenses", cap: 4, de: 6, ate: 7 },
  { titulo: "Eu sou o pão da vida", slug: "sao-joao", cap: 6, de: 35, ate: 35 },
  { titulo: "Ide e fazei discípulos", slug: "sao-mateus", cap: 28, de: 19, ate: 20 },
  { titulo: "Deus enxugará toda lágrima", slug: "apocalipse", cap: 21, de: 3, ate: 4 },
  { titulo: "Deus é amor", slug: "i-sao-joao", cap: 4, de: 7, ate: 8 },
];

const useDia = () =>
  useSyncExternalStore(
    () => () => {},
    () => Math.floor(new Date(`${hojeEmSaoPaulo()}T12:00:00Z`).getTime() / 86_400_000),
    () => null,
  );

export function DestaqueNT() {
  const dia = useDia();
  const p = dia === null ? null : PASSAGENS[dia % PASSAGENS.length];
  const [texto, setTexto] = useState<{ chave: string; texto: string } | null>(null);
  const chave = p ? `${p.slug}-${p.cap}-${p.de}` : "";

  useEffect(() => {
    if (!p) return;
    let vivo = true;
    carregarLivro(p.slug)
      .then((j) => {
        const t = (j.capitulos[p.cap - 1] ?? [])
          .filter(([n]) => n >= p.de && n <= p.ate)
          .map(([, v]) => v)
          .join(" ");
        if (vivo) setTexto({ chave: `${p.slug}-${p.cap}-${p.de}`, texto: t });
      })
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [p]);

  const livro = p ? porSlug.get(p.slug) : null;
  const ref = p && livro ? `${livro.abrev} ${p.cap},${p.de}${p.ate > p.de ? `-${p.ate}` : ""}` : "";
  const pronto = texto?.chave === chave ? texto.texto : null;

  return (
    <section className="bl-destaque" aria-label="Passagem do Novo Testamento">
      <p className="bl-destaque-selo">Palavra de hoje no Novo Testamento</p>
      <h3>{p?.titulo ?? " "}</h3>
      <blockquote>{pronto ? `“${pronto}”` : <span>Abrindo a Palavra…</span>}</blockquote>
      <div className="bl-destaque-pe">
        <b>{ref}</b>
        {p && (
          <button type="button" className="btn btn-gold" onClick={() => abrirBiblia(p.slug, p.cap, p.de)}>
            Ler o capítulo
          </button>
        )}
      </div>
    </section>
  );
}

const EVANGELHOS = ["sao-mateus", "sao-marcos", "sao-lucas", "sao-joao"];

/** Atalhos para começar pelos Evangelhos. */
export function AtalhosEvangelhos() {
  return (
    <div className="bl-atalhos">
      <p>Comece pelos Evangelhos</p>
      <ul>
        {EVANGELHOS.map((slug) => {
          const l = porSlug.get(slug)!;
          return (
            <li key={slug}>
              <button type="button" onClick={() => abrirBiblia(slug)}>
                <span aria-hidden="true">{l.abrev}</span>
                {l.nome}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
