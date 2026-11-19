"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SecoesCelular } from "../SecoesCelular";
import type { Diocese, DioceseComDistancia } from "@/lib/dioceses";
import { PauseIcon, PlayIcon } from "../icons";
import { usePlayer } from "../player/PlayerProvider";

type Aba = "cidade" | "municipio" | "estado" | "pais";
const ABAS: { id: Aba; label: string }[] = [
  { id: "cidade", label: "Cidade" },
  { id: "municipio", label: "Município" },
  { id: "estado", label: "Estado" },
  { id: "pais", label: "País" },
];
const SECOES = [
  { id: "sua-diocese", label: "Sua diocese" },
  { id: "destaques", label: "Destaques" },
];

type Destaque = Diocese & { texto: string; cor: string; noticias?: string };
type Lugar = { nome: string; detalhe: string; lat: number; lon: number; iso: string | null };
type Pais = { iso: string; nome: string; total: number };
type Estado = { nome: string; sigla: string | null; total: number };
type LocalSalvo = { cidade?: string; uf?: string; lat: number; lon: number };

const UFS = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];

const fmtKm = (km: number) => (km < 1 ? "menos de 1 km" : `${Math.round(km).toLocaleString("pt-BR")} km`);
const mapa = (d: Diocese) => (d.lat !== null ? `https://www.google.com/maps/search/?api=1&query=${d.lat},${d.lon}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Catedral ${d.sede ?? d.nome}`)}`);
const onde = (d: Diocese) => [d.sede, d.estado && d.estado !== d.sede ? d.estado : null, d.pais].filter(Boolean).join(" · ");

async function api<T>(params: Record<string, string>): Promise<T> {
  const r = await fetch(`/api/dioceses?${new URLSearchParams(params)}`);
  if (!r.ok) throw new Error(String(r.status));
  return r.json() as Promise<T>;
}

function Icone({ d, className = "size-4" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
const I = {
  pin: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  site: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z",
  alvo: "M12 2v3M12 19v3M2 12h3M19 12h3M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z",
  lupa: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-3.5-3.5",
  cruz: "M12 3v18M7 8h10",
};

function CartaoDiocese({ d, km, destaque = false }: { d: Diocese; km?: number; destaque?: boolean }) {
  return (
    <li className={`dio-cartao ${destaque ? "dio-cartao-destaque" : ""}`}>
      <span className="dio-tipo">{d.tipo}</span>
      <h3 className="dio-nome">{d.nome}</h3>
      <p className="dio-onde">
        <Icone d={I.pin} className="size-3.5 shrink-0" />
        <span>{onde(d)}</span>
      </p>
      {d.catedral && <p className="dio-catedral">{d.catedral}</p>}
      {km !== undefined && <p className="dio-km">Catedral a {fmtKm(km)}</p>}
      <p className="dio-links">
        {d.site && (
          <a href={d.site} target="_blank" rel="noopener">
            <Icone d={I.site} className="size-3.5" /> Site oficial
          </a>
        )}
        <a href={mapa(d)} target="_blank" rel="noopener">
          <Icone d={I.pin} className="size-3.5" /> Mapa
        </a>
      </p>
    </li>
  );
}

function Lista({ dioceses, vazio, destacarPrimeira = true }: { dioceses: (Diocese | DioceseComDistancia)[]; vazio?: string; destacarPrimeira?: boolean }) {
  if (!dioceses.length) return vazio ? <p className="dio-vazio">{vazio}</p> : null;
  return (
    <ul className="dio-grade">
      {dioceses.map((d, i) => (
        <CartaoDiocese key={d.id} d={d} km={"km" in d ? d.km : undefined} destaque={destacarPrimeira && "km" in d && i === 0} />
      ))}
    </ul>
  );
}

/* ---------- Submenu fixo, no estilo do site da rádio ---------- */
function SubMenu({ atual, aba, irPara }: { atual: string; aba: Aba; irPara: (alvo: string) => void }) {
  const itens = [...SECOES, ...ABAS.map((a) => ({ id: a.id, label: a.label })), { id: "noticias", label: "Notícias" }];
  const ativo = atual === "buscar" ? aba : atual;
  const lista = useRef<HTMLUListElement>(null);
  const { toggle, isPlaying, isCurrent, status, live } = usePlayer();
  const tocando = isPlaying(live);
  useEffect(() => {
    const ul = lista.current;
    const el = ul?.querySelector<HTMLElement>('[aria-current="true"]');
    if (ul && el) ul.scrollTo({ left: el.offsetLeft - (ul.clientWidth - el.clientWidth) / 2, behavior: "smooth" });
  }, [ativo]);
  return (
    <nav aria-label="Navegação das dioceses" className="dio-sub">
      <div className="dio-sub-inner max-w-site">
        <span className="dio-sub-marca">
          <Icone d={I.cruz} className="size-4" /> Dioceses
        </span>
        <SecoesCelular itens={itens} atual={ativo} titulo="Dioceses" onIr={irPara} />
        <ul ref={lista} className="dio-sub-lista">
          {itens.map((i, n) => (
            <li key={i.id} className={n === SECOES.length ? "dio-sub-divisor" : undefined}>
              <a
                href={`#${i.id}`}
                className="dio-sub-link"
                aria-current={ativo === i.id ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  irPara(i.id);
                }}
              >
                {i.label}
              </a>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => toggle(live)} className="dio-sub-play" aria-pressed={tocando} aria-label={tocando ? "Pausar a rádio" : "Ouvir a rádio ao vivo"}>
          {isCurrent(live) && status === "loading" ? <span className="spinner" /> : tocando ? <PauseIcon className="size-4" /> : <PlayIcon className="ml-0.5 size-4" />}
        </button>
      </div>
    </nav>
  );
}

/* ---------- A diocese de onde a pessoa está ---------- */
const CHAVE_ESCOLHA = "cc-diocese-local";

function lerLocal(): (LocalSalvo & { escolhido?: boolean }) | null {
  try {
    const escolha = JSON.parse(localStorage.getItem(CHAVE_ESCOLHA) || "null");
    if (escolha && typeof escolha.lat === "number") return { ...escolha, escolhido: true };
    const s = JSON.parse(localStorage.getItem("cc-local") || "null");
    if (s && typeof s.lat === "number" && Date.now() - (s.em ?? 0) < 1000 * 60 * 60 * 24 * 7) return s;
  } catch {
    /* sem armazenamento */
  }
  return null;
}

function EscolherMunicipio({ aoEscolher, carregando }: { aoEscolher: (municipio: string, uf: string) => void; carregando: boolean }) {
  const [uf, setUf] = useState("SP");
  const [municipios, setMunicipios] = useState<string[]>([]);
  const [nome, setNome] = useState("");
  useEffect(() => {
    let vivo = true;
    setMunicipios([]);
    fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios`)
      .then((r) => r.json())
      .then((l: { nome: string }[]) => vivo && setMunicipios(l.map((m) => m.nome).sort((a, b) => a.localeCompare(b, "pt"))))
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [uf]);
  return (
    <form
      className="dio-escolher"
      onSubmit={(e) => {
        e.preventDefault();
        if (nome.trim()) aoEscolher(nome.trim(), uf);
      }}
    >
      <div className="dio-form">
        <label className="dio-select">
          <span className="sr-only">Estado</span>
          <select value={uf} onChange={(e) => setUf(e.target.value)}>
            {UFS.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </label>
        <label className="dio-campo">
          <Icone d={I.pin} className="size-5 text-[var(--tinta-3)]" />
          <span className="sr-only">Seu município</span>
          <input list="dio-meu-municipio" value={nome} onChange={(e) => setNome(e.target.value)} placeholder={municipios.length ? "Seu município" : "Carregando municípios…"} autoComplete="address-level2" />
          <datalist id="dio-meu-municipio">
            {municipios.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </label>
      </div>
      <button type="submit" className="dio-btn mt-2 w-full" disabled={carregando}>
        {carregando ? "Procurando…" : "Ver a minha diocese"}
      </button>
    </form>
  );
}

function SuaDiocese({ totalDioceses, totalPaises }: { totalDioceses: number; totalPaises: number }) {
  const [estado, setEstado] = useState<"inicio" | "procurando" | "pronto" | "negado" | "sem-suporte">("inicio");
  const [local, setLocal] = useState<(LocalSalvo & { escolhido?: boolean }) | null>(null);
  const [perto, setPerto] = useState<DioceseComDistancia[]>([]);
  const [trocando, setTrocando] = useState(false);
  const [convite, setConvite] = useState(false);

  const carregar = useCallback(async (entrada: LocalSalvo & { escolhido?: boolean }) => {
    let l = entrada;
    setEstado("procurando");
    // Sem a cidade e a UF não dá para usar a lista de municípios: completa pelas coordenadas.
    if (!l.uf || !l.cidade || l.cidade === "sua região") {
      try {
        const c = (await (await fetch(`/api/cidade?lat=${l.lat}&lon=${l.lon}`)).json()) as { cidade: string | null; uf: string | null };
        if (c.cidade) {
          l = { ...l, cidade: c.cidade, uf: c.uf ?? undefined };
          if (!l.escolhido) localStorage.setItem("cc-local", JSON.stringify({ ...l, em: Date.now() }));
        }
      } catch {
        /* segue só com as coordenadas */
      }
    }
    setLocal(l);
    try {
      const d = await api<{ dioceses: DioceseComDistancia[] }>({
        lat: String(l.lat),
        lon: String(l.lon),
        n: "4",
        ...(l.cidade ? { cidade: l.cidade } : {}),
        ...(l.uf ? { uf: l.uf, iso: "BR" } : {}),
      });
      setPerto(d.dioceses);
      setEstado("pronto");
      setTrocando(false);
      setConvite(false);
    } catch {
      setEstado("negado");
    }
  }, []);

  const ativarGps = useCallback(() => {
    setConvite(false);
    if (!("geolocation" in navigator)) return setEstado("sem-suporte");
    setEstado("procurando");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        let cidade: string | undefined;
        let uf: string | undefined;
        try {
          const c = (await (await fetch(`/api/cidade?lat=${lat}&lon=${lon}`)).json()) as { cidade: string | null; uf: string | null };
          cidade = c.cidade ?? undefined;
          uf = c.uf ?? undefined;
        } catch {
          /* fica sem o nome da cidade */
        }
        const l = { cidade, uf, lat, lon };
        try {
          localStorage.removeItem(CHAVE_ESCOLHA);
          localStorage.setItem("cc-local", JSON.stringify({ ...l, cidade: cidade ?? "sua região", em: Date.now() }));
        } catch {
          /* navegação privada */
        }
        carregar(l);
      },
      () => setEstado("negado"),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5 * 60 * 1000 },
    );
  }, [carregar]);

  const escolherMunicipio = useCallback(
    async (municipio: string, uf: string) => {
      setEstado("procurando");
      try {
        const d = await api<{ lugares: Lugar[]; dioceses: DioceseComDistancia[] }>({ local: `${municipio}, ${uf}, Brasil` });
        const lugar = d.lugares[0];
        if (!lugar || !d.dioceses.length) return setEstado("negado");
        const l = { cidade: municipio, uf, lat: lugar.lat, lon: lugar.lon, escolhido: true };
        try {
          localStorage.setItem(CHAVE_ESCOLHA, JSON.stringify(l));
        } catch {
          /* navegação privada */
        }
        setLocal(l);
        setPerto(d.dioceses.slice(0, 4));
        setEstado("pronto");
        setTrocando(false);
        setConvite(false);
      } catch {
        setEstado("negado");
      }
    },
    [],
  );

  // Ao abrir a página: usa o local já salvo; se não houver, convida a ativar a localização (sem pedir sozinho).
  useEffect(() => {
    const salvo = lerLocal();
    if (salvo) carregar(salvo);
    else {
      let dispensado = false;
      try {
        dispensado = sessionStorage.getItem("cc-diocese-convite") === "0";
      } catch {
        /* sem armazenamento */
      }
      if (!dispensado) setConvite(true);
    }
  }, [carregar]);

  const dispensar = () => {
    setConvite(false);
    try {
      sessionStorage.setItem("cc-diocese-convite", "0");
    } catch {
      /* sem armazenamento */
    }
  };

  const [principal, ...outras] = perto;
  const pronto = estado === "pronto" && principal;
  const ondeEsta = local?.cidade ? `${local.cidade}${local.uf ? `, ${local.uf}` : ""}` : "sua região";

  return (
    <section id="sua-diocese" className="dio-secao dio-secao-topo" aria-labelledby="dio-mundo-t">
      <div className="dio-sua">
        <div className="dio-sua-principal">
          <h1 id="dio-mundo-t" className="dio-mundo-titulo">
            Dioceses do mundo
          </h1>
          <p className="dio-mundo-texto">
            As <strong>{totalDioceses.toLocaleString("pt-BR")}</strong> dioceses e arquidioceses da Igreja Católica Apostólica Romana, em <strong>{totalPaises}</strong> países. Encontre a sua pela localização, pela cidade, pelo município, pelo estado ou pelo país.
          </p>
          <hr className="dio-sua-divisor" />

          {pronto ? (
            <>
              <p className="dio-sua-rotulo">
                <span className="dio-pulso" aria-hidden="true" /> {local?.escolhido ? "Seu município" : "Você está em"}: {ondeEsta}
              </p>
              <h2 className="dio-sua-nome">{principal.nome}</h2>
              <p className="dio-sua-onde">
                {onde(principal)}
                {principal.catedral ? ` · ${principal.catedral}` : ""}
              </p>
              <p className="dio-links dio-links-claro">
                {principal.site && (
                  <a href={principal.site} target="_blank" rel="noopener">
                    <Icone d={I.site} className="size-3.5" /> Site oficial
                  </a>
                )}
                <a href={mapa(principal)} target="_blank" rel="noopener">
                  <Icone d={I.pin} className="size-3.5" /> Catedral no mapa
                </a>
                <button type="button" onClick={() => setTrocando(true)}>
                  Não é aqui? Trocar
                </button>
              </p>
              <p className="dio-nota">
                {principal.pelaLista
                  ? "Encontrada pela lista de municípios de cada diocese. Confirme na sua paróquia se tiver dúvida."
                  : "Calculado pela catedral mais próxima. Nas divisas entre dioceses, confirme na sua paróquia."}
              </p>
            </>
          ) : estado === "procurando" ? (
            <p className="dio-sua-rotulo">Procurando a sua diocese…</p>
          ) : (
            <>
              <h2 className="dio-sua-nome">Qual é a sua diocese?</h2>
              <p className="dio-sua-onde">
                {estado === "negado"
                  ? "Não conseguimos a localização do aparelho. Ative a localização no navegador ou escolha o seu município ao lado."
                  : estado === "sem-suporte"
                    ? "Este navegador não informa a localização. Escolha o seu município ao lado."
                    : "Ative a localização e o portal mostra a diocese de onde você está. Ela é usada só para encontrar a diocese e não é enviada a ninguém."}
              </p>
              <button type="button" onClick={ativarGps} className="dio-btn-ouro">
                <Icone d={I.alvo} className="size-5" /> Ativar minha localização
              </button>
            </>
          )}
        </div>

        <div className="dio-sua-lado">
          {pronto && !trocando ? (
            <>
              <div className="dio-cabeca">
                <p className="dio-sub-titulo !mb-0">Também perto de você</p>
                <button type="button" onClick={ativarGps} className="dio-btn-leve">
                  <Icone d={I.alvo} /> Atualizar localização
                </button>
              </div>
              <Lista dioceses={outras} destacarPrimeira={false} />
            </>
          ) : (
            <div className="dio-escolha">
              <p className="dio-sub-titulo">Escolha o seu município</p>
              <p className="dio-nota !mt-0 mb-3">Para quem não quer usar a localização ou quando ela não acerta a cidade (comum no computador). A escolha fica salva neste aparelho.</p>
              <EscolherMunicipio aoEscolher={escolherMunicipio} carregando={estado === "procurando"} />
              <p className="dio-nota">
                Fora do Brasil? Use a busca <a href="#cidade">por cidade</a>.
              </p>
              {pronto && (
                <button type="button" onClick={() => setTrocando(false)} className="dio-btn-leve mt-3">
                  Voltar
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {convite && (
        <div className="dio-convite" role="dialog" aria-label="Encontrar a sua diocese">
          <span className="dio-convite-icone" aria-hidden="true">
            <Icone d={I.alvo} className="size-5" />
          </span>
          <p>Quer ver a diocese de onde você está?</p>
          <button type="button" onClick={ativarGps} className="dio-btn-ouro dio-btn-pequeno">
            Ativar localização
          </button>
          <button type="button" onClick={dispensar} className="dio-convite-fechar" aria-label="Agora não">
            Agora não
          </button>
        </div>
      )}
    </section>
  );
}

/* ---------- Busca: cidade, município, estado e país ---------- */
function BuscaCidade() {
  const [texto, setTexto] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [escolhido, setEscolhido] = useState<Lugar | null>(null);
  const [dioceses, setDioceses] = useState<DioceseComDistancia[]>([]);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (texto.trim().length < 2) return;
    setCarregando(true);
    setErro("");
    try {
      const d = await api<{ lugares: Lugar[]; dioceses: DioceseComDistancia[]; erro?: string }>({ local: texto.trim() });
      setLugares(d.lugares);
      setEscolhido(d.lugares[0] ?? null);
      setDioceses(d.dioceses);
      if (d.erro) setErro(d.erro);
      else if (!d.lugares.length) setErro("Não encontramos essa cidade. Confira a grafia ou acrescente o estado e o país.");
    } catch {
      setErro("A busca não respondeu agora. Tente de novo em instantes.");
    }
    setCarregando(false);
  };

  const escolher = async (l: Lugar) => {
    setEscolhido(l);
    setCarregando(true);
    try {
      const d = await api<{ dioceses: DioceseComDistancia[] }>({ lat: String(l.lat), lon: String(l.lon), n: "8", cidade: l.nome, ...(l.iso ? { iso: l.iso } : {}) });
      setDioceses(d.dioceses);
    } catch {
      setErro("A busca não respondeu agora. Tente de novo em instantes.");
    }
    setCarregando(false);
  };

  return (
    <div>
      <form onSubmit={enviar} className="dio-form" role="search">
        <label className="dio-campo">
          <Icone d={I.lupa} className="size-5 text-[var(--tinta-3)]" />
          <span className="sr-only">Cidade</span>
          <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Qualquer cidade do mundo: Recife, Lisboa, Roma, Nova York…" autoComplete="off" />
        </label>
        <button type="submit" className="dio-btn" disabled={carregando}>
          {carregando ? "Buscando…" : "Buscar"}
        </button>
      </form>
      {erro && <p className="dio-vazio">{erro}</p>}
      {lugares.length > 1 && (
        <div className="dio-chips" aria-label="Outras cidades com esse nome">
          {lugares.map((l) => (
            <button key={`${l.nome}${l.detalhe}`} type="button" onClick={() => escolher(l)} className="dio-chip" aria-pressed={escolhido === l}>
              {l.nome} <small>{l.detalhe}</small>
            </button>
          ))}
        </div>
      )}
      {escolhido && dioceses.length > 0 && (
        <>
          <p className="dio-resultado">
            Dioceses mais próximas de <strong>{escolhido.nome}</strong> {escolhido.detalhe && `(${escolhido.detalhe})`}. A primeira é, muito provavelmente, a diocese da cidade.
          </p>
          <Lista dioceses={dioceses} />
        </>
      )}
    </div>
  );
}

function BuscaMunicipio() {
  const [uf, setUf] = useState("SP");
  const [municipios, setMunicipios] = useState<string[]>([]);
  const [nome, setNome] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [dioceses, setDioceses] = useState<DioceseComDistancia[]>([]);
  const [escolhido, setEscolhido] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    let vivo = true;
    setMunicipios([]);
    fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios`)
      .then((r) => r.json())
      .then((l: { nome: string }[]) => vivo && setMunicipios(l.map((m) => m.nome).sort((a, b) => a.localeCompare(b, "pt"))))
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [uf]);

  const buscar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return;
    setCarregando(true);
    setErro("");
    try {
      const d = await api<{ lugares: Lugar[]; dioceses: DioceseComDistancia[] }>({ local: `${nome.trim()}, ${uf}, Brasil` });
      setDioceses(d.dioceses);
      setEscolhido(`${nome.trim()} (${uf})`);
      if (!d.dioceses.length) setErro("Não encontramos esse município. Escolha um nome da lista.");
    } catch {
      setErro("A busca não respondeu agora. Tente de novo em instantes.");
    }
    setCarregando(false);
  };

  return (
    <div>
      <form onSubmit={buscar} className="dio-form">
        <label className="dio-select">
          <span className="sr-only">Estado</span>
          <select value={uf} onChange={(e) => setUf(e.target.value)}>
            {UFS.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </label>
        <label className="dio-campo">
          <Icone d={I.lupa} className="size-5 text-[var(--tinta-3)]" />
          <span className="sr-only">Município</span>
          <input list="dio-municipios" value={nome} onChange={(e) => setNome(e.target.value)} placeholder={municipios.length ? `Um dos ${municipios.length} municípios de ${uf}` : "Carregando municípios…"} autoComplete="off" />
          <datalist id="dio-municipios">
            {municipios.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </label>
        <button type="submit" className="dio-btn" disabled={carregando}>
          {carregando ? "Buscando…" : "Ver diocese"}
        </button>
      </form>
      <p className="dio-nota">Os 5.570 municípios do Brasil, pela lista oficial do IBGE.</p>
      {erro && <p className="dio-vazio">{erro}</p>}
      {escolhido && dioceses.length > 0 && (
        <>
          <p className="dio-resultado">
            Dioceses mais próximas de <strong>{escolhido}</strong>. A primeira é, muito provavelmente, a diocese do município.
          </p>
          <Lista dioceses={dioceses} />
        </>
      )}
    </div>
  );
}

function usePaises() {
  const [paises, setPaises] = useState<Pais[]>([]);
  useEffect(() => {
    api<{ paises: Pais[] }>({})
      .then((d) => setPaises(d.paises))
      .catch(() => {});
  }, []);
  return paises;
}

function BuscaEstado() {
  const paises = usePaises();
  const [iso, setIso] = useState("BR");
  const [estados, setEstados] = useState<Estado[]>([]);
  const [estado, setEstado] = useState<string | null>(null);
  const [dioceses, setDioceses] = useState<Diocese[]>([]);

  useEffect(() => {
    setEstado(null);
    setDioceses([]);
    api<{ estados: Estado[] }>({ pais: iso })
      .then((d) => setEstados(d.estados))
      .catch(() => {});
  }, [iso]);

  const abrir = async (nome: string) => {
    setEstado(nome);
    const d = await api<{ dioceses: Diocese[] }>({ pais: iso, estado: nome });
    setDioceses(d.dioceses);
  };

  return (
    <div>
      <label className="dio-select dio-select-largo">
        <span className="dio-rotulo-campo">País</span>
        <select value={iso} onChange={(e) => setIso(e.target.value)}>
          {(paises.length ? paises : [{ iso: "BR", nome: "Brasil", total: 0 }]).map((p) => (
            <option key={p.iso} value={p.iso}>
              {p.nome}
            </option>
          ))}
        </select>
      </label>
      <div className="dio-chips">
        {estados.map((e) => (
          <button key={e.nome} type="button" className="dio-chip" aria-pressed={estado === e.nome} onClick={() => abrir(e.nome)}>
            {e.nome} <small>{e.total}</small>
          </button>
        ))}
      </div>
      {estado && (
        <>
          <p className="dio-resultado">
            <strong>{dioceses.length}</strong> {dioceses.length === 1 ? "diocese" : "dioceses e arquidioceses"} em {estado}
          </p>
          <Lista dioceses={dioceses} />
        </>
      )}
    </div>
  );
}

function BuscaPais() {
  const paises = usePaises();
  const [filtro, setFiltro] = useState("");
  const [iso, setIso] = useState<string | null>(null);
  const [dioceses, setDioceses] = useState<Diocese[]>([]);
  const [nomeBusca, setNomeBusca] = useState("");
  const [achadas, setAchadas] = useState<Diocese[] | null>(null);

  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const visiveis = paises.filter((p) => norm(p.nome).includes(norm(filtro)));
  const total = paises.reduce((s, p) => s + p.total, 0);

  const abrir = async (p: Pais) => {
    setIso(p.iso);
    setAchadas(null);
    const d = await api<{ dioceses: Diocese[] }>({ pais: p.iso });
    setDioceses(d.dioceses);
  };

  const buscarNome = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nomeBusca.trim().length < 2) return;
    setIso(null);
    const d = await api<{ dioceses: Diocese[] }>({ q: nomeBusca.trim() });
    setAchadas(d.dioceses);
  };

  const pais = paises.find((p) => p.iso === iso);
  return (
    <div>
      <form onSubmit={buscarNome} className="dio-form" role="search">
        <label className="dio-campo">
          <Icone d={I.lupa} className="size-5 text-[var(--tinta-3)]" />
          <span className="sr-only">Nome da diocese</span>
          <input value={nomeBusca} onChange={(e) => setNomeBusca(e.target.value)} placeholder="Nome da diocese ou da cidade-sede" autoComplete="off" />
        </label>
        <button type="submit" className="dio-btn">
          Buscar
        </button>
      </form>
      {achadas && (
        <>
          <p className="dio-resultado">
            <strong>{achadas.length}</strong> {achadas.length === 1 ? "resultado" : "resultados"} para “{nomeBusca}”
          </p>
          <Lista dioceses={achadas} vazio="Nenhuma diocese com esse nome. Tente a cidade-sede ou outra grafia." />
        </>
      )}

      <div className="dio-cabeca mt-8">
        <p className="dio-resultado !mt-0">
          {total > 0 && (
            <>
              <strong>{total.toLocaleString("pt-BR")}</strong> dioceses e arquidioceses em <strong>{paises.length}</strong> países
            </>
          )}
        </p>
        <label className="dio-campo dio-campo-curto">
          <span className="sr-only">Filtrar países</span>
          <input value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Filtrar países" autoComplete="off" />
        </label>
      </div>
      <ul className="dio-paises">
        {visiveis.map((p) => (
          <li key={p.iso}>
            <button type="button" onClick={() => abrir(p)} aria-pressed={iso === p.iso}>
              <span>{p.nome}</span>
              <small>{p.total}</small>
            </button>
          </li>
        ))}
      </ul>
      {pais && (
        <div className="mt-6">
          <p className="dio-resultado">
            <strong>{dioceses.length}</strong> dioceses e arquidioceses em {pais.nome}
          </p>
          <Lista dioceses={dioceses} />
        </div>
      )}
    </div>
  );
}

function Destaques({ itens }: { itens: Destaque[] }) {
  return (
    <section id="destaques" className="dio-secao" aria-labelledby="destaques-t">
      <h2 id="destaques-t" className="dio-titulo">
        Dioceses em destaque
      </h2>
      <ul className="dio-destaques">
        {itens.map((d) => (
          <li key={d.id} className="dio-destaque" style={{ "--dio": d.cor } as React.CSSProperties}>
            <span className="dio-tipo dio-tipo-claro">{d.tipo}</span>
            <h3>{d.nome}</h3>
            <p className="dio-destaque-onde">{onde(d)}</p>
            <p className="dio-destaque-texto">{d.texto}</p>
            <p className="dio-links dio-links-claro">
              {d.site && (
                <a href={d.site} target="_blank" rel="noopener">
                  <Icone d={I.site} className="size-3.5" /> Site oficial
                </a>
              )}
              <a href={mapa(d)} target="_blank" rel="noopener">
                <Icone d={I.pin} className="size-3.5" /> Mapa
              </a>
              {d.noticias && (
                <a href={d.noticias}>
                  <Icone d={I.cruz} className="size-3.5" /> Notícias
                </a>
              )}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DiocesesMundo({
  destaques,
  banner,
  totalDioceses,
  totalPaises,
  children,
}: {
  destaques: Destaque[];
  banner?: React.ReactNode;
  totalDioceses: number;
  totalPaises: number;
  children?: React.ReactNode;
}) {
  const [aba, setAba] = useState<Aba>("cidade");
  const [atual, setAtual] = useState("sua-diocese");

  const irPara = useCallback((alvo: string) => {
    const ehAba = ABAS.some((a) => a.id === alvo);
    if (ehAba) setAba(alvo as Aba);
    history.replaceState(null, "", `#${alvo}`);
    const el = document.getElementById(ehAba ? "buscar" : alvo);
    const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
  }, []);

  // Links internos (#cidade, #estado…) e o endereço com # abrem a aba certa.
  useEffect(() => {
    const ler = () => {
      const h = location.hash.slice(1);
      if (ABAS.some((a) => a.id === h)) irPara(h);
    };
    ler();
    const aoClicar = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      const h = a?.getAttribute("href")?.slice(1);
      if (h && ABAS.some((x) => x.id === h)) {
        e.preventDefault();
        irPara(h);
      }
    };
    document.addEventListener("click", aoClicar);
    window.addEventListener("hashchange", ler);
    return () => {
      document.removeEventListener("click", aoClicar);
      window.removeEventListener("hashchange", ler);
    };
  }, [irPara]);

  useEffect(() => {
    const ids = ["sua-diocese", "destaques", "buscar", "noticias"];
    const obs = new IntersectionObserver(
      (entradas) => {
        const v = entradas.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (v) setAtual(v.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  return (
    <>
      <SubMenu atual={atual} aba={aba} irPara={irPara} />
      {banner}
      <div className="max-w-site">
        <SuaDiocese totalDioceses={totalDioceses} totalPaises={totalPaises} />
        <Destaques itens={destaques} />

        <section id="buscar" className="dio-secao" aria-labelledby="buscar-t">
          <h2 id="buscar-t" className="dio-titulo">
            Encontre qualquer diocese do mundo
          </h2>
          <div className="dio-abas" role="tablist" aria-label="Tipo de busca">
            {ABAS.map((a) => (
              <button key={a.id} type="button" role="tab" id={`aba-${a.id}`} aria-selected={aba === a.id} aria-controls="dio-painel" onClick={() => irPara(a.id)} className="dio-aba">
                Por {a.label.toLowerCase()}
              </button>
            ))}
          </div>
          <div id="dio-painel" role="tabpanel" aria-labelledby={`aba-${aba}`} className="dio-painel">
            {aba === "cidade" && <BuscaCidade />}
            {aba === "municipio" && <BuscaMunicipio />}
            {aba === "estado" && <BuscaEstado />}
            {aba === "pais" && <BuscaPais />}
          </div>
        </section>

        {children}
      </div>
    </>
  );
}
