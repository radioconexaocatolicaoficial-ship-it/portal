"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { DiaCalendario } from "@/lib/musicas";
import { pacoteDe } from "./pacote";
import { simplificarLinha } from "./acordes";
import { FolhaImpressao } from "./FolhaImpressao";
import { type Cat, categoriasDe } from "./GrupoOracao";
import {
  normalizarLinhas,
  tomDe,
  tomTransposto,
  tonsPossiveis,
  transporLinha,
} from "./transpor";

type Item = { s: string; t: string; m: string; v: number };
type Escolha = {
  s: string;
  t: string;
  passos: number;
  tomOriginal: string | null;
};
type Missa = {
  id: string;
  nome: string;
  data: string;
  partes: Record<string, Escolha | undefined>;
};

type Parte = {
  id: string;
  nome: string;
  filtro: (i: Item) => boolean;
  secao?: RegExp;
};
const porMomento = (momento: RegExp, titulo?: RegExp) => (i: Item) =>
  momento.test(i.m) || Boolean(titulo?.test(i.t));
const porCategoria =
  (...cats: Cat[]) =>
  (i: Item) =>
    categoriasDe(i).some((c) => cats.includes(c));

/** Partes da missa: o que identifica cada uma no índice (momento), no título e nas sugestões do dia. */
const PARTES_MISSA: Parte[] = [
  {
    id: "entrada",
    nome: "Entrada",
    filtro: porMomento(/entrada|abertura/i),
    secao: /abertura|^entrada|canto de entrada/i,
  },
  {
    id: "penitencial",
    nome: "Ato penitencial",
    filtro: porMomento(/penitencial/i),
    secao: /penitencial/i,
  },
  {
    id: "gloria",
    nome: "Glória",
    filtro: porMomento(/gl[oó]ria|hino de louvor/i, /^gl[oó]ria/i),
    secao: /hino de louvor|gl[oó]ria/i,
  },
  {
    id: "salmo",
    nome: "Salmo responsorial",
    filtro: porMomento(/^salmo/i),
    secao: /^salmo/i,
  },
  {
    id: "aclamacao",
    nome: "Aclamação ao Evangelho",
    filtro: porMomento(/aclama/i),
    secao: /aclama/i,
  },
  {
    id: "ofertorio",
    nome: "Ofertório",
    filtro: porMomento(/oferend|ofert/i),
    secao: /oferend|ofert/i,
  },
  {
    id: "santo",
    nome: "Santo",
    filtro: porMomento(/^santo$/i, /^santo\b/i),
    secao: /^santo$/i,
  },
  {
    id: "cordeiro",
    nome: "Cordeiro de Deus",
    filtro: porMomento(/cordeiro/i, /^cordeiro/i),
    secao: /cordeiro/i,
  },
  {
    id: "comunhao",
    nome: "Comunhão",
    filtro: porMomento(/^canto de comunh/i),
    secao: /^(canto de )?comunh/i,
  },
  {
    id: "acao",
    nome: "Ação de graças",
    filtro: porMomento(/p[oó]s.?comunh|a[cç][aã]o de gra/i),
    secao: /p[oó]s.?comunh/i,
  },
  {
    id: "final",
    nome: "Final",
    filtro: porMomento(/final/i),
    secao: /^final|canto final/i,
  },
];

/** Momentos de um encontro do grupo de oração, com a categoria de músicas sugerida para cada um. */
const PARTES_GRUPO: Parte[] = [
  { id: "acolhida", nome: "Acolhida", filtro: porCategoria("louvor") },
  { id: "louvor1", nome: "Louvor 1", filtro: porCategoria("louvor") },
  { id: "louvor2", nome: "Louvor 2", filtro: porCategoria("louvor") },
  { id: "louvor3", nome: "Louvor 3", filtro: porCategoria("louvor") },
  {
    id: "espirito",
    nome: "Invocação do Espírito Santo",
    filtro: porCategoria("espirito"),
  },
  { id: "adoracao", nome: "Adoração", filtro: porCategoria("adoracao") },
  { id: "meditacao", nome: "Meditação", filtro: porCategoria("meditacao") },
  {
    id: "antes-pregacao",
    nome: "Antes da pregação",
    filtro: porCategoria("pregacao", "espirito"),
  },
  {
    id: "depois-pregacao",
    nome: "Depois da pregação",
    filtro: porCategoria("pregacao", "meditacao"),
  },
  { id: "envio", nome: "Envio", filtro: porCategoria("louvor", "pregacao") },
];

type Tipo = "missa" | "grupo";
const CONFIG: Record<
  Tipo,
  {
    partes: Parte[];
    chave: string;
    nomePadrao: string;
    rotuloNome: string;
    rotuloNovo: string;
    rotuloApagar: string;
    unidade: string;
  }
> = {
  missa: {
    partes: PARTES_MISSA,
    chave: "cc-minhas-missas",
    nomePadrao: "Minha missa",
    rotuloNome: "Nome da missa",
    rotuloNovo: "Nova missa",
    rotuloApagar: "Apagar esta missa",
    unidade: "partes",
  },
  grupo: {
    partes: PARTES_GRUPO,
    chave: "cc-meus-grupos-de-oracao",
    nomePadrao: "Meu grupo de oração",
    rotuloNome: "Nome do encontro",
    rotuloNovo: "Novo encontro",
    rotuloApagar: "Apagar este encontro",
    unidade: "momentos",
  },
};

const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const novaMissa = (nome: string): Missa => ({
  id: String(Date.now()),
  nome,
  data: "",
  partes: {},
});
const linkDaMusica = (e: Escolha) =>
  `/musicas/${e.s}${e.passos ? `?tom=${e.passos}` : ""}`;
const tomDaEscolha = (e: Escolha) =>
  e.tomOriginal ? tomTransposto(e.tomOriginal, e.passos).tom : null;

function lerMissas(CHAVE: string): Missa[] {
  try {
    const l = JSON.parse(localStorage.getItem(CHAVE) || "[]") as Missa[];
    return Array.isArray(l) ? l : [];
  } catch {
    return [];
  }
}

type LinhaMusica = { k: "a" | "l"; x: string; r?: 1 };
type FolhaMusica = {
  parte: string;
  t: string;
  tom: string | null;
  linhas: LinhaMusica[];
};

/** Letra e cifra completas de cada música do repertório, já no tom escolhido (e simplificada, se pedido). */
async function montarFolha(
  missa: Missa,
  simples: boolean,
  PARTES: Parte[],
): Promise<FolhaMusica[]> {
  return Promise.all(
    PARTES.filter((p) => missa.partes[p.id]).map(async (p) => {
      const e = missa.partes[p.id]!;
      try {
        const pacote = (await (
          await fetch(`/musicas/p/${pacoteDe(e.s)}.json`)
        ).json()) as Record<string, { linhas: LinhaMusica[] }>;
        const linhas = pacote[e.s]?.linhas ?? [];
        const tomOriginal =
          e.tomOriginal ??
          tomDe(linhas.filter((l) => l.k === "a").map((l) => l.x));
        const destino = tomOriginal
          ? tomTransposto(tomOriginal, e.passos)
          : { tom: null, bemol: false };
        return {
          parte: p.nome,
          t: e.t,
          tom: destino.tom,
          linhas: normalizarLinhas(linhas).map((l) => {
            if (l.k !== "a") return l;
            const x = transporLinha(l.x, e.passos, destino.bemol);
            return { ...l, x: simples ? simplificarLinha(x) : x };
          }),
        };
      } catch {
        return { parte: p.nome, t: e.t, tom: tomDaEscolha(e), linhas: [] };
      }
    }),
  );
}

/** Tom original de uma música (lido do pacote dela). */
async function tomOriginalDe(slug: string): Promise<string | null> {
  try {
    const p = (await (
      await fetch(`/musicas/p/${pacoteDe(slug)}.json`)
    ).json()) as Record<string, { linhas: { k: string; x: string }[] }>;
    return tomDe(
      p[slug]?.linhas.filter((l) => l.k === "a").map((l) => l.x) ?? [],
    );
  } catch {
    return null;
  }
}

/**
 * Montar minha missa: escolha a música e o tom de cada parte, salve várias missas neste aparelho,
 * imprima a folha do repertório ou envie pelo WhatsApp. Também dá para começar pelas sugestões de uma celebração.
 */
export function MontarMissa({
  dias = [],
  cabecalho,
  tipo = "missa",
}: {
  dias?: DiaCalendario[];
  cabecalho?: React.ReactNode;
  tipo?: Tipo;
}) {
  const cfg = CONFIG[tipo];
  const { partes: PARTES, chave: CHAVE } = cfg;
  const [itens, setItens] = useState<Item[] | null>(null);
  const [missas, setMissas] = useState<Missa[]>([]);
  const [atualId, setAtualId] = useState<string | null>(null);
  const [aberta, setAberta] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [todas, setTodas] = useState(false);
  const [carregandoSugestao, setCarregandoSugestao] = useState(false);
  const [folha, setFolha] = useState<FolhaMusica[] | null>(null);
  const [preparando, setPreparando] = useState(false);
  const [simplesNaFolha, setSimplesNaFolha] = useState(false);
  const [comAcordes, setComAcordes] = useState(true);

  // A folha com as cifras é montada antes; a janela de impressão só abre depois de ela aparecer na página.
  useEffect(() => {
    if (!folha || !preparando) return;
    const id = requestAnimationFrame(() => {
      setPreparando(false);
      window.print();
    });
    return () => cancelAnimationFrame(id);
  }, [folha, preparando]);

  useEffect(() => {
    let vivo = true;
    fetch("/musicas/indice.json")
      .then((r) => r.json())
      .then((d: Item[]) => vivo && setItens(d))
      .catch(() => vivo && setItens([]));
    const id = requestAnimationFrame(() => {
      const salvas = lerMissas(CHAVE);
      const lista = salvas.length ? salvas : [novaMissa(cfg.nomePadrao)];
      setMissas(lista);
      setAtualId(lista[0].id);
    });
    return () => {
      vivo = false;
      cancelAnimationFrame(id);
    };
  }, [CHAVE, cfg.nomePadrao]);

  const missa = missas.find((m) => m.id === atualId) ?? null;
  // As próximas celebrações (só no navegador, que sabe a data de hoje): só aparecem depois de carregar as missas salvas.
  const proximas = useMemo(() => {
    if (!missa) return [];
    const hoje = new Date().toLocaleDateString("sv-SE", {
      timeZone: "America/Sao_Paulo",
    });
    return dias.filter((d) => d.iso >= hoje).slice(0, 20);
  }, [dias, missa]);

  const salvar = (lista: Missa[]) => {
    setMissas(lista);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(lista));
    } catch {
      /* navegação privada: fica só nesta visita */
    }
  };
  const alterar = (mudanca: Partial<Missa>) =>
    missa &&
    salvar(missas.map((m) => (m.id === missa.id ? { ...m, ...mudanca } : m)));
  const escolher = async (parte: string, item: Item) => {
    if (!missa) return;
    setAberta(null);
    setBusca("");
    const base: Escolha = {
      s: item.s,
      t: item.t,
      passos: 0,
      tomOriginal: null,
    };
    const partes = { ...missa.partes, [parte]: base };
    alterar({ partes });
    const tom = await tomOriginalDe(item.s);
    setMissas((lista) => {
      const nova = lista.map((m) =>
        m.id === missa.id && m.partes[parte]?.s === item.s
          ? {
              ...m,
              partes: { ...m.partes, [parte]: { ...base, tomOriginal: tom } },
            }
          : m,
      );
      try {
        localStorage.setItem(CHAVE, JSON.stringify(nova));
      } catch {
        /* sem armazenamento */
      }
      return nova;
    });
  };

  const sugestoes = useMemo(() => {
    if (!itens || !aberta) return [];
    const parte = PARTES.find((p) => p.id === aberta)!;
    const termos = norm(busca).split(/\s+/).filter(Boolean);
    return itens
      .filter(
        (i) =>
          (todas || parte.filtro(i)) &&
          termos.every((t) => norm(i.t).includes(t)),
      )
      .slice(0, 12);
  }, [itens, aberta, busca, todas, PARTES]);

  /** Preenche as partes vazias com a 1ª sugestão de cada momento da celebração escolhida. */
  const usarSugestoes = async (slugDia: string) => {
    if (!missa || !slugDia) return;
    setCarregandoSugestao(true);
    try {
      const cel = (await (
        await fetch(`/musicas/dias/${slugDia}.json`)
      ).json()) as {
        t: string;
        secoes: { n: string; musicas: [string, string][] }[];
      };
      const partes = { ...missa.partes };
      for (const p of PARTES) {
        if (partes[p.id]) continue;
        const sec = cel.secoes.find(
          (s) => Boolean(p.secao?.test(s.n)) && s.musicas.length,
        );
        if (sec)
          partes[p.id] = {
            s: sec.musicas[0][0],
            t: sec.musicas[0][1],
            passos: 0,
            tomOriginal: null,
          };
      }
      const dia = proximas.find((d) => d.s === slugDia);
      const nova = {
        ...missa,
        partes,
        nome: missa.nome === cfg.nomePadrao ? cel.t : missa.nome,
        data: missa.data || dia?.iso || "",
      };
      salvar(missas.map((m) => (m.id === missa.id ? nova : m)));
      // Tons originais em segundo plano.
      const tons = await Promise.all(
        PARTES.map(
          async (p) =>
            [
              p.id,
              partes[p.id] && !partes[p.id]!.tomOriginal
                ? await tomOriginalDe(partes[p.id]!.s)
                : null,
            ] as const,
        ),
      );
      setMissas((lista) => {
        const atualizada = lista.map((m) =>
          m.id === nova.id
            ? {
                ...m,
                partes: Object.fromEntries(
                  Object.entries(m.partes).map(([k, e]) => [
                    k,
                    e && !e.tomOriginal
                      ? {
                          ...e,
                          tomOriginal:
                            tons.find(([id]) => id === k)?.[1] ?? null,
                        }
                      : e,
                  ]),
                ),
              }
            : m,
        );
        try {
          localStorage.setItem(CHAVE, JSON.stringify(atualizada));
        } catch {
          /* sem armazenamento */
        }
        return atualizada;
      });
    } finally {
      setCarregandoSugestao(false);
    }
  };

  const textoWhatsApp = () => {
    if (!missa) return "";
    const origem = typeof location !== "undefined" ? location.origin : "";
    const data = missa.data
      ? ` (${new Date(`${missa.data}T12:00:00`).toLocaleDateString("pt-BR")})`
      : "";
    const linhas = PARTES.flatMap((p) => {
      const e = missa.partes[p.id];
      if (!e) return [];
      const tom = tomDaEscolha(e);
      return [
        `*${p.nome}:* ${e.t}${tom ? ` (tom ${tom})` : ""}\n${origem}${linkDaMusica(e)}`,
      ];
    });
    return `🎶 *${missa.nome}*${data}\n\n${linhas.join("\n\n")}`;
  };

  if (!missa)
    return (
      <div className="mp-duas">
        <div className="mp-col-esq">{cabecalho}</div>
        <p className="text-[var(--tinta-2)]">Carregando o seu repertório…</p>
      </div>
    );
  const preenchidas = PARTES.filter((p) => missa.partes[p.id]).length;

  return (
    <div className="mm mp-duas">
      <div className="mp-col-esq">
        {cabecalho}
        <div className="mm-topo">
          <label className="mm-campo mm-nome">
            <span>{cfg.rotuloNome}</span>
            <input
              value={missa.nome}
              onChange={(e) => alterar({ nome: e.target.value })}
            />
          </label>
          <label className="mm-campo">
            <span>Data</span>
            <input
              type="date"
              value={missa.data}
              onChange={(e) => alterar({ data: e.target.value })}
            />
          </label>
          {tipo === "missa" && (
            <label className="mm-campo">
              <span>Começar pelas sugestões de</span>
              <select
                value=""
                onChange={(e) => usarSugestoes(e.target.value)}
                disabled={carregandoSugestao}
              >
                <option value="">
                  {carregandoSugestao ? "Carregando…" : "Escolha a celebração"}
                </option>
                {proximas.map((d) => (
                  <option key={d.s} value={d.s}>
                    {new Date(`${d.iso}T12:00:00`).toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                    })}{" "}
                    · {d.t}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="mm-barra">
          {missas.length > 1 && (
            <label className="mm-campo mm-salvas">
              <span className="sr-only">Repertórios salvos</span>
              <select
                value={missa.id}
                onChange={(e) => setAtualId(e.target.value)}
              >
                {missas.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                    {m.data
                      ? ` · ${new Date(`${m.data}T12:00:00`).toLocaleDateString("pt-BR")}`
                      : ""}
                  </option>
                ))}
              </select>
            </label>
          )}
          <span className="mm-contagem">
            {preenchidas} de {PARTES.length} {cfg.unidade}
          </span>
          <button
            type="button"
            className="btn btn-soft"
            onClick={() => {
              const n = novaMissa(cfg.nomePadrao);
              salvar([n, ...missas]);
              setAtualId(n.id);
            }}
          >
            {cfg.rotuloNovo}
          </button>
          <div className="mm-simples">
            <label className="mm-todas">
              <input
                type="checkbox"
                checked={comAcordes}
                onChange={(ev) => setComAcordes(ev.target.checked)}
              />{" "}
              Imprimir os acordes
            </label>
            {comAcordes && (
              <label className="mm-todas">
                <input
                  type="checkbox"
                  checked={simplesNaFolha}
                  onChange={(ev) => setSimplesNaFolha(ev.target.checked)}
                />{" "}
                Cifra simplificada
              </label>
            )}
          </div>
          <button
            type="button"
            className="btn btn-soft"
            onClick={async () => {
              setPreparando(true);
              setFolha(await montarFolha(missa, simplesNaFolha, PARTES));
            }}
            disabled={!preenchidas || preparando}
          >
            {preparando ? "Preparando as músicas…" : "Imprimir"}
          </button>
          <a
            className={`btn btn-gold${preenchidas ? "" : " is-off"}`}
            href={
              preenchidas
                ? `https://wa.me/?text=${encodeURIComponent(textoWhatsApp())}`
                : undefined
            }
            target="_blank"
            rel="noopener"
            aria-disabled={!preenchidas}
          >
            Enviar no WhatsApp
          </a>
          {missas.length > 1 && (
            <button
              type="button"
              className="mm-apagar"
              onClick={() => {
                if (!confirm(`Apagar "${missa.nome}"?`)) return;
                const resto = missas.filter((m) => m.id !== missa.id);
                salvar(resto);
                setAtualId(resto[0]?.id ?? null);
              }}
            >
              {cfg.rotuloApagar}
            </button>
          )}
        </div>

        <p className="mm-nota">
          O seu repertório fica salvo neste aparelho. Cada música abre no tom
          escolhido, com cifra simplificada e desenhos dos acordes.
        </p>
      </div>

      <ol className="mm-partes">
        {PARTES.map((p, k) => {
          const e = missa.partes[p.id];
          const aqui = aberta === p.id;
          return (
            <li
              key={p.id}
              className={`mm-parte${e ? " ok" : ""}${aqui ? " aberta" : ""}`}
            >
              <span className="mm-num" aria-hidden="true">
                {k + 1}
              </span>
              <div className="mm-corpo">
                <p className="mm-rotulo">{p.nome}</p>
                {e ? (
                  <div className="mm-escolha">
                    <Link
                      href={linkDaMusica(e)}
                      className="mm-titulo"
                      target="_blank"
                    >
                      {e.t}
                    </Link>
                    <div className="mm-acoes">
                      {e.tomOriginal && (
                        <label className="mm-tom">
                          <span className="sr-only">Tom de {e.t}</span>
                          <select
                            value={e.passos}
                            onChange={(ev) =>
                              alterar({
                                partes: {
                                  ...missa.partes,
                                  [p.id]: {
                                    ...e,
                                    passos: Number(ev.target.value),
                                  },
                                },
                              })
                            }
                          >
                            {tonsPossiveis(e.tomOriginal).map((t) => (
                              <option key={t.passos} value={t.passos}>
                                Tom {t.tom}
                                {t.passos === 0 ? " (original)" : ""}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                      <button
                        type="button"
                        className="mm-link"
                        onClick={() => setAberta(aqui ? null : p.id)}
                      >
                        Trocar
                      </button>
                      <button
                        type="button"
                        className="mm-link"
                        onClick={() => {
                          const partes = { ...missa.partes };
                          delete partes[p.id];
                          alterar({ partes });
                        }}
                      >
                        Tirar
                      </button>
                    </div>
                  </div>
                ) : (
                  !aqui && (
                    <button
                      type="button"
                      className="mm-escolher"
                      onClick={() => setAberta(p.id)}
                    >
                      + Escolher música
                    </button>
                  )
                )}
                {aqui && (
                  <div className="mm-picker">
                    <div className="mm-picker-topo">
                      <input
                        autoFocus
                        value={busca}
                        onChange={(ev) => setBusca(ev.target.value)}
                        placeholder={`Buscar música para ${p.nome.toLowerCase()}…`}
                        aria-label={`Buscar música para ${p.nome}`}
                      />
                      <label className="mm-todas">
                        <input
                          type="checkbox"
                          checked={todas}
                          onChange={(ev) => setTodas(ev.target.checked)}
                        />{" "}
                        Todas as músicas
                      </label>
                      <button
                        type="button"
                        className="mm-link"
                        onClick={() => setAberta(null)}
                      >
                        Fechar
                      </button>
                    </div>
                    {!itens ? (
                      <p className="mm-vazio">Carregando as músicas…</p>
                    ) : sugestoes.length ? (
                      <ul className="mm-sugestoes">
                        {sugestoes.map((i) => (
                          <li key={i.s}>
                            <button
                              type="button"
                              onClick={() => escolher(p.id, i)}
                            >
                              <span>{i.t}</span>
                              {todas && i.m && <small>{i.m}</small>}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mm-vazio">
                        Nenhuma música encontrada. Marque “Todas as músicas”
                        para buscar na biblioteca inteira.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* Só as músicas e as cifras saem na impressão (a folha fica fora do site, direto no <body>) */}
      {folha && <FolhaImpressao musicas={folha} acordes={comAcordes} />}
    </div>
  );
}
