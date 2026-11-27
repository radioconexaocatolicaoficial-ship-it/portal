"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { abrirBiblia, salvarPosicao, useUltimaLeitura } from "@/components/biblia/leitor/estado";
import { BibliaInicio } from "@/components/biblia/leitor/BibliaInicio";
import { carregarLivro, livros, porSlug, type Verso } from "@/components/biblia/leitor/livros";
import { TrilhaMariana, type Faixa } from "@/components/terco/TrilhaMariana";
import { CIC_INDICE, CIC_INICIO, CIC_PROLOGO, PARTES } from "./catecismo";
import { CONCILIOS, MAGISTERIO, REFERENCIA, VATICANO_II, type Documento } from "./documentos";
import { EPOCAS, ESTANTES, PLANOS } from "./estantes";
import { INDICACOES, NIVEIS, type Nivel, PADRES, PADRES_LINKS, SEPTUAGINTA } from "./leituras";
import { carregarIndiceVoz, lerCapitulo, liberarAudio, type Genero } from "./voz";

/* ---------- abas ---------- */

const ABAS = [
  { id: "biblia", nome: "Bíblia", d: "M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11M11.5 7v6M9 9.5h5" },
  { id: "ouvir", nome: "Ouvir", d: "M3 14v-2a9 9 0 0 1 18 0v2M3 14h3v6H4a1 1 0 0 1-1-1zM21 14h-3v6h2a1 1 0 0 0 1-1z" },
  { id: "catecismo", nome: "Catecismo", d: "M12 3 3 8h18zM5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 21h18" },
  { id: "documentos", nome: "Documentos", d: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6" },
  { id: "leituras", nome: "Leituras", d: "M4 5h6v15H4zM10 5h4v15h-4zM15.5 6l3.6-1 3 14.4-3.6 1z" },
] as const;
type Aba = (typeof ABAS)[number]["id"];

const TOPOS: Record<Aba, { sobre: string; titulo: string; frase: string }> = {
  biblia: { sobre: "Bíblia Sagrada", titulo: "A Palavra de Deus", frase: "73 livros, uma só história de amor: de Gênesis ao Apocalipse." },
  ouvir: { sobre: "Ouvir a Bíblia", titulo: "A fé vem pelo ouvir", frase: "“A fé vem pela pregação, e a pregação pela palavra de Cristo” (Rm 10,17)." },
  catecismo: { sobre: "Catecismo da Igreja Católica", titulo: "O que a Igreja crê", frase: "Quatro partes: o que cremos, como celebramos, como vivemos e como rezamos." },
  documentos: { sobre: "Documentos da Igreja", titulo: "O Magistério", frase: "Os concílios e os documentos dos Papas, no texto oficial da Santa Sé." },
  leituras: { sobre: "Leituras indicadas", titulo: "Livros que fortalecem a fé", frase: "Santos e mestres que ajudam a ler a Bíblia com o coração da Igreja." },
};

/* ---------- músicas para ouvir a Palavra (domínio público e CC0, Wikimedia Commons) ---------- */

const FAIXAS_BIBLIA: Faixa[] = [
  {
    arquivo: "/biblia/trilhas/air-bach-cordas.mp3",
    titulo: "Air",
    detalhe: "J. S. Bach · cordas",
    credito: "Air Force Strings, Banda da Força Aérea dos EUA",
    licenca: "Domínio público",
    fonte: "https://commons.wikimedia.org/wiki/File:Air_-_Air_Force_Strings_-_United_States_Air_Force_Band.mp3",
  },
  {
    arquivo: "/biblia/trilhas/jesus-alegria-bach.mp3",
    titulo: "Jesus, alegria dos homens",
    detalhe: "J. S. Bach · BWV 147",
    credito: "Orchestra Gli Armonici",
    licenca: "CC0",
    fonte: "https://commons.wikimedia.org/wiki/File:Bach,_BWV_147,_10._Jesus_bleibet_meine_Freude.ogg",
  },
  {
    arquivo: "/biblia/trilhas/adagio-albinoni-oboe.mp3",
    titulo: "Adagio",
    detalhe: "Tomaso Albinoni · oboé e cordas",
    credito: "Gravação CC0",
    licenca: "CC0",
    fonte: "https://commons.wikimedia.org/wiki/File:Albinoni,_Concerto_for_Oboe_and_Strings_No._2_in_D_minor,_Op._9,_II._Adagio.ogg",
  },
  {
    arquivo: "/biblia/trilhas/panis-angelicus-franck.mp3",
    titulo: "Panis Angelicus",
    detalhe: "César Franck",
    credito: "Mentxuwiki",
    licenca: "CC0",
    fonte: "https://commons.wikimedia.org/wiki/File:Panis_Angelicus_Cesar_Frank.webm",
  },
];

/** A harmonia da trilha da capela muda com o tipo de livro que se ouve. */
const HARMONIA: Record<string, [string, string]> = {
  pentateuco: ["gozosos", "Em tom de criação e aliança"],
  historicos: ["gloriosos", "Em tom de caminho e promessa"],
  sapienciais: ["luminosos", "Em tom de salmo e sabedoria"],
  "profetas-maiores": ["dolorosos", "Em tom de profecia e esperança"],
  "profetas-menores": ["misericordia", "Em tom de conversão"],
  evangelhos: ["gloriosos", "Em tom de Evangelho"],
  atos: ["luminosos", "Em tom de Pentecostes"],
  paulo: ["gozosos", "Em tom de carta à comunidade"],
  catolicas: ["misericordia", "Em tom de exortação"],
  apocalipse: ["gloriosos", "Em tom de esperança final"],
};
const estanteDe = (slug: string) => [...ESTANTES.AT, ...ESTANTES.NT].find((e) => e.slugs.includes(slug));

/* ---------- preferências da voz (as mesmas do leitor) ---------- */

export const CHAVE_VOZ = "cc-biblia-voz";
export type PrefVoz = { genero: Genero; velocidade: number };
export function lerPrefVoz(): PrefVoz {
  try {
    return { genero: "feminina", velocidade: 0.95, ...JSON.parse(localStorage.getItem(CHAVE_VOZ) ?? "{}") };
  } catch {
    return { genero: "feminina", velocidade: 0.95 };
  }
}
export function gravarPrefVoz(p: PrefVoz) {
  try {
    localStorage.setItem(CHAVE_VOZ, JSON.stringify(p));
  } catch {
    /* navegação privada */
  }
}

const Icone = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

/* =================================================================== */

export function BibliaApp() {
  const [aba, setAba] = useState<Aba>("biblia");
  const [solto, setSolto] = useState(false);
  const [pedido, setPedido] = useState(false);
  const conteudo = useRef<HTMLDivElement>(null);
  const ultima = useUltimaLeitura();

  // A aba vem do endereço (#ouvir, #catecismo…), para os atalhos do portal abrirem direto nela
  useEffect(() => {
    const ler = () => {
      const h = location.hash.slice(1) as Aba;
      if (ABAS.some((a) => a.id === h)) setAba(h);
      if ((h as string) === "continuar") setPedido(true);
    };
    const id = requestAnimationFrame(() => {
      setSolto(window.top === window.self);
      ler();
    });
    addEventListener("hashchange", ler);
    return () => {
      cancelAnimationFrame(id);
      removeEventListener("hashchange", ler);
    };
  }, []);

  const irPara = (a: Aba) => {
    setAba(a);
    history.replaceState(null, "", `#${a}`);
    conteudo.current?.scrollIntoView({ block: "start" });
    window.scrollTo({ top: 0 });
  };

  const topo = TOPOS[aba];

  // Marcador automático: ao abrir o app, oferece voltar de onde a pessoa parou (uma vez por visita)
  const [aviso, setAviso] = useState(true);
  const retomar = () => {
    if (!ultima) return;
    setAviso(false);
    if (ultima.modo === "ouvir") irPara("ouvir");
    else abrirBiblia(ultima.livro.slug, ultima.cap, ultima.verso > 1 ? ultima.verso : null);
  };

  // Vindo do portal por "Continuar lendo" (/biblia/app#continuar): já abre onde a pessoa parou
  useEffect(() => {
    if (!pedido || !ultima) return;
    const id = requestAnimationFrame(() => {
      setPedido(false);
      if (ultima.modo === "ouvir") irPara("ouvir");
      else {
        setAviso(false);
        history.replaceState(null, "", "#biblia");
        abrirBiblia(ultima.livro.slug, ultima.cap, ultima.verso > 1 ? ultima.verso : null);
      }
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedido, ultima?.livro.slug, ultima?.cap]);

  return (
    <div className="ba">
      {solto && (
        <nav className="ta-barra ba-barra" aria-label="Voltar">
          <a href="/" className="ta-voltar">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
            Voltar ao portal
          </a>
          <b>Bíblia Sagrada</b>
        </nav>
      )}

      <div className="ba-layout">
        <aside className="ba-lado" aria-label="Seções do app da Bíblia">
          <div className="ba-marca">
            <span className="ba-marca-icone" aria-hidden="true">
              <Icone d={ABAS[0].d} />
            </span>
            <span>
              <b>Bíblia Sagrada</b>
              <small>Conexão Católica</small>
            </span>
          </div>
          <nav className="ba-menu">
            {ABAS.map((a) => (
              <button key={a.id} type="button" aria-current={aba === a.id ? "page" : undefined} onClick={() => irPara(a.id)}>
                <Icone d={a.d} />
                {a.nome}
              </button>
            ))}
          </nav>
          <a href="/" target="_top" className="ba-lado-portal">
            <Icone d="M15 5l-7 7 7 7" />
            Voltar ao portal
          </a>
          {ultima && (
            <button type="button" className="ba-lado-continuar" onClick={retomar}>
              <small>{ultima.modo === "ouvir" ? "Continuar ouvindo" : "Continuar lendo"}</small>
              <b>
                {ultima.livro.nome} {ultima.cap}
                {ultima.verso > 1 ? `,${ultima.verso}` : ""}
              </b>
            </button>
          )}
        </aside>

        <div className="ba-conteudo" ref={conteudo}>
          <header className="ta-topo ba-topo">
            <div className="ta-ceu" aria-hidden="true" />
            <p className="ta-sobre">{topo.sobre}</p>
            <h1>{topo.titulo}</h1>
            <p className="ta-frase">{topo.frase}</p>
          </header>

          {aviso && ultima && (
            <div className="ba-marcador" role="status">
              <span className="ba-marcador-icone" aria-hidden="true">
                <Icone d="M7 3h10v18l-5-4-5 4z" />
              </span>
              <span className="ba-marcador-txt">
                <small>{ultima.modo === "ouvir" ? "Você parou de ouvir em" : "Você parou em"}</small>
                <b>
                  {ultima.livro.nome} {ultima.cap}
                  {ultima.verso > 1 ? `, versículo ${ultima.verso}` : ""}
                </b>
              </span>
              <button type="button" className="ba-marcador-ir" onClick={retomar}>
                {ultima.modo === "ouvir" ? "Continuar ouvindo" : "Continuar lendo"}
              </button>
              <button type="button" className="ba-marcador-fechar" aria-label="Fechar aviso" onClick={() => setAviso(false)}>
                ×
              </button>
            </div>
          )}

          {aba === "biblia" && <AbaBiblia aoOuvir={() => irPara("ouvir")} />}
          {aba === "ouvir" && <AbaOuvir />}
          {aba === "catecismo" && <AbaCatecismo />}
          {aba === "documentos" && <AbaDocumentos />}
          {aba === "leituras" && <AbaLeituras />}

          <p className="ba-rodape">Texto bíblico: tradução Ave-Maria. Catecismo e documentos: texto oficial no site da Santa Sé (vatican.va).</p>
        </div>
      </div>

      <nav className="ba-abas" aria-label="Seções do app da Bíblia">
        {ABAS.map((a) => (
          <button key={a.id} type="button" aria-current={aba === a.id ? "page" : undefined} onClick={() => irPara(a.id)}>
            <Icone d={a.d} />
            <span>{a.nome}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

/* ---------- Bíblia: estantes, épocas e planos ---------- */

function AbaBiblia({ aoOuvir }: { aoOuvir: () => void }) {
  const [vista, setVista] = useState<"livros" | "historia" | "planos">("livros");
  const [testamento, setTestamento] = useState<"AT" | "NT">("AT");
  const [aberta, setAberta] = useState<string | null>(null);

  return (
    <div className="ba-secao">
      <div className="ba-cartao ba-busca">
        <BibliaInicio />
        <button type="button" className="ba-ouvir-atalho" onClick={aoOuvir}>
          <Icone d={ABAS[1].d} />
          <span>
            <b>Ouvir a Bíblia</b>
            <small>Voz masculina ou feminina, com música para meditar</small>
          </span>
        </button>
      </div>

      <div className="ba-seg" role="tablist" aria-label="Como ver os livros">
        {(
          [
            ["livros", "Por livros"],
            ["historia", "Pela história"],
            ["planos", "Planos de leitura"],
          ] as const
        ).map(([id, nome]) => (
          <button key={id} type="button" role="tab" aria-selected={vista === id} onClick={() => setVista(id)}>
            {nome}
          </button>
        ))}
      </div>

      {vista === "livros" && (
        <>
          <div className="ba-testamentos" role="radiogroup" aria-label="Testamento">
            <button type="button" role="radio" aria-checked={testamento === "AT"} onClick={() => setTestamento("AT")}>
              <b>Antigo Testamento</b>
              <small>46 livros · a preparação</small>
            </button>
            <button type="button" role="radio" aria-checked={testamento === "NT"} onClick={() => setTestamento("NT")}>
              <b>Novo Testamento</b>
              <small>27 livros · o cumprimento em Cristo</small>
            </button>
          </div>
          <p className="ba-nota">
            {testamento === "AT"
              ? "“O Novo Testamento está escondido no Antigo, e o Antigo se revela no Novo” (Santo Agostinho). A Bíblia católica tem os 7 livros deuterocanônicos: Tobias, Judite, Sabedoria, Eclesiástico, Baruc e os dois de Macabeus."
              : "Os 27 livros escritos pelos Apóstolos e seus discípulos, no primeiro século, sobre Jesus e a Igreja que Ele fundou."}
          </p>
          <div className="ba-estantes">
            {ESTANTES[testamento].map((e) => (
              <section key={e.id} className="ba-estante" style={{ "--ba-cor": e.cor } as React.CSSProperties}>
                <header>
                  <span className="ba-estante-qtd">{e.slugs.length}</span>
                  <div>
                    <h3>{e.nome}</h3>
                    <p>{e.resumo}</p>
                  </div>
                </header>
                <ul className="ba-livros">
                  {e.slugs.map((s) => {
                    const l = porSlug.get(s)!;
                    return (
                      <li key={s}>
                        <button type="button" onClick={() => abrirBiblia(s)} title={`${l.nome}: ${l.capitulos} ${l.capitulos === 1 ? "capítulo" : "capítulos"}`}>
                          <b>{l.abrev}</b>
                          <span>{l.nome}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <button type="button" className="ba-entenda" aria-expanded={aberta === e.id} onClick={() => setAberta((a) => (a === e.id ? null : e.id))}>
                  {aberta === e.id ? "Fechar" : "Entenda estes livros"}
                </button>
                {aberta === e.id && (
                  <div className="ba-entenda-texto">
                    <p>{e.explicacao}</p>
                    <p className="ba-chave">
                      <b>Na leitura da Igreja:</b> {e.chave}
                    </p>
                  </div>
                )}
              </section>
            ))}
          </div>
        </>
      )}

      {vista === "historia" && (
        <ol className="ba-linha">
          {EPOCAS.map((ep) => (
            <li key={ep.id}>
              <span className="ba-linha-ponto" aria-hidden="true" />
              <div>
                <small>{ep.quando}</small>
                <h3>{ep.nome}</h3>
                <p>{ep.texto}</p>
                <div className="ba-chips">
                  {ep.slugs.map((s) => (
                    <button key={s} type="button" onClick={() => abrirBiblia(s)}>
                      {porSlug.get(s)!.nome}
                    </button>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}

      {vista === "planos" && (
        <div className="ba-planos">
          {PLANOS.map((p) => (
            <section key={p.id} className="ba-cartao ba-plano">
              <h3>{p.nome}</h3>
              <p>{p.texto}</p>
              <ol>
                {p.passos.map(([s, c], k) => (
                  <li key={`${s}-${c}`}>
                    <button type="button" onClick={() => abrirBiblia(s, c)}>
                      <span className="ba-plano-dia">Dia {k + 1}</span>
                      <b>
                        {porSlug.get(s)!.nome} {c}
                      </b>
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Ouvir: leitura em voz alta com música ---------- */

function AbaOuvir() {
  const ultima = useUltimaLeitura();
  const [livro, setLivro] = useState("genesis");
  const [cap, setCap] = useState(1);
  const [versos, setVersos] = useState<Verso[]>([]);
  const [pref, setPref] = useState<PrefVoz>({ genero: "feminina", velocidade: 0.95 });
  const [lendo, setLendo] = useState<number | null>(null);
  const [tocando, setTocando] = useState(false);
  const [fonte, setFonte] = useState<"gravada" | "aparelho" | null>(null);
  const [seguir, setSeguir] = useState(true);
  const [gravados, setGravados] = useState<Set<string>>(new Set());
  const parar = useRef<() => void>(() => {});
  const texto = useRef<HTMLDivElement>(null);
  const continuar = useRef<() => void>(() => {});

  // Preferências e capítulos com voz gravada
  useEffect(() => {
    const id = requestAnimationFrame(() => setPref(lerPrefVoz()));
    void carregarIndiceVoz().then((i) => i && setGravados(new Set(Object.keys(i.capitulos))));
    window.speechSynthesis?.getVoices();
    return () => {
      cancelAnimationFrame(id);
      parar.current();
    };
  }, []);

  // Começa onde a pessoa parou de ler, se não houver nada escolhido
  const iniciou = useRef(false);
  useEffect(() => {
    if (iniciou.current || !ultima) return;
    iniciou.current = true;
    const id = requestAnimationFrame(() => {
      setLivro(ultima.livro.slug);
      setCap(ultima.cap);
      if (ultima.verso > 1) setLendo(ultima.verso);
    });
    // sem cancelar: "ultima" muda a cada desenho e cancelaria a retomada antes de acontecer
    void id;
  }, [ultima]);

  useEffect(() => {
    let vivo = true;
    carregarLivro(livro)
      .then((j) => vivo && setVersos(j.capitulos[cap - 1] ?? []))
      .catch(() => vivo && setVersos([]));
    return () => {
      vivo = false;
    };
  }, [livro, cap]);

  // Mostra o versículo do marcador quando o capítulo retomado carrega
  const mostrouMarcador = useRef(false);
  useEffect(() => {
    if (mostrouMarcador.current || tocando || !lendo || !versos.length) return;
    mostrouMarcador.current = true;
    texto.current?.querySelector(`[data-v="${lendo}"]`)?.scrollIntoView({ block: "center" });
  }, [versos, lendo, tocando]);

  const info = porSlug.get(livro)!;
  const estante = estanteDe(livro);
  const [harmonia, descricao] = HARMONIA[estante?.id ?? "evangelhos"] ?? HARMONIA.evangelhos;

  const pararTudo = useCallback(() => {
    parar.current();
    parar.current = () => {};
    setTocando(false);
    setLendo(null);
  }, []);

  const tocar = useCallback(
    (desde = 1, p = pref) => {
      parar.current();
      if (!versos.length) return;
      setTocando(true);
      parar.current = lerCapitulo({
        livro,
        nomeLivro: info.nome,
        cap,
        versos,
        genero: p.genero,
        velocidade: p.velocidade,
        desde,
        aoFonte: setFonte,
        aoVerso: (n) => {
          setLendo(n);
          salvarPosicao(livro, cap, n, "ouvir");
          texto.current?.querySelector(`[data-v="${n}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
        },
        aoTerminar: () => {
          setTocando(false);
          setLendo(null);
          continuar.current();
        },
      });
    },
    [versos, livro, info.nome, cap, pref],
  );

  const indice = livros.findIndex((l) => l.slug === livro);
  const passo = (d: 1 | -1) => {
    pararTudo();
    const c = cap + d;
    if (c >= 1 && c <= info.capitulos) return setCap(c);
    const outro = livros[indice + d];
    if (outro) {
      setLivro(outro.slug);
      setCap(d === 1 ? 1 : outro.capitulos);
    }
  };

  // Ao terminar o capítulo, segue para o próximo (quando ligado) e continua lendo
  const pendente = useRef(false);
  useEffect(() => {
    continuar.current = () => {
      if (!seguir) return;
      pendente.current = true;
      passo(1);
    };
  });
  useEffect(() => {
    if (!pendente.current || !versos.length) return;
    pendente.current = false;
    tocar(1);
  }, [versos, tocar]);

  const mudar = (p: Partial<PrefVoz>) => {
    const novo = { ...pref, ...p };
    setPref(novo);
    gravarPrefVoz(novo);
    if (tocando) tocar(lendo ?? 1, novo);
  };

  // Parar guarda o versículo: o play continua dele (e, ao abrir o app, do marcador)
  const alternar = () => {
    if (tocando) {
      parar.current();
      parar.current = () => {};
      setTocando(false);
      return;
    }
    liberarAudio();
    tocar(lendo ?? 1);
  };

  const gravado = gravados.has(`${livro}-${cap}`);

  return (
    <div className="ba-secao ba-ouvir">
      <div className="ba-ouvir-grade">
        <div className="ba-cartao ba-player">
          <div className="ba-escolha">
            <label>
              <span>Livro</span>
              <select
                value={livro}
                onChange={(e) => {
                  pararTudo();
                  setLivro(e.target.value);
                  setCap(1);
                }}
              >
                {(["AT", "NT"] as const).map((t) => (
                  <optgroup key={t} label={t === "AT" ? "Antigo Testamento" : "Novo Testamento"}>
                    {ESTANTES[t].flatMap((e) =>
                      e.slugs.map((s) => (
                        <option key={s} value={s}>
                          {porSlug.get(s)!.nome}
                        </option>
                      )),
                    )}
                  </optgroup>
                ))}
              </select>
            </label>
            <label>
              <span>Capítulo</span>
              <select
                value={cap}
                onChange={(e) => {
                  pararTudo();
                  setCap(Number(e.target.value));
                }}
              >
                {Array.from({ length: info.capitulos }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                    {gravados.has(`${livro}-${i + 1}`) ? " (gravado)" : ""}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="ba-tocar">
            <button type="button" className="ba-passo" onClick={() => passo(-1)} disabled={cap === 1 && indice === 0} aria-label="Capítulo anterior">
              <Icone d="M15 5l-7 7 7 7" />
            </button>
            <button type="button" className={`tm-play tm-play-xl ba-play${tocando ? " on" : ""}`} onClick={alternar} aria-label={tocando ? "Parar a leitura" : "Ouvir o capítulo"} disabled={!versos.length}>
              {tocando ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>
            <button type="button" className="ba-passo" onClick={() => passo(1)} disabled={cap === info.capitulos && indice === livros.length - 1} aria-label="Próximo capítulo">
              <Icone d="M9 5l7 7-7 7" />
            </button>
          </div>
          <p className="ba-agora" aria-live="polite">
            <b>
              {info.nome} {cap}
            </b>
            <span>
              {tocando && lendo ? `Versículo ${lendo} de ${versos.length}` : `${versos.length} versículos`}
              {tocando && fonte ? ` · ${fonte === "gravada" ? "voz gravada" : "voz do aparelho"}` : gravado ? " · tem voz gravada" : ""}
            </span>
          </p>

          <div className="ba-voz" role="radiogroup" aria-label="Voz da leitura">
            {(
              [
                ["feminina", "Voz feminina"],
                ["masculina", "Voz masculina"],
              ] as const
            ).map(([g, nome]) => (
              <button key={g} type="button" role="radio" aria-checked={pref.genero === g} onClick={() => mudar({ genero: g })}>
                <span className="ba-voz-icone" aria-hidden="true">
                  {g === "feminina" ? "♀" : "♂"}
                </span>
                {nome}
              </button>
            ))}
          </div>
          <div className="ba-ajustes">
            <label>
              <span>Velocidade</span>
              <select value={pref.velocidade} onChange={(e) => mudar({ velocidade: Number(e.target.value) })}>
                <option value={0.8}>Devagar</option>
                <option value={0.95}>Normal</option>
                <option value={1.1}>Mais rápida</option>
              </select>
            </label>
            <label className="tm-chave">
              <input type="checkbox" checked={seguir} onChange={(e) => setSeguir(e.target.checked)} />
              <span>Seguir para o próximo capítulo</span>
            </label>
          </div>
          {gravados.size > 0 && (
            <div className="ba-gravados">
              <p>Com voz gravada</p>
              <div className="ba-chips">
                {[...gravados].map((k) => {
                  const i = k.lastIndexOf("-");
                  const s = k.slice(0, i);
                  const c = Number(k.slice(i + 1));
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        pararTudo();
                        setLivro(s);
                        setCap(c);
                      }}
                    >
                      {porSlug.get(s)?.nome} {c}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="ba-ouvir-lado">
          <TrilhaMariana
            faixas={FAIXAS_BIBLIA}
            chave="cc-biblia-trilha"
            titulo="Música para ouvir a Palavra"
            rotuloMusicas="Música sacra"
            artista="Bíblia Sagrada · Rádio Conexão Católica"
            modoCapela={harmonia}
            descricaoCapela={`Gerada ao vivo. ${descricao}`}
            origem="biblia"
            verbo="lê"
          />
        </div>

        <article className="ba-cartao ba-texto" ref={texto} aria-label={`${info.nome} ${cap}`}>
          <h2>
            <span>{info.nome}</span> <b>{cap}</b>
          </h2>
          <p>
            {versos.map(([n, t]) => (
              <span
                key={n}
                data-v={n}
                role="button"
                tabIndex={0}
                className={lendo === n ? "lendo" : undefined}
                onClick={() => {
                  liberarAudio();
                  tocar(n);
                }}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" && e.key !== " ") return;
                  e.preventDefault();
                  tocar(n);
                }}
                title="Ouvir a partir daqui"
              >
                <sup>{n}</sup>
                {t}{" "}
              </span>
            ))}
          </p>
          <p className="ba-dica">Toque num versículo para ouvir a partir dele.</p>
        </article>
      </div>
    </div>
  );
}

/* ---------- Catecismo ---------- */

function AbaCatecismo() {
  const [parte, setParte] = useState<number | null>(1);
  return (
    <div className="ba-secao">
      <div className="ba-pilares">
        {PARTES.map((p) => (
          <button
            key={p.n}
            type="button"
            className="ba-pilar"
            style={{ "--ba-cor": p.cor } as React.CSSProperties}
            aria-expanded={parte === p.n}
            onClick={() => setParte((x) => (x === p.n ? null : p.n))}
          >
            <span className="ba-pilar-n">{p.n}ª parte</span>
            <b>{p.nome}</b>
            <em>{p.pergunta}</em>
            <small>{p.paragrafos}</small>
          </button>
        ))}
      </div>
      {PARTES.filter((p) => p.n === parte).map((p) => (
        <section key={p.n} className="ba-cartao ba-parte" style={{ "--ba-cor": p.cor } as React.CSSProperties}>
          <h2>{p.nome}</h2>
          <p>{p.texto}</p>
          <ol className="ba-trechos">
            {p.trechos.map((t) => (
              <li key={t.url}>
                <a href={t.url} target="_blank" rel="noopener">
                  <b>{t.nome}</b>
                  <small>{t.paragrafos}</small>
                  <Icone d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />
                </a>
              </li>
            ))}
          </ol>
        </section>
      ))}
      <div className="ba-cartao ba-cic-mais">
        <a href={CIC_PROLOGO.url} target="_blank" rel="noopener">
          <b>Comece pelo Prólogo</b>
          <small>{CIC_PROLOGO.paragrafos} · a vida do homem é conhecer e amar a Deus</small>
        </a>
        <a href={CIC_INICIO} target="_blank" rel="noopener">
          <b>Catecismo completo</b>
          <small>Primeira página no site da Santa Sé</small>
        </a>
        <a href={CIC_INDICE} target="_blank" rel="noopener">
          <b>Índice geral</b>
          <small>Procure um assunto pelo nome</small>
        </a>
        <a href={REFERENCIA[0].url} target="_blank" rel="noopener">
          <b>Compêndio do Catecismo</b>
          <small>598 perguntas e respostas, para estudar e memorizar</small>
        </a>
      </div>
      <p className="ba-nota">O texto oficial do Catecismo abre no site da Santa Sé (© Libreria Editrice Vaticana). Os números (§) ajudam a citar e a encontrar cada ensinamento.</p>
    </div>
  );
}

/* ---------- Documentos ---------- */

function CartaoDoc({ d }: { d: Documento }) {
  return (
    <li>
      <a href={d.url} target="_blank" rel="noopener" className="ba-doc">
        <span className="ba-doc-ano">{d.ano}</span>
        <span className="ba-doc-txt">
          <b>{d.nome}</b>
          <small>
            {d.tipo}
            {d.autor ? ` · ${d.autor}` : ""}
          </small>
          <span>{d.tema}</span>
        </span>
        <Icone d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />
      </a>
    </li>
  );
}

function AbaDocumentos() {
  const [vista, setVista] = useState<"concilios" | "vaticano" | "papas" | "referencia">("concilios");
  const [busca, setBusca] = useState("");
  const [papa, setPapa] = useState("todos");
  const papas = useMemo(() => [...new Set(MAGISTERIO.map((d) => d.autor!.replace(/ \(.*\)/, "")))], []);
  const normal = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const q = normal(busca.trim());
  const achados = q
    ? [...VATICANO_II.flatMap((g) => g.docs), ...MAGISTERIO, ...REFERENCIA].filter((d) => normal(`${d.nome} ${d.tema} ${d.autor ?? ""} ${d.tipo}`).includes(q))
    : null;

  return (
    <div className="ba-secao">
      <label className="ba-procurar">
        <span className="sr-only">Procurar documento</span>
        <Icone d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.5-3.5" />
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Procurar: Eucaristia, família, Lumen Gentium…" />
      </label>

      {achados ? (
        <ul className="ba-docs">{achados.length ? achados.map((d) => <CartaoDoc key={d.url} d={d} />) : <li className="ba-nota">Nenhum documento com esse nome ou tema.</li>}</ul>
      ) : (
        <>
          <div className="ba-seg" role="tablist" aria-label="Tipo de documento">
            {(
              [
                ["concilios", "Concílios"],
                ["vaticano", "Vaticano II"],
                ["papas", "Papas"],
                ["referencia", "Referência"],
              ] as const
            ).map(([id, nome]) => (
              <button key={id} type="button" role="tab" aria-selected={vista === id} onClick={() => setVista(id)}>
                {nome}
              </button>
            ))}
          </div>

          {vista === "concilios" && (
            <>
              <p className="ba-nota">Um concílio ecumênico reúne os bispos do mundo inteiro com o Papa. Foram 21 em dois mil anos; cada um respondeu às perguntas do seu tempo e ajudou a Igreja a professar a mesma fé.</p>
              <ol className="ba-linha ba-concilios">
                {CONCILIOS.map((c) => (
                  <li key={c.n}>
                    <span className="ba-linha-ponto" aria-hidden="true">
                      {c.n}
                    </span>
                    <div>
                      <small>
                        {c.ano} · {c.papa}
                      </small>
                      <h3>{c.nome}</h3>
                      <p>{c.ensinou}</p>
                      {c.n === 21 && (
                        <button type="button" className="ba-entenda" onClick={() => setVista("vaticano")}>
                          Abrir os 16 documentos
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </>
          )}

          {vista === "vaticano" &&
            VATICANO_II.map((g) => (
              <section key={g.grupo} className="ba-grupo-docs">
                <h3>
                  {g.grupo} <small>{g.docs.length}</small>
                </h3>
                <p>{g.texto}</p>
                <ul className="ba-docs">
                  {g.docs.map((d) => (
                    <CartaoDoc key={d.url} d={d} />
                  ))}
                </ul>
              </section>
            ))}

          {vista === "papas" && (
            <>
              <div className="ba-chips ba-filtro" role="radiogroup" aria-label="Papa">
                {["todos", ...papas].map((p) => (
                  <button key={p} type="button" role="radio" aria-checked={papa === p} onClick={() => setPapa(p)}>
                    {p === "todos" ? "Todos" : p}
                  </button>
                ))}
              </div>
              <ul className="ba-docs">
                {MAGISTERIO.filter((d) => papa === "todos" || d.autor!.startsWith(papa)).map((d) => (
                  <CartaoDoc key={d.url} d={d} />
                ))}
              </ul>
            </>
          )}

          {vista === "referencia" && (
            <ul className="ba-docs">
              {REFERENCIA.map((d) => (
                <CartaoDoc key={d.url} d={d} />
              ))}
            </ul>
          )}
        </>
      )}
      <p className="ba-nota">Os documentos abrem no site oficial da Santa Sé, em português.</p>
    </div>
  );
}

/* ---------- Leituras ---------- */

function AbaLeituras() {
  const [nivel, setNivel] = useState<Nivel | "todos">("todos");
  return (
    <div className="ba-secao">
      <div className="ba-chips ba-filtro" role="radiogroup" aria-label="Nível de leitura">
        {(["todos", ...NIVEIS.map((n) => n.id)] as const).map((n) => (
          <button key={n} type="button" role="radio" aria-checked={nivel === n} onClick={() => setNivel(n)}>
            {n === "todos" ? "Todos" : n}
          </button>
        ))}
      </div>
      {nivel !== "todos" && <p className="ba-nota">{NIVEIS.find((n) => n.id === nivel)?.texto}</p>}
      <ul className="ba-indicacoes">
        {INDICACOES.filter((l) => nivel === "todos" || l.nivel === nivel).map((l) => (
          <li key={l.titulo} className="ba-cartao ba-livro-ind">
            <span className="ba-lombada" aria-hidden="true" data-nivel={l.nivel} />
            <div>
              <small>
                {l.tema} · {l.nivel}
              </small>
              <h3>{l.titulo}</h3>
              <p className="ba-autor">
                {l.autor}, {l.epoca}
              </p>
              <p>{l.porque}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="ba-nota">Antes de qualquer livro, a Bíblia: comece por um Evangelho e leia com calma, um capítulo por dia.</p>

      <section className="ba-grupo-docs ba-padres" aria-labelledby="ba-padres-t">
        <h3 id="ba-padres-t">
          Padres da Igreja <small>{PADRES.length}</small>
        </h3>
        <p>Os patriarcas da fé cristã: bispos, mártires e mestres dos primeiros séculos, que receberam a fé dos Apóstolos e a explicaram à Igreja.</p>
        <ol className="ba-padres-lista">
          {PADRES.map((p) => (
            <li key={p.nome} className="ba-cartao">
              <small>
                {p.quando} · {p.onde}
              </small>
              <h4>{p.nome}</h4>
              <p className="ba-autor">Para ler: {p.obra}</p>
              <p>{p.porque}</p>
            </li>
          ))}
        </ol>
        <ul className="ba-links">
          {PADRES_LINKS.map((l) => (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="noopener">
                <b>{l.nome}</b>
                <small>{l.texto}</small>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="ba-cartao ba-lxx" aria-labelledby="ba-lxx-t">
        <h3 id="ba-lxx-t">{SEPTUAGINTA.titulo}</h3>
        <p>{SEPTUAGINTA.resumo}</p>
        <dl>
          {SEPTUAGINTA.pontos.map((p) => (
            <div key={p.nome}>
              <dt>{p.nome}</dt>
              <dd>{p.texto}</dd>
            </div>
          ))}
        </dl>
        <p className="ba-autor">Leia os livros que chegaram até nós pela Septuaginta:</p>
        <div className="ba-chips">
          {SEPTUAGINTA.livros.map((slug) => {
            const l = porSlug.get(slug);
            return l ? (
              <button key={slug} type="button" onClick={() => abrirBiblia(slug, 1)}>
                {l.nome}
              </button>
            ) : null;
          })}
        </div>
        <ul className="ba-links">
          {SEPTUAGINTA.links.map((l) => (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="noopener">
                <b>{l.nome}</b>
                <small>{l.texto}</small>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
