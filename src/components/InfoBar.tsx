"use client";

import { useEffect, useState } from "react";
import type { SituacaoMetro } from "@/lib/transporte";
import type { TransitoCet } from "@/lib/transito";
import { TransitoPainel } from "./Transito";
import { ConteudoCambio, ConteudoLiturgia, ConteudoTempo, Janela } from "./InfoModais";
import { ConteudoAeroportos, ConteudoRodoviarias, resumoAeroporto, useAeroportoProximo } from "./Viagens";

/**
 * Barra de serviços abaixo do menu, conforme o local do aparelho:
 * previsão do tempo | dólar e euro | trânsito ao vivo | transporte público.
 *
 * Local: primeiro o aproximado pela rede (sem pedir nada); com o botão de localização,
 * o GPS do aparelho (o navegador pede permissão) e o nome da cidade vem do OpenStreetMap.
 */
type Local = { cidade: string; uf?: string; bairro?: string; lat: number; lon: number; origem: "gps" | "rede" | "padrao" };
const PADRAO: Local = { cidade: "São Paulo", uf: "SP", lat: -23.55, lon: -46.63, origem: "padrao" };
const CHAVE = "cc-local";

type Tempo = { max: number; min: number; code: number };
type Moeda = { valor: number; variacao: number };

type TipoTempo = "sol" | "nuvem" | "chuva" | "tempestade";
function clima(code: number): { tipo: TipoTempo; texto: string } {
  if (code === 0) return { tipo: "sol", texto: "céu limpo" };
  if (code <= 2) return { tipo: "nuvem", texto: "parcialmente nublado" };
  if (code === 3) return { tipo: "nuvem", texto: "nublado" };
  if (code <= 48) return { tipo: "nuvem", texto: "neblina" };
  if (code <= 67) return { tipo: "chuva", texto: "chuva" };
  if (code <= 82) return { tipo: "chuva", texto: "pancadas de chuva" };
  return { tipo: "tempestade", texto: "tempestade" };
}

/** Ícones simples, de traço, na cor do portal (mais leves que emojis coloridos). */
const TRACOS: Record<TipoTempo | "carro" | "trem" | "aviao" | "onibus", string> = {
  sol: "M12 4V2M12 22v-2M4.9 4.9 6.3 6.3M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  nuvem: "M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6.2 11 3.5 3.5 0 0 0 7 18Z",
  chuva: "M7 15h10a4 4 0 0 0 .6-8A6 6 0 0 0 6.2 8 3.5 3.5 0 0 0 7 15ZM9 18l-1 3M13 18l-1 3M17 18l-1 3",
  tempestade: "M7 14h10a4 4 0 0 0 .6-8A6 6 0 0 0 6.2 7 3.5 3.5 0 0 0 7 14ZM13 15l-2.5 4h3L11 23",
  carro: "M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2.5M19 16v2.5M3.5 11h17M8 13.5h.01M16 13.5h.01",
  aviao: "M10.5 21v-2l2-1.5V13l-8 2.5V13l8-5V4.5a1.5 1.5 0 0 1 3 0V8l8 5v2.5l-8-2.5v4.5l2 1.5v2l-3.5-1z",
  onibus: "M6 3h12a2 2 0 0 1 2 2v12H4V5a2 2 0 0 1 2-2ZM4 11h16M4 7h16M7 17v3M17 17v3M7.5 14h.01M16.5 14h.01",
  trem: "M7 3h10a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2ZM5 10h14M9 14h.01M15 14h.01M8 21l2-4M16 21l-2-4",
};
function Traco({ nome }: { nome: keyof typeof TRACOS }) {
  return (
    <svg viewBox="0 0 24 24" className="ib-icone" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={TRACOS[nome]} />
    </svg>
  );
}

/** Distância aproximada em km entre dois pontos. */
function km(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const r = Math.PI / 180;
  const x = (b.lon - a.lon) * r * Math.cos(((a.lat + b.lat) / 2) * r);
  const y = (b.lat - a.lat) * r;
  return Math.sqrt(x * x + y * y) * 6371;
}
const SAO_PAULO = { lat: -23.55, lon: -46.63 };
const SANTOS = { lat: -23.96, lon: -46.33 };
function regiao(l: Local): "sp" | "baixada" | "outra" {
  const dSp = km(l, SAO_PAULO);
  const dSantos = km(l, SANTOS);
  if (dSantos < 45 && dSantos < dSp) return "baixada";
  if (dSp < 60) return "sp";
  return "outra";
}

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct = (v: number) => `${v > 0 ? "+" : ""}${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
const mapa = (q: string, l: Local, zoom = 14) => `https://www.google.com/maps/search/${encodeURIComponent(q)}/@${l.lat},${l.lon},${zoom}z`;

function lerSalvo(): Local | null {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE) || "null");
    if (s && typeof s.lat === "number" && Date.now() - (s.em ?? 0) < 1000 * 60 * 60 * 24 * 7) return { ...s, origem: "gps" };
  } catch {
    /* sem armazenamento */
  }
  return null;
}

function obterLocalGps(): Promise<Local> {
  return new Promise((ok, falha) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        const salvo = lerSalvo();
        let cidade = "sua região";
        let uf: string | undefined;
        let bairro: string | undefined;
        if (salvo && km(salvo, { lat, lon }) < 0.3) {
          cidade = salvo.cidade;
          uf = salvo.uf;
          bairro = salvo.bairro;
        } else {
          try {
            // Nome da cidade pelo servidor do portal (OpenStreetMap, com cache por região).
            const r = await fetch(`/api/cidade?lat=${lat}&lon=${lon}`);
            const d = (await r.json()) as { cidade: string | null; uf: string | null; bairro: string | null };
            if (d.cidade) cidade = d.cidade;
            uf = d.uf ?? undefined;
            bairro = d.bairro ?? undefined;
          } catch {
            /* fica "sua região" */
          }
        }
        const novo: Local = { cidade, uf, bairro, lat, lon, origem: "gps" };
        try {
          localStorage.setItem(CHAVE, JSON.stringify({ ...novo, em: Date.now() }));
        } catch {
          /* navegação privada */
        }
        ok(novo);
      },
      () => falha(new Error("sem permissão")),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 2 * 60 * 1000 },
    );
  });
}

function Seta() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/**
 * Barra de informações em tempo real. Com `pedirLocalizacao` (página inicial), pede a localização do aparelho
 * ao abrir, para o tempo, o trânsito, o transporte e as rodoviárias serem os do lugar onde a pessoa está.
 */
export function InfoBar({ liturgyLabel, pedirLocalizacao = false }: { liturgyLabel: string; pedirLocalizacao?: boolean }) {
  // "5ª feira da 31ª Semana do Tempo Comum, cor litúrgica verde" -> celebração e cor
  const [liturgiaNome, liturgiaCor] = liturgyLabel.split(", cor litúrgica ");
  const [local, setLocal] = useState<Local | null>(null);
  // A data é lida no aparelho (o topo da página fica em cache e não pode trazer a data fixa).
  const [hoje, setHoje] = useState("");
  useEffect(() => setHoje(new Date().toLocaleDateString("pt-BR", { day: "numeric", month: "long", timeZone: "America/Sao_Paulo" })), []);
  const [tempo, setTempo] = useState<Tempo | null>(null);
  const [moedas, setMoedas] = useState<{ usd: Moeda; eur: Moeda } | null>(null);
  const [metro, setMetro] = useState<SituacaoMetro | null>(null);
  const [cet, setCet] = useState<TransitoCet | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [erroGps, setErroGps] = useState<string | null>(null);
  // As velocidades do trânsito só são buscadas quando a janela de trânsito é aberta pela primeira vez.
  const [transitoAberto, setTransitoAberto] = useState(false);
  // No celular, só tempo e liturgia ficam à vista; o resto abre para baixo em "Mais informações".
  const [mais, setMais] = useState(false);
  const [janela, setJanela] = useState<null | "tempo" | "liturgia" | "cambio" | "transito" | "transporte" | "aeroportos" | "rodoviarias">(null);

  // Local: o salvo pelo GPS ou o aproximado pela rede.
  useEffect(() => {
    let vivo = true;
    const salvo = lerSalvo();
    if (salvo) {
      Promise.resolve().then(() => vivo && setLocal(salvo));
    } else {
      fetch("/api/local")
        .then((r) => r.json())
        .then((d: Local) => vivo && setLocal(d?.lat ? d : PADRAO))
        .catch(() => vivo && setLocal(PADRAO));
    }
    return () => {
      vivo = false;
    };
  }, []);

  // Tempo de hoje no local.
  useEffect(() => {
    if (!local) return;
    let vivo = true;
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${local.lat}&longitude=${local.lon}&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=America%2FSao_Paulo&forecast_days=1`,
    )
      .then((r) => r.json())
      .then((d) => vivo && d?.daily && setTempo({ max: d.daily.temperature_2m_max[0], min: d.daily.temperature_2m_min[0], code: d.daily.weather_code[0] }))
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [local]);

  // Dólar e euro (comercial), atualizados a cada 5 minutos.
  useEffect(() => {
    let vivo = true;
    const carregar = () =>
      fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL")
        .then((r) => r.json())
        .then((d) => {
          if (!vivo || !d?.USDBRL) return;
          setMoedas({
            usd: { valor: Number(d.USDBRL.bid), variacao: Number(d.USDBRL.pctChange) },
            eur: { valor: Number(d.EURBRL.bid), variacao: Number(d.EURBRL.pctChange) },
          });
        })
        .catch(() => {});
    carregar();
    const t = setInterval(carregar, 5 * 60 * 1000);
    return () => {
      vivo = false;
      clearInterval(t);
    };
  }, []);

  // Metrô: só na Grande São Paulo, atualizado a cada 2 minutos.
  const reg = local ? regiao(local) : null;
  useEffect(() => {
    if (reg !== "sp") return;
    let vivo = true;
    const carregar = () =>
      fetch("/api/transporte")
        .then((r) => r.json())
        .then((d: SituacaoMetro) => vivo && setMetro(d))
        .catch(() => {});
    carregar();
    const t = setInterval(carregar, 2 * 60 * 1000);
    return () => {
      vivo = false;
      clearInterval(t);
    };
  }, [reg]);

  /** Pede a posição ao GPS do aparelho. Em modo silencioso (permissão já dada), não mostra erro. */
  // CET: lentidão oficial na capital, atualizada a cada 3 minutos.
  useEffect(() => {
    if (reg !== "sp") return;
    let vivo = true;
    const carregar = () =>
      fetch("/api/transito")
        .then((r) => r.json())
        .then((d: TransitoCet) => vivo && setCet(d))
        .catch(() => vivo && setCet({ regioes: [], totalKm: 0, lidoEm: null }));
    carregar();
    const t = setInterval(carregar, 3 * 60 * 1000);
    return () => {
      vivo = false;
      clearInterval(t);
    };
  }, [reg]);

  const usarGps = (silencioso = false) => {
    if (!("geolocation" in navigator)) {
      if (!silencioso) setErroGps("Este aparelho não informa a localização.");
      return;
    }
    setBuscando(true);
    setErroGps(null);
    obterLocalGps()
      .then((novo) => setLocal(novo))
      .catch(() => {
        if (!silencioso) setErroGps("Não foi possível usar a localização. Verifique a permissão do navegador para este site.");
      })
      .finally(() => setBuscando(false));
  };

  // Se o aparelho já autorizou a localização, usa o GPS sozinho a cada visita (sem perguntar de novo).
  // Na página inicial (pedirLocalizacao), pede a permissão na primeira visita; se a pessoa negar, fica a aproximada.
  useEffect(() => {
    let vivo = true;
    const usar = () =>
      obterLocalGps()
        .then((novo) => vivo && setLocal(novo))
        .catch(() => {});
    if (!navigator.permissions) {
      if (pedirLocalizacao && "geolocation" in navigator) usar();
    } else {
      navigator.permissions
        .query({ name: "geolocation" as PermissionName })
        .then((st) => {
          if (!vivo) return;
          if (st.state === "granted" || (st.state === "prompt" && pedirLocalizacao)) usar();
        })
        .catch(() => {});
    }
    return () => {
      vivo = false;
    };
  }, [pedirLocalizacao]);

  const l = local ?? PADRAO;
  // Rodoviária mais próxima do lugar onde a pessoa está (mostrada no próprio cartão)
  const [rodo, setRodo] = useState<{ nome: string; km: number } | null>(null);
  useEffect(() => {
    if (!local) return;
    let vivo = true;
    fetch(`/api/rodoviarias?lat=${local.lat}&lon=${local.lon}`)
      .then((r) => r.json())
      .then((d: { rodoviarias?: { nome: string; km: number }[] }) => vivo && setRodo(d.rodoviarias?.[0] ?? null))
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [local]);
  const aeroportos = useAeroportoProximo(l.lat, l.lon, Boolean(local));
  const aero = resumoAeroporto(aeroportos);
  const c = tempo ? clima(tempo.code) : null;
  const comAlteracao = metro?.linhas.filter((x) => x.alerta) ?? [];
  const resumoTransporte =
    reg === "sp" && metro?.linhas.length
      ? comAlteracao.length
        ? `${comAlteracao.length} ${comAlteracao.length === 1 ? "linha alterada" : "linhas alteradas"}`
        : "Normal"
      : `Em ${l.cidade}`;
  const rotuloTransporte = reg === "sp" && metro?.linhas.length ? "Metrô" : "Transporte público";

  const abrir = (j: NonNullable<typeof janela>) => {
    setJanela(j);
    if (j === "transito") {
      setTransitoAberto(true);
      // Trânsito é sobre onde a pessoa está: pede o GPS ao abrir, se ainda não tiver.
      if (l.origem !== "gps" && !buscando) usarGps();
    }
  };
  const fechar = () => setJanela(null);
  const localTexto = `${l.bairro ? `${l.bairro}, ` : ""}${l.cidade}${l.origem === "gps" ? "" : " (localização aproximada)"}`;

  return (
    <div className="cc-info" role="region" aria-label="Tempo, liturgia, câmbio, trânsito, transporte, aeroportos e rodoviárias">
      <ul id="cc-info-lista" className="cc-info-lista scroll-x max-w-site" data-mais={mais || undefined}>
        {/* Tempo */}
        <li>
          <button
            type="button"
            onClick={() => usarGps()}
            className="cc-info-btn"
            aria-label={l.origem === "gps" ? "Atualizar com a minha localização" : "Usar a localização do meu aparelho"}
            title={l.origem === "gps" ? "Atualizar com a minha localização" : "Usar a localização do meu aparelho"}
            disabled={buscando}
          >
            <svg viewBox="0 0 24 24" className={`size-4 ${buscando ? "animate-pulse" : ""}`} aria-hidden="true" fill={l.origem === "gps" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round">
              <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
              <circle cx="12" cy="9.5" r="2.3" fill={l.origem === "gps" ? "var(--papel)" : "none"} />
            </svg>
          </button>
          <button type="button" onClick={() => abrir("tempo")} className="cc-info-plain cc-info-drop" aria-haspopup="dialog">
            {c && tempo ? (
              <>
                <Traco nome={c.tipo} />
                <span className="ib-texto">
                  <span className="ib-rotulo">{l.cidade}</span>
                  <span className="ib-valor">
                    {Math.round(tempo.max)}° <span className="ib-sec">/ {Math.round(tempo.min)}°</span>
                  </span>
                  <span className="sr-only">: {c.texto}, máxima de {Math.round(tempo.max)} e mínima de {Math.round(tempo.min)} graus hoje. Ver a previsão</span>
                </span>
              </>
            ) : (
              <span className="ib-texto">
                <span className="ib-rotulo">Tempo</span>
                <span className="ib-valor">{local ? l.cidade : "Carregando…"}</span>
              </span>
            )}
            <Seta />
          </button>
          {erroGps && (
            <span className="sr-only" role="status">
              {erroGps}
            </span>
          )}
        </li>

        {/* Liturgia diária */}
        <li>
          <button type="button" onClick={() => abrir("liturgia")} className="cc-info-plain cc-info-drop" title={liturgyLabel} aria-haspopup="dialog">
            <span className="ib-lit" aria-hidden="true" />
            <span className="ib-texto min-w-0">
              <span className="ib-rotulo">Liturgia</span>
              <span className="ib-valor">{hoje || "Hoje"}</span>
              <span className="sr-only">: {liturgiaNome}{liturgiaCor ? `, cor litúrgica ${liturgiaCor}` : ""}</span>
            </span>
            <Seta />
          </button>
        </li>

        {/* Dólar e euro em blocos separados, só no celular */}
        {(
          [
            ["Dólar", moedas?.usd],
            ["Euro", moedas?.eur],
          ] as const
        ).map(([nome, m]) => (
          <li key={nome} className="ib-moeda-cel">
            <button type="button" onClick={() => abrir("cambio")} className="cc-info-plain cc-info-drop" aria-haspopup="dialog">
              <span className="ib-texto">
                <span className="ib-rotulo">{nome}</span>
                <span className="ib-valor">
                  {m ? (
                    <>
                      {brl(m.valor)}{" "}
                      <span className={m.variacao >= 0 ? "cc-sobe" : "cc-desce"}>
                        <span aria-hidden="true">{m.variacao >= 0 ? "▲" : "▼"}</span>
                        <span className="sr-only">{m.variacao >= 0 ? "alta de" : "queda de"}</span> {pct(m.variacao)}
                      </span>
                    </>
                  ) : (
                    "Carregando…"
                  )}
                </span>
              </span>
            </button>
          </li>
        ))}

        {/* Câmbio */}
        <li className="ib-cambio">
          <button type="button" onClick={() => abrir("cambio")} className="cc-info-plain cc-info-drop" aria-haspopup="dialog" title="Cotação comercial, atualizada a cada 5 minutos">
            {moedas ? (
              (
                [
                  ["Dólar", moedas.usd],
                  ["Euro", moedas.eur],
                ] as const
              ).map(([nome, m]) => (
                <span key={nome} className="cc-moeda ib-texto">
                  <span className="ib-rotulo">{nome}</span>
                  <span className="ib-valor">
                    {brl(m.valor)}{" "}
                    <span className={m.variacao >= 0 ? "cc-sobe" : "cc-desce"}>
                      <span aria-hidden="true">{m.variacao >= 0 ? "▲" : "▼"}</span>
                      <span className="sr-only">{m.variacao >= 0 ? "alta de" : "queda de"}</span> {pct(m.variacao)}
                    </span>
                  </span>
                </span>
              ))
            ) : (
              <span className="ib-texto">
                <span className="ib-rotulo">Câmbio</span>
                <span className="ib-valor">Dólar e euro</span>
              </span>
            )}
            <Seta />
          </button>
        </li>

        {/* Trânsito */}
        <li>
          <button type="button" onClick={() => abrir("transito")} className="cc-info-plain cc-info-drop" aria-haspopup="dialog">
            <Traco nome="carro" />
            <span className="ib-texto">
              <span className="ib-rotulo">Trânsito</span>
              <span className="ib-valor">{reg === "sp" && cet?.totalKm ? `${cet.totalKm.toLocaleString("pt-BR")} km lentos` : `Em ${l.cidade}`}</span>
            </span>
            <Seta />
          </button>
        </li>

        {/* Transporte público */}
        <li>
          <button type="button" onClick={() => abrir("transporte")} className="cc-info-plain cc-info-drop" aria-haspopup="dialog">
            <Traco nome="trem" />
            <span className="ib-texto">
              <span className="ib-rotulo">{rotuloTransporte}</span>
              <span className="ib-valor">{resumoTransporte}</span>
            </span>
            {comAlteracao.length > 0 && <span className="cc-alerta" aria-hidden="true" />}
            <Seta />
          </button>
        </li>

        {/* Aeroportos */}
        <li className="ib-extra">
          <button type="button" onClick={() => abrir("aeroportos")} className="cc-info-plain cc-info-drop" aria-haspopup="dialog">
            <Traco nome="aviao" />
            <span className="ib-texto">
              <span className="ib-rotulo">{aero ? `Aeroporto ${aero.sigla}` : "Aeroportos"}</span>
              <span className="ib-valor">{aero ? aero.texto : "Voos e atrasos"}</span>
            </span>
            {aero?.alerta && <span className="cc-alerta" aria-hidden="true" />}
            <Seta />
          </button>
        </li>

        {/* Rodoviárias */}
        <li className="ib-extra ib-rodo">
          <button type="button" onClick={() => abrir("rodoviarias")} className="cc-info-plain cc-info-drop" aria-haspopup="dialog" title={rodo ? `Rodoviária: ${rodo.nome}` : undefined}>
            <Traco nome="onibus" />
            <span className="ib-texto">
              <span className="ib-rotulo">{rodo ? `Rodoviária a ${rodo.km.toLocaleString("pt-BR")} km` : "Rodoviárias"}</span>
              <span className="ib-valor">{rodo ? rodo.nome.replace(/^Terminal Rodovi[aá]rio\s+(d[eo]s?\s+)?/i, "").replace(/\s*\(.*\)\s*$/, "") : "Perto de você"}</span>
            </span>
            <Seta />
          </button>
        </li>
        <li className="ib-mais">
          <button type="button" className="ib-mais-btn" aria-expanded={mais} aria-controls="cc-info-lista" onClick={() => setMais((v) => !v)}>
            {mais ? "Menos informações" : "Aeroportos e rodoviárias"}
            <Seta />
          </button>
        </li>
      </ul>

      <Janela aberta={janela === "tempo"} onFechar={fechar} titulo="Previsão do tempo" subtitulo={localTexto}>
        <ConteudoTempo lat={l.lat} lon={l.lon} exato={l.origem === "gps"} buscando={buscando} onGps={() => usarGps()} />
      </Janela>

      <Janela aberta={janela === "liturgia"} onFechar={fechar} titulo="Liturgia de hoje">
        <ConteudoLiturgia />
      </Janela>

      <Janela aberta={janela === "cambio"} onFechar={fechar} titulo="Câmbio de hoje" subtitulo="Quanto vale cada moeda em reais">
        <ConteudoCambio />
      </Janela>

      <Janela aberta={janela === "transito"} onFechar={fechar} titulo="Trânsito na sua região" semCabecalho className="tr-painel">
        <TransitoPainel
          onFechar={fechar}
          cidade={l.cidade}
          lat={l.lat}
          lon={l.lon}
          regiao={reg}
          aberto={transitoAberto}
          bairro={l.bairro}
          exato={l.origem === "gps"}
          buscando={buscando}
          erro={erroGps}
          onGps={() => usarGps()}
          cet={cet}
          uf={l.uf}
        />
      </Janela>

      <Janela aberta={janela === "aeroportos"} onFechar={fechar} titulo="Aeroportos perto de você" subtitulo={`Situação agora, perto de ${localTexto}`}>
        <ConteudoAeroportos lista={aeroportos} exato={l.origem === "gps"} buscando={buscando} onGps={() => usarGps()} />
      </Janela>

      <Janela aberta={janela === "rodoviarias"} onFechar={fechar} titulo="Rodoviárias perto de você" subtitulo={`Perto de ${localTexto}`}>
        <ConteudoRodoviarias lat={l.lat} lon={l.lon} aberto={janela === "rodoviarias"} exato={l.origem === "gps"} buscando={buscando} onGps={() => usarGps()} />
      </Janela>

      <Janela aberta={janela === "transporte"} onFechar={fechar} titulo="Transporte público" subtitulo={`Perto de ${localTexto}`}>
        {reg === "sp" && (
          <>
            <p className="cc-tp-titulo">Metrô agora</p>
            {metro?.linhas.length ? (
              <ul className="cc-linhas">
                {metro.linhas.map((x) => (
                  <li key={x.numero}>
                    <span className="cc-linha-num" style={{ background: x.cor }}>
                      {x.numero}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="font-semibold">Linha {x.numero}, {x.nome}</span>
                      {!x.normal && x.detalhe && <span className="block text-xs text-[var(--tinta-2)]">{x.detalhe}</span>}
                    </span>
                    <span className={x.normal ? "cc-ok" : "cc-atencao"}>{x.situacao}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--tinta-2)]">Carregando a situação das linhas…</p>
            )}
            {metro?.atualizado && <p className="mt-1 text-xs text-[var(--tinta-2)]">Fonte: Direto do Metrô, atualizado em {metro.atualizado}.</p>}
            <p className="cc-tp-titulo">Trens</p>
            <ul className="cc-tp-links">
              <li>
                <a href="https://www.cptm.sp.gov.br/" target="_blank" rel="noopener">Situação das linhas da CPTM (7, 10, 11, 12 e 13)</a>
              </li>
              <li>
                <a href="https://trilhos.motiva.com.br/viamobilidade8e9/" target="_blank" rel="noopener">ViaMobilidade, linhas 8 e 9</a>
              </li>
            </ul>
            <p className="cc-tp-titulo">Ônibus e rodoviárias</p>
            <ul className="cc-tp-links">
              <li>
                <a href="https://olhovivo.sptrans.com.br/" target="_blank" rel="noopener">SPTrans Olho Vivo: ônibus em tempo real</a>
              </li>
              <li>
                <a href={mapa("Terminal Rodoviário Tietê", l, 12)} target="_blank" rel="noopener">Terminal Rodoviário Tietê</a>
              </li>
              <li>
                <a href={mapa("Terminal Rodoviário Barra Funda", l, 12)} target="_blank" rel="noopener">Terminal Rodoviário Barra Funda</a>
              </li>
              <li>
                <a href={mapa("Terminal Rodoviário Jabaquara", l, 12)} target="_blank" rel="noopener">Terminal Rodoviário Jabaquara</a>
              </li>
            </ul>
          </>
        )}

        {reg === "baixada" && (
          <>
            <p className="cc-tp-titulo">Baixada Santista</p>
            <ul className="cc-tp-links">
              <li>
                <a href="https://www.emtu.sp.gov.br/" target="_blank" rel="noopener">VLT e ônibus intermunicipais (EMTU)</a>
              </li>
              <li>
                <a href={mapa("Rodoviária de Santos", l, 13)} target="_blank" rel="noopener">Rodoviária de Santos</a>
              </li>
              <li>
                <a href={mapa("travessia de balsa", l, 12)} target="_blank" rel="noopener">Travessias de balsa</a>
              </li>
            </ul>
          </>
        )}

        <p className="cc-tp-titulo">{reg === "outra" ? "Perto de você" : "No mapa, perto de você"}</p>
        <ul className="cc-tp-links">
          <li>
            <a href={mapa("estação de metrô ou trem", l)} target="_blank" rel="noopener">Estações de metrô e trem</a>
          </li>
          <li>
            <a href={mapa("ponto de ônibus", l, 16)} target="_blank" rel="noopener">Pontos de ônibus</a>
          </li>
          <li>
            <a href={mapa("rodoviária", l, 11)} target="_blank" rel="noopener">Rodoviárias</a>
          </li>
          <li>
            <a href={`https://www.google.com/maps/dir/?api=1&travelmode=transit&origin=${l.lat},${l.lon}`} target="_blank" rel="noopener">
              Traçar rota de transporte público
            </a>
          </li>
        </ul>

        {l.origem !== "gps" && (
          <button type="button" onClick={() => usarGps()} className="pill-btn mt-4 w-full justify-center" disabled={buscando}>
            {buscando ? "Buscando a sua localização…" : "Usar a localização exata do meu aparelho"}
          </button>
        )}
        {erroGps && <p className="mt-2 text-sm text-[var(--vivo)]">{erroGps}</p>}
      </Janela>
    </div>
  );
}
