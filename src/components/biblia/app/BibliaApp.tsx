"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { abrirBiblia, salvarPosicao, useUltimaLeitura } from "@/components/biblia/leitor/estado";
import { BibliaInicio } from "@/components/biblia/leitor/BibliaInicio";
import { carregarLivro, livros, porSlug, type Verso } from "@/components/biblia/leitor/livros";
import { TrilhaMariana, type Faixa } from "@/components/terco/TrilhaMariana";
import { CIC_INDICE, CIC_INICIO, CIC_PROLOGO, type Parte, PARTES, type Trecho } from "./catecismo";
import { RESUMOS } from "./catecismo-resumos";
import { CONCILIOS, MAGISTERIO, REFERENCIA, VATICANO_II, type Documento } from "./documentos";
import { EPOCAS, ESTANTES, PLANOS } from "./estantes";
import { INDICACOES, NIVEIS, type Nivel, PADRES, PADRES_LINKS, SEPTUAGINTA } from "./leituras";
import { capituloNoTempo, carregarYoutube, CREDITO, EVENTO_OUVIR, fimDe, inicioDe, marcarNarrando, type PlayerYT, videoDe } from "./narracao";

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
  const ultima = useUltimaLeitura();
  // A trilha da capela acompanha o tom do livro que a pessoa está lendo
  const harmoniaLeitura = HARMONIA[estanteDe(ultima?.livro.slug ?? "sao-joao")?.id ?? "evangelhos"] ?? HARMONIA.evangelhos;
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
            <small>Os 73 livros narrados</small>
          </span>
        </button>
      </div>

      {/* Ler em silêncio ou com música sacra ou trilha da capela (continua tocando com o leitor aberto) */}
      <div className="ba-ler-musica">
        <TrilhaMariana
          faixas={FAIXAS_BIBLIA}
          chave="cc-biblia-trilha"
          titulo="Música para ler a Palavra"
          rotuloMusicas="Música sacra"
          artista="Bíblia Sagrada · Rádio Conexão Católica"
          modoCapela={harmoniaLeitura[0]}
          descricaoCapela={`Gerada ao vivo. ${harmoniaLeitura[1]}`}
          origem="biblia"
          verbo="lê"
          semVoz
        />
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

/* ---------- Ouvir: a Bíblia narrada (vídeos do canal Bíblia Católica Online), com música ---------- */

const VELOCIDADES: [number, string][] = [
  [0.75, "Devagar"],
  [1, "Normal"],
  [1.25, "Mais rápida"],
  [1.5, "Bem rápida"],
];

function AbaOuvir() {
  const ultima = useUltimaLeitura();
  const [livro, setLivro] = useState("genesis");
  const [cap, setCap] = useState(1);
  const [versos, setVersos] = useState<Verso[]>([]);
  const [tocando, setTocando] = useState(false);
  const [pronto, setPronto] = useState(false);
  const [erro, setErro] = useState(false);
  const [tempo, setTempo] = useState(0);
  const [velocidade, setVelocidade] = useState(1);
  const caixa = useRef<HTMLDivElement>(null);
  const player = useRef<PlayerYT | null>(null);
  const atual = useRef({ livro: "genesis", cap: 1 });
  // capítulo que mudou sozinho (o vídeo seguiu tocando): a tela acompanha, sem pular o vídeo
  const mudouSozinho = useRef<string | null>(null);
  const querTocar = useRef(false);
  const [seguir, setSeguir] = useState(true);
  const seguirRef = useRef(seguir);
  seguirRef.current = seguir;

  // Começa onde a pessoa parou de ler/ouvir
  const iniciou = useRef(false);
  useEffect(() => {
    if (iniciou.current || !ultima) return;
    iniciou.current = true;
    requestAnimationFrame(() => {
      setLivro(ultima.livro.slug);
      setCap(ultima.cap);
    });
  }, [ultima]);

  // O leitor (janela de leitura) pede para ouvir um capítulo
  useEffect(() => {
    const ouvir = (e: Event) => {
      const d = (e as CustomEvent<{ livro: string; cap: number }>).detail;
      if (!d) return;
      querTocar.current = true;
      setLivro(d.livro);
      setCap(d.cap);
    };
    addEventListener(EVENTO_OUVIR, ouvir);
    return () => removeEventListener(EVENTO_OUVIR, ouvir);
  }, []);

  useEffect(() => {
    let vivo = true;
    carregarLivro(livro)
      .then((j) => vivo && setVersos(j.capitulos[cap - 1] ?? []))
      .catch(() => vivo && setVersos([]));
    return () => {
      vivo = false;
    };
  }, [livro, cap]);

  // Cria o player do YouTube uma vez
  useEffect(() => {
    let vivo = true;
    let relogio = 0;
    void carregarYoutube()
      .then((YT) => {
        if (!vivo || !caixa.current) return;
        const alvo = document.createElement("div");
        caixa.current.appendChild(alvo);
        const { livro: l, cap: c } = atual.current;
        player.current = new YT.Player(alvo, {
          host: "https://www.youtube-nocookie.com",
          videoId: videoDe(l) ?? "",
          width: "100%",
          height: "100%",
          playerVars: { start: Math.floor(inicioDe(l, c)), playsinline: 1, rel: 0, modestbranding: 1, iv_load_policy: 3 },
          events: {
            onReady: () => vivo && setPronto(true),
            onError: () => vivo && setErro(true),
            onStateChange: (e) => {
              const tocandoAgora = e.data === 1;
              setTocando(tocandoAgora);
              marcarNarrando(tocandoAgora);
              if (e.data === 0) {
                // fim do vídeo = fim do livro: segue para o próximo livro
                const k = livros.findIndex((x) => x.slug === atual.current.livro);
                const prox = livros[k + 1];
                if (prox && seguirRef.current) {
                  querTocar.current = true;
                  setLivro(prox.slug);
                  setCap(1);
                }
              }
            },
          },
        });
        // Acompanha o tempo: muda o capítulo na tela e para no fim do capítulo, se pedido
        relogio = window.setInterval(() => {
          const p = player.current;
          if (!p || p.getPlayerState?.() !== 1) return;
          const t = p.getCurrentTime();
          const { livro: lv, cap: cp } = atual.current;
          setTempo(t);
          if (!seguirRef.current && t >= fimDe(lv, cp) - 0.4) {
            p.pauseVideo();
            p.seekTo(inicioDe(lv, cp), true);
            return;
          }
          const noTempo = capituloNoTempo(lv, t);
          if (noTempo !== cp) {
            mudouSozinho.current = `${lv}-${noTempo}`;
            setCap(noTempo);
          }
        }, 500);
      })
      .catch(() => vivo && setErro(true));
    return () => {
      vivo = false;
      window.clearInterval(relogio);
      marcarNarrando(false);
      player.current?.destroy();
      player.current = null;
    };
  }, []);

  // Livro/capítulo escolhido: posiciona o vídeo (sem pular quando foi o próprio vídeo que avançou)
  useEffect(() => {
    atual.current = { livro, cap };
    salvarPosicao(livro, cap, 1, "ouvir");
    const p = player.current;
    if (!p || !pronto) return;
    if (mudouSozinho.current === `${livro}-${cap}`) {
      mudouSozinho.current = null;
      return;
    }
    const videoId = videoDe(livro);
    if (!videoId) return;
    const startSeconds = inicioDe(livro, cap);
    const tocar = querTocar.current || p.getPlayerState() === 1;
    querTocar.current = false;
    const mesmo = p.getVideoData?.().video_id === videoId;
    if (mesmo) {
      p.seekTo(startSeconds, true);
      if (tocar) p.playVideo();
    } else if (tocar) p.loadVideoById({ videoId, startSeconds });
    else p.cueVideoById({ videoId, startSeconds });
    setTempo(startSeconds);
  }, [livro, cap, pronto]);

  useEffect(() => {
    player.current?.setPlaybackRate(velocidade);
  }, [velocidade, pronto, livro]);

  const info = porSlug.get(livro)!;
  const estante = estanteDe(livro);
  const [harmonia, descricao] = HARMONIA[estante?.id ?? "evangelhos"] ?? HARMONIA.evangelhos;
  const indice = livros.findIndex((l) => l.slug === livro);
  const ini = inicioDe(livro, cap);
  const fim = fimDe(livro, cap);
  const progresso = fim > ini ? Math.min(1, Math.max(0, (tempo - ini) / (fim - ini))) : 0;
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  const passo = (d: 1 | -1) => {
    const c = cap + d;
    if (c >= 1 && c <= info.capitulos) return setCap(c);
    const outro = livros[indice + d];
    if (outro) {
      setLivro(outro.slug);
      setCap(d === 1 ? 1 : outro.capitulos);
    }
  };

  const alternar = () => {
    const p = player.current;
    if (!p) return;
    if (tocando) return p.pauseVideo();
    // fora do capítulo escolhido: volta ao começo dele
    const t = p.getCurrentTime();
    if (t < ini - 1 || t >= fim - 1) p.seekTo(ini, true);
    p.playVideo();
  };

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
              <select value={cap} onChange={(e) => setCap(Number(e.target.value))}>
                {Array.from({ length: info.capitulos }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="ba-yt" ref={caixa} aria-label={`Narração de ${info.nome} no YouTube`}>
            {!pronto && !erro && <span className="ba-yt-carregando">Carregando a narração…</span>}
            {erro && (
              <span className="ba-yt-carregando">
                Não foi possível carregar a narração agora.{" "}
                <a href={`https://www.youtube.com/watch?v=${videoDe(livro)}&t=${Math.floor(ini)}s`} target="_blank" rel="noopener">
                  Ouvir no YouTube
                </a>
              </span>
            )}
          </div>

          <div className="ba-tocar">
            <button type="button" className="ba-passo" onClick={() => passo(-1)} disabled={cap === 1 && indice === 0} aria-label="Capítulo anterior">
              <Icone d="M15 5l-7 7 7 7" />
            </button>
            <button type="button" className={`tm-play tm-play-xl ba-play${tocando ? " on" : ""}`} onClick={alternar} aria-label={tocando ? "Pausar a narração" : "Ouvir o capítulo"} disabled={!pronto}>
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
          <div className="ba-progresso" aria-hidden="true">
            <span style={{ width: `${progresso * 100}%` }} />
          </div>
          <p className="ba-agora" aria-live="polite">
            <b>
              {info.nome} {cap}
            </b>
            <span>
              {tocando ? `${mmss(Math.max(0, tempo - ini))} de ${mmss(fim - ini)}` : `${versos.length} versículos · ${mmss(fim - ini)} de narração`}
            </span>
          </p>

          <div className="ba-ajustes">
            <label>
              <span>Velocidade</span>
              <select value={velocidade} onChange={(e) => setVelocidade(Number(e.target.value))}>
                {VELOCIDADES.map(([v, n]) => (
                  <option key={v} value={v}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <label className="tm-chave">
              <input type="checkbox" checked={seguir} onChange={(e) => setSeguir(e.target.checked)} />
              <span>Seguir para o próximo capítulo</span>
            </label>
          </div>
          <p className="ba-credito">
            Narração da Bíblia Ave-Maria:{" "}
            <a href={CREDITO.url} target="_blank" rel="noopener">
              {CREDITO.nome}
            </a>{" "}
            (YouTube), em parceria com o catolicaflix.com.
          </p>
        </div>


        <article className="ba-cartao ba-texto" aria-label={`${info.nome} ${cap}`}>
          <h2>
            <span>{info.nome}</span> <b>{cap}</b>
          </h2>
          <p>
            {versos.map(([n, t]) => (
              <span key={n} data-v={n}>
                <sup>{n}</sup>
                {t}{" "}
              </span>
            ))}
          </p>
          <p className="ba-dica">Acompanhe o texto enquanto ouve. A narração segue a tradução Ave-Maria.</p>
        </article>
      </div>
    </div>
  );
}

/* ---------- Catecismo ---------- */

/** Todos os trechos em ordem (para o modal andar para o anterior e o próximo). */
const TRECHOS: { t: Trecho; parte: Parte | null }[] = [{ t: CIC_PROLOGO, parte: null }, ...PARTES.flatMap((p) => p.trechos.map((t) => ({ t, parte: p })))];

/** Modal de um trecho do Catecismo: a explicação do portal e o caminho para o texto oficial. */
function ModalCatecismo({ i, ir, fechar }: { i: number; ir: (n: number) => void; fechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t, parte } = TRECHOS[i];
  const r = RESUMOS[t.nome];
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    const ov = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = ov;
    };
  }, []);
  useEffect(() => {
    ref.current?.querySelector(".ba-modal-corpo")?.scrollTo({ top: 0 });
  }, [i]);
  return (
    <dialog
      ref={ref}
      className="ba-modal"
      style={{ "--ba-cor": parte?.cor ?? "#ffc61a" } as React.CSSProperties}
      aria-labelledby="ba-modal-t"
      onClose={fechar}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
    >
      <div className="ba-modal-caixa">
        <header className="ba-modal-cab">
          <span>{parte ? `${parte.n}ª parte · ${parte.nome}` : "Catecismo da Igreja Católica"}</span>
          <button type="button" className="ba-modal-fechar" aria-label="Fechar" onClick={() => ref.current?.close()}>
            <Icone d="M6 6l12 12M18 6 6 18" />
          </button>
        </header>
        <div className="ba-modal-corpo">
          <h2 id="ba-modal-t">{t.nome}</h2>
          <p className="ba-modal-par">{t.paragrafos}</p>
          {r && (
            <>
              <p className="ba-modal-resumo">{r.resumo}</p>
              <h3>O que você encontra aqui</h3>
              <ul className="ba-modal-pontos">
                {r.pontos.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </>
          )}
          <a href={t.url} target="_blank" rel="noopener" className="ba-modal-oficial">
            Ler o texto oficial completo
            <small>Site da Santa Sé · © Libreria Editrice Vaticana</small>
          </a>
        </div>
        <footer className="ba-modal-nav">
          <button type="button" onClick={() => ir(i - 1)} disabled={i === 0}>
            <Icone d="M15 5l-7 7 7 7" />
            Anterior
          </button>
          <span>
            {i + 1} de {TRECHOS.length}
          </span>
          <button type="button" onClick={() => ir(i + 1)} disabled={i === TRECHOS.length - 1}>
            Próximo
            <Icone d="M9 5l7 7-7 7" />
          </button>
        </footer>
      </div>
    </dialog>
  );
}

function AbaCatecismo() {
  const [parte, setParte] = useState<number | null>(1);
  const [aberto, setAberto] = useState<number | null>(null);
  const abrir = (t: Trecho) => setAberto(TRECHOS.findIndex((x) => x.t.url === t.url));
  return (
    <div className="ba-secao">
      {aberto !== null && <ModalCatecismo i={aberto} ir={setAberto} fechar={() => setAberto(null)} />}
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
                <button type="button" onClick={() => abrir(t)}>
                  <b>{t.nome}</b>
                  <small>{t.paragrafos}</small>
                  <Icone d="M9 5l7 7-7 7" />
                </button>
              </li>
            ))}
          </ol>
        </section>
      ))}
      <div className="ba-cartao ba-cic-mais">
        <button type="button" onClick={() => abrir(CIC_PROLOGO)}>
          <b>Comece pelo Prólogo</b>
          <small>{CIC_PROLOGO.paragrafos} · a vida do homem é conhecer e amar a Deus</small>
        </button>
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
      <p className="ba-nota">Toque num capítulo para ver a explicação aqui mesmo. O texto oficial completo do Catecismo fica no site da Santa Sé (© Libreria Editrice Vaticana). Os números (§) ajudam a citar e a encontrar cada ensinamento.</p>
    </div>
  );
}

/* ---------- Documentos ---------- */

/** O que é cada tipo de documento (texto do portal). */
const TIPO_DOC: [RegExp, string][] = [
  [/Constituição dogmática/, "Uma constituição dogmática apresenta solenemente verdades da fé que a Igreja ensina."],
  [/Constituição pastoral/, "Uma constituição pastoral aplica a fé às questões do mundo de hoje."],
  [/Constituição apostólica/, "Uma constituição apostólica é um documento solene do Papa, que regula ou promulga assuntos importantes da Igreja."],
  [/Constituição/, "Uma constituição é um dos documentos mais importantes de um concílio."],
  [/Decreto/, "Um decreto dá orientações práticas para a vida e a missão da Igreja."],
  [/Declaração/, "Uma declaração expõe a posição da Igreja sobre um tema específico."],
  [/Encíclica/, "Uma encíclica é uma carta do Papa a toda a Igreja, sobre a fé, a moral ou questões sociais."],
  [/Exortação/, "Uma exortação apostólica é um texto do Papa que anima e orienta os fiéis, muitas vezes depois de um Sínodo."],
  [/Carta apostólica/, "Uma carta apostólica é um documento do Papa sobre um tema da vida da Igreja."],
  [/Catecismo|Compêndio/, "Um catecismo reúne de forma organizada o conteúdo da fé católica."],
  [/Código/, "O Código reúne as leis da Igreja (direito canônico)."],
];
const sobreTipo = (t: string) => TIPO_DOC.find(([r]) => r.test(t))?.[1] ?? "";

function CartaoDoc({ d, abrir }: { d: Documento; abrir: (d: Documento) => void }) {
  return (
    <li>
      <button type="button" className="ba-doc" onClick={() => abrir(d)}>
        <span className="ba-doc-ano">{d.ano}</span>
        <span className="ba-doc-txt">
          <b>{d.nome}</b>
          <small>
            {d.tipo}
            {d.autor ? ` · ${d.autor}` : ""}
          </small>
          <span>{d.tema}</span>
        </span>
        <Icone d="M9 5l7 7-7 7" />
      </button>
    </li>
  );
}

/** Modal de um documento: do que trata, que tipo de texto é e o caminho para o texto oficial. */
function ModalDoc({ lista, i, ir, fechar }: { lista: Documento[]; i: number; ir: (n: number) => void; fechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const d = lista[i];
  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
    const ov = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = ov;
    };
  }, []);
  return (
    <dialog ref={ref} className="ba-modal" style={{ "--ba-cor": "#ffc61a" } as React.CSSProperties} aria-labelledby="ba-doc-t" onClose={fechar} onClick={(e) => e.target === e.currentTarget && ref.current?.close()}>
      <div className="ba-modal-caixa">
        <header className="ba-modal-cab">
          <span>
            {d.tipo} · {d.ano}
          </span>
          <button type="button" className="ba-modal-fechar" aria-label="Fechar" onClick={() => ref.current?.close()}>
            <Icone d="M6 6l12 12M18 6 6 18" />
          </button>
        </header>
        <div className="ba-modal-corpo">
          <h2 id="ba-doc-t">{d.nome}</h2>
          {d.autor && <p className="ba-modal-par">{d.autor}</p>}
          <p className="ba-modal-resumo">{d.tema}.</p>
          {sobreTipo(d.tipo) && (
            <>
              <h3>Que tipo de documento é</h3>
              <ul className="ba-modal-pontos">
                <li>{sobreTipo(d.tipo)}</li>
                <li>Publicado em {d.ano}{d.autor ? ` por ${d.autor}` : ""}.</li>
              </ul>
            </>
          )}
          <a href={d.url} target="_blank" rel="noopener" className="ba-modal-oficial">
            Ler o documento oficial completo
            <small>Site da Santa Sé · © Libreria Editrice Vaticana</small>
          </a>
        </div>
        {lista.length > 1 && (
          <footer className="ba-modal-nav">
            <button type="button" onClick={() => ir(i - 1)} disabled={i === 0}>
              <Icone d="M15 5l-7 7 7 7" />
              Anterior
            </button>
            <span>
              {i + 1} de {lista.length}
            </span>
            <button type="button" onClick={() => ir(i + 1)} disabled={i === lista.length - 1}>
              Próximo
              <Icone d="M9 5l7 7-7 7" />
            </button>
          </footer>
        )}
      </div>
    </dialog>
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
  // Modal: abre o documento dentro da lista em que ele está (para ir ao anterior e ao próximo)
  const [modal, setModal] = useState<{ lista: Documento[]; i: number } | null>(null);
  const abrirEm = (lista: Documento[]) => (d: Documento) => setModal({ lista, i: lista.findIndex((x) => x.url === d.url) });

  return (
    <div className="ba-secao">
      {modal && <ModalDoc lista={modal.lista} i={modal.i} ir={(i) => setModal({ ...modal, i })} fechar={() => setModal(null)} />}
      <label className="ba-procurar">
        <span className="sr-only">Procurar documento</span>
        <Icone d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.5-3.5" />
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Procurar: Eucaristia, família, Lumen Gentium…" />
      </label>

      {achados ? (
        <ul className="ba-docs">{achados.length ? achados.map((d) => <CartaoDoc key={d.url} d={d} abrir={abrirEm(achados)} />) : <li className="ba-nota">Nenhum documento com esse nome ou tema.</li>}</ul>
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
                    <CartaoDoc key={d.url} d={d} abrir={abrirEm(g.docs)} />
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
                {MAGISTERIO.filter((d) => papa === "todos" || d.autor!.startsWith(papa)).map((d, _k, lista) => (
                  <CartaoDoc key={d.url} d={d} abrir={abrirEm(lista)} />
                ))}
              </ul>
            </>
          )}

          {vista === "referencia" && (
            <ul className="ba-docs">
              {REFERENCIA.map((d) => (
                <CartaoDoc key={d.url} d={d} abrir={abrirEm(REFERENCIA)} />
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
