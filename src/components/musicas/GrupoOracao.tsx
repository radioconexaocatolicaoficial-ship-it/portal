"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Item = { s: string; t: string; m: string; v: number };

const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Momentos só da liturgia da missa: não entram nas listas do grupo de oração. */
const SO_LITURGIA =
  /^salmo|ant[ií]fona|doxologia|^santo$|cordeiro|aclama|penitencial|pai nosso|ora[cç][aã]o eucar/i;

/** Categorias do grupo de oração, reconhecidas pelas palavras do título (e por alguns momentos). */
const CATEGORIAS = [
  {
    id: "louvor",
    nome: "Louvor",
    desc: "Para abrir o encontro com alegria: cantos de exaltação, aleluia e celebração.",
    titulo:
      /louv|aleluia|exalt|gloria|celebr|cantai|bendi|hosana|alegr|festa|vitoria|aclamai|maravilh|poderoso|rei dos reis|grandioso|magnific/,
  },
  {
    id: "espirito",
    nome: "Espírito Santo",
    desc: "Invocação e efusão: cantos ao Espírito Santo, Pentecostes e unção.",
    titulo:
      /espirito|pentecost|consolador|paraclito|\bfogo\b|\buncao\b|\bsopro\b|derrama|vem,? santo/,
  },
  {
    id: "adoracao",
    nome: "Adoração",
    desc: "Diante do Santíssimo: cantos de adoração, entrega e intimidade com Jesus.",
    titulo:
      /adora|santissimo|eucarist|hostia|presenca|tantum|pao (vivo|da vida|do ceu)|corpo e sangue|te amo|digno/,
    momento: /adora[cç][aã]o/i,
  },
  {
    id: "meditacao",
    nome: "Meditação",
    desc: "Para o silêncio e a oração pessoal: refrões orantes, confiança e misericórdia.",
    titulo:
      /medita|silencio|paz|confia|entrego|pastor|misericord|perdao|cura|abraco|descans|refugio|calma|fiel/,
    momento: /refr[aã]o orante|medita/i,
  },
  {
    id: "pregacao",
    nome: "Pregação",
    desc: "Antes e depois da Palavra: cantos sobre o Evangelho, a missão e o chamado.",
    titulo:
      /palavra|evangelh|anunci(?!acao)|missao|semente|chamad|vocacao|discipul|profet|envia|testemunh|segue-me|seguir|ide e|ide,|caminho/,
  },
] as const;

export type Cat = (typeof CATEGORIAS)[number]["id"];
const PAGINA = 24;

/** Em que categorias do grupo de oração a música entra (nenhuma, se for canto só da liturgia da missa). */
export function categoriasDe(i: Item): Cat[] {
  if (SO_LITURGIA.test(i.m) || /^(aleluia|aclama)|agnus dei|ora[cç][aã]o eucar/i.test(i.t)) return [];
  // Sem o que vem entre parênteses (autor, festas do ano litúrgico): só o nome da música decide a categoria.
  const t = norm(i.t.replace(/\([^)]*\)/g, " "));
  return CATEGORIAS.filter((c) => c.titulo.test(t) || ("momento" in c && c.momento.test(i.m))).map((c) => c.id);
}

/** Músicas para o grupo de oração, separadas em louvor, Espírito Santo, adoração, meditação e pregação. */
export function GrupoOracao({ cabecalho }: { cabecalho?: React.ReactNode }) {
  const [itens, setItens] = useState<Item[] | null>(null);
  const [cat, setCat] = useState<Cat>("louvor");
  const [q, setQ] = useState("");
  const [mostrar, setMostrar] = useState(PAGINA);

  useEffect(() => {
    let vivo = true;
    fetch("/musicas/indice.json")
      .then((r) => r.json())
      .then((d: Item[]) => vivo && setItens(d))
      .catch(() => vivo && setItens([]));
    return () => {
      vivo = false;
    };
  }, []);

  const porCategoria = useMemo(() => {
    const mapa = new Map<Cat, Item[]>(CATEGORIAS.map((c) => [c.id, []]));
    for (const i of itens ?? []) for (const c of categoriasDe(i)) mapa.get(c)!.push(i);
    return mapa;
  }, [itens]);

  const atual = CATEGORIAS.find((c) => c.id === cat)!;
  const lista = useMemo(() => {
    const termos = norm(q).split(/\s+/).filter(Boolean);
    return (porCategoria.get(cat) ?? []).filter((i) =>
      termos.every((t) => norm(i.t).includes(t)),
    );
  }, [porCategoria, cat, q]);

  return (
    <div className="go mp-duas">
      <div className="mp-col-esq">
        {cabecalho}
        <div
          className="go-abas"
          role="tablist"
          aria-label="Momento do grupo de oração"
        >
          {CATEGORIAS.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={cat === c.id}
              className="go-aba"
              onClick={() => {
                setCat(c.id);
                setMostrar(PAGINA);
              }}
            >
              {c.nome}
              {itens && <small>{porCategoria.get(c.id)?.length ?? 0}</small>}
            </button>
          ))}
        </div>

        <div className="go-cab">
          <p>{atual.desc}</p>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Buscar em ${atual.nome}…`}
            aria-label={`Buscar em ${atual.nome}`}
          />
        </div>
      </div>

      <div className="go-painel" role="tabpanel" aria-label={atual.nome}>
        {!itens ? (
          <p className="mm-vazio">Carregando as músicas…</p>
        ) : lista.length ? (
          <>
            <ul className="go-lista">
              {lista.slice(0, mostrar).map((i) => (
                <li key={i.s}>
                  <Link href={`/musicas/${i.s}`}>
                    <span className="go-nota" aria-hidden="true">
                      ♪
                    </span>
                    <span className="go-t">{i.t}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {lista.length > mostrar && (
              <div className="sec-mais">
                <button
                  type="button"
                  className="btn btn-soft"
                  onClick={() => setMostrar((n) => n + PAGINA)}
                >
                  Mostrar mais ({lista.length - mostrar})
                </button>
              </div>
            )}
          </>
        ) : (
          <p className="mm-vazio">Nenhuma música encontrada com essa busca.</p>
        )}
      </div>
    </div>
  );
}
