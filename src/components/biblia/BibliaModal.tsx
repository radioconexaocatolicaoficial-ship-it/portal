"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import LIVROS from "@/lib/biblia-livros.json";

type Livro = { slug: string; nome: string; abrev: string; testamento: "AT" | "NT"; capitulos: number };
type Verso = [number, string];
type LivroJson = { nome: string; capitulos: Verso[][] };
type Modo = "texto" | "livro";
type Direcao = "prox" | "ant";

const livros = LIVROS as Livro[];
const LIMITE = 780;

function paginar(versos: Verso[]) {
  const pags: Verso[][] = [];
  let atual: Verso[] = [];
  let chars = 0;
  for (const v of versos) {
    const n = v[1].length + 6;
    if (atual.length > 0 && chars + n > LIMITE) {
      pags.push(atual);
      atual = [];
      chars = 0;
    }
    atual.push(v);
    chars += n;
  }
  if (atual.length) pags.push(atual);
  return pags.length ? pags : [[]];
}

function TextoPagina({ versos, titulo }: { versos: Verso[] | undefined; titulo: string }) {
  if (!versos?.length) return <div className="livro-miolo vazio" />;
  return (
    <div className="livro-miolo">
      <p className="livro-rubrica">{titulo}</p>
      {versos.map(([n, t]) => (
        <p key={n}>
          <sup>{n}</sup> {t}
        </p>
      ))}
    </div>
  );
}

export function BibliaModal({
  livroInicial,
  capInicial,
  modoInicial,
  onClose,
}: {
  livroInicial: string;
  capInicial: number;
  modoInicial: Modo;
  onClose: () => void;
}) {
  const [slug, setSlug] = useState(livroInicial);
  const [cap, setCap] = useState(capInicial);
  const [modo, setModo] = useState<Modo>(modoInicial);
  const [dados, setDados] = useState<LivroJson | null>(null);
  const [erro, setErro] = useState(false);
  const [pags, setPags] = useState<Verso[][]>([]);
  const [folha, setFolha] = useState(0);
  const [virando, setVirando] = useState<Direcao | null>(null);
  const [largo, setLargo] = useState(true);
  const cache = useRef(new Map<string, LivroJson>());
  const [ancora, setAncora] = useState<"inicio" | "fim">("inicio");
  const virandoRef = useRef<Direcao | null>(null);
  const passoRef = useRef(2);
  const dialogRef = useRef<HTMLDivElement>(null);

  const atual = livros.find((l) => l.slug === slug) ?? livros[0];
  const indice = livros.findIndex((l) => l.slug === atual.slug);
  const passo = largo && modo === "livro" ? 2 : 1;
  passoRef.current = passo;
  const versos = dados?.capitulos[cap - 1] ?? [];
  const titulo = `${atual.nome} ${cap}`;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 860px)");
    const aplicar = () => setLargo(mq.matches);
    aplicar();
    mq.addEventListener("change", aplicar);
    return () => mq.removeEventListener("change", aplicar);
  }, []);

  useEffect(() => {
    const fechar = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [onClose]);

  useEffect(() => {
    let ativo = true;
    setErro(false);
    const pronto = cache.current.get(slug);
    if (pronto) {
      setDados(pronto);
      return;
    }
    setDados(null);
    fetch(`/biblia/${slug}.json`)
      .then((r) => {
        if (!r.ok) throw new Error("falha");
        return r.json() as Promise<LivroJson>;
      })
      .then((j) => {
        cache.current.set(slug, j);
        if (ativo) setDados(j);
      })
      .catch(() => {
        if (ativo) setErro(true);
      });
    return () => {
      ativo = false;
    };
  }, [slug]);

  useEffect(() => {
    const novas = paginar(dados?.capitulos[cap - 1] ?? []);
    setPags(novas);
    setVirando(null);
    virandoRef.current = null;
    const ultima = Math.max(0, novas.length - 1);
    const base = ancora === "fim" ? ultima : 0;
    setFolha(passoRef.current === 2 ? base - (base % 2) : base);
  }, [dados, cap, ancora]);

  const concluir = useCallback((dir: Direcao) => {
    if (virandoRef.current !== dir) return;
    virandoRef.current = null;
    setVirando(null);
    setFolha((f) => (dir === "prox" ? f + passoRef.current : Math.max(0, f - passoRef.current)));
  }, []);

  useEffect(() => {
    if (!virando) return;
    const dir = virando;
    const t = window.setTimeout(() => concluir(dir), 780);
    return () => window.clearTimeout(t);
  }, [virando, concluir]);

  function irCapitulo(delta: number, noFim = false) {
    const destino = cap + delta;
    setAncora(noFim ? "fim" : "inicio");
    if (destino >= 1 && destino <= atual.capitulos) {
      setCap(destino);
      return;
    }
    const outro = livros[indice + (delta > 0 ? 1 : -1)];
    if (!outro) return;
    setSlug(outro.slug);
    setCap(delta > 0 ? 1 : outro.capitulos);
  }

  function proxima() {
    if (virando || !dados) return;
    if (folha + passo < pags.length) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setFolha(folha + passo);
      else {
        virandoRef.current = "prox";
        setVirando("prox");
      }
      return;
    }
    irCapitulo(1);
  }

  function anterior() {
    if (virando || !dados) return;
    if (folha > 0) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setFolha(Math.max(0, folha - passo));
      else {
        virandoRef.current = "ant";
        setVirando("ant");
      }
      return;
    }
    irCapitulo(-1, true);
  }

  useEffect(() => {
    if (modo !== "livro") return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") proxima();
      if (e.key === "ArrowLeft") anterior();
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
    // As setas leem o estado atual da página; o efeito se reata a cada mudança.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modo, folha, passo, virando, dados, pags.length, cap, slug]);

  const esq = pags[folha];
  const dir = largo ? pags[folha + 1] : undefined;
  const frente = virando === "prox" ? (largo ? pags[folha + 1] : pags[folha]) : pags[folha];
  const verso = virando === "prox" ? (largo ? pags[folha + 2] : pags[folha + 1]) : pags[folha - 1];
  const paginaAtual = largo ? Math.floor(folha / 2) + 1 : folha + 1;
  const totalPags = Math.max(1, largo ? Math.ceil(pags.length / 2) : pags.length);

  const miolo = !dados ? (
    <p className="biblia-estado">{erro ? "Não foi possível abrir este livro." : "Abrindo a Bíblia…"}</p>
  ) : modo === "texto" ? (
    <div className="biblia-texto">
      <p className="livro-rubrica">{titulo}</p>
      {versos.map(([n, t]) => (
        <p key={n}>
          <sup>{n}</sup> {t}
        </p>
      ))}
      <div className="biblia-nav">
        <button type="button" onClick={() => irCapitulo(-1)} disabled={indice === 0 && cap === 1}>
          Capítulo anterior
        </button>
        <button type="button" onClick={() => irCapitulo(1)} disabled={indice === livros.length - 1 && cap === atual.capitulos}>
          Próximo capítulo
        </button>
      </div>
    </div>
  ) : (
    <div className={`livro-cena ${largo ? "largo" : "estreito"}`}>
      <div className="livro">
        <div className="livro-pagina esq">
          {virando === "ant" ? <TextoPagina versos={pags[folha - (largo ? 2 : 1)]} titulo={titulo} /> : <TextoPagina versos={esq} titulo={titulo} />}
          {esq && <span className="livro-num">{folha + 1}</span>}
        </div>
        {largo && (
          <div className="livro-pagina dir">
            <TextoPagina versos={virando === "prox" ? pags[folha + 3] : dir} titulo={titulo} />
            {(virando === "prox" ? pags[folha + 3] : dir) && <span className="livro-num">{(virando === "prox" ? folha + 3 : folha + 1) + 1}</span>}
          </div>
        )}
        {virando && (
          <div
            className={`folha-vira ${virando} ${largo ? "spread" : "cheia"}`}
            onAnimationEnd={(e) => {
              if (e.target !== e.currentTarget) return;
              if (e.animationName === "biblia-virar-prox" || e.animationName === "biblia-virar-ant") concluir(virando);
            }}
          >
            <div className="face frente">
              <TextoPagina versos={frente} titulo={titulo} />
            </div>
            <div className="face verso">
              <TextoPagina versos={verso} titulo={titulo} />
            </div>
          </div>
        )}
        {largo && <div className="livro-lombada" aria-hidden="true" />}
        <button type="button" className="livro-borda esq" aria-label="Página anterior" onClick={anterior} />
        <button type="button" className="livro-borda dir" aria-label="Próxima página" onClick={proxima} />
      </div>
      <div className="biblia-nav">
        <button type="button" onClick={anterior}>
          Página anterior
        </button>
        <span>
          {paginaAtual} de {totalPags}
        </span>
        <button type="button" onClick={proxima}>
          Próxima página
        </button>
      </div>
    </div>
  );

  return createPortal(
    <div
      className="biblia-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="biblia-janela"
        role="dialog"
        aria-modal="true"
        aria-labelledby="biblia-modal-titulo"
        tabIndex={-1}
      >
        <header className="biblia-topo">
          <div>
            <p className="biblia-selo">Bíblia Sagrada · Ave-Maria</p>
            <h2 id="biblia-modal-titulo">{atual.nome}</h2>
          </div>
          <div className="biblia-controles">
            <label>
              <span className="sr-only">Livro</span>
              <select
                value={slug}
                onChange={(e) => {
                  setAncora("inicio");
                  setSlug(e.target.value);
                  setCap(1);
                }}
              >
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
              <select value={cap} onChange={(e) => { setAncora("inicio"); setCap(Number(e.target.value)); }}>
                {Array.from({ length: atual.capitulos }, (_, i) => (
                  <option key={i + 1} value={i + 1}>Capítulo {i + 1}</option>
                ))}
              </select>
            </label>
            <div className="biblia-modos" role="group" aria-label="Modo de leitura">
              <button type="button" aria-pressed={modo === "texto"} onClick={() => setModo("texto")}>Texto</button>
              <button type="button" aria-pressed={modo === "livro"} onClick={() => setModo("livro")}>Livro</button>
            </div>
            <button type="button" className="biblia-fechar" onClick={onClose}>Fechar</button>
          </div>
        </header>
        {miolo}
      </div>
    </div>,
    document.body,
  );
}
