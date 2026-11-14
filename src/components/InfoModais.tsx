"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * Janelas (modais) da barra de informações: abrem sobre a página, sem levar a outro site.
 * Tempo (previsão da semana), Liturgia do dia e Câmbio.
 */

/** Janela genérica: centralizada no computador, sobe de baixo no celular. Fecha no X, no Esc ou tocando fora. */
export function Janela({
  aberta,
  onFechar,
  titulo,
  subtitulo,
  className = "",
  semCabecalho = false,
  children,
}: {
  semCabecalho?: boolean;
  aberta: boolean;
  onFechar: () => void;
  titulo: string;
  subtitulo?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberta && !d.open) d.showModal();
    if (!aberta && d.open) d.close();
  }, [aberta]);

  return (
    <dialog
      ref={ref}
      className={`cc-janela ${className}`}
      aria-label={titulo}
      onClose={onFechar}
      onClick={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
    >
      <div className="cc-janela-inner">
        {!semCabecalho && (
        <div className="cc-janela-cab">
          <div className="min-w-0">
            <h2 className="headline text-[1.55rem] font-extrabold leading-tight">{titulo}</h2>
            {subtitulo && <div className="mt-1 text-[0.92rem] text-[var(--tinta-2)]">{subtitulo}</div>}
          </div>
          <button type="button" onClick={onFechar} className="a11y-close" aria-label={`Fechar: ${titulo}`}>
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        )}
        {aberta && children}
      </div>
    </dialog>
  );
}

/* ------------------------------ Tempo ------------------------------ */

function descreve(code: number) {
  if (code === 0) return "Céu limpo";
  if (code <= 2) return "Parcialmente nublado";
  if (code === 3) return "Nublado";
  if (code <= 48) return "Neblina";
  if (code <= 57) return "Garoa";
  if (code <= 67) return "Chuva";
  if (code <= 77) return "Frio intenso";
  if (code <= 82) return "Pancadas de chuva";
  return "Tempestade";
}

type Previsao = {
  agora: { temp: number; sensacao: number; umidade: number; vento: number; code: number };
  dias: { dia: string; max: number; min: number; chuva: number; code: number }[];
};

export function ConteudoTempo({ lat, lon, exato, buscando, onGps }: { lat: number; lon: number; exato: boolean; buscando: boolean; onGps: () => void }) {
  const [p, setP] = useState<Previsao | null>(null);
  const [erro, setErro] = useState(false);
  useEffect(() => {
    let vivo = true;
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=America%2FSao_Paulo&forecast_days=7`,
    )
      .then((r) => r.json())
      .then((d) => {
        if (!vivo || !d?.current) return;
        setP({
          agora: {
            temp: Math.round(d.current.temperature_2m),
            sensacao: Math.round(d.current.apparent_temperature),
            umidade: Math.round(d.current.relative_humidity_2m),
            vento: Math.round(d.current.wind_speed_10m),
            code: d.current.weather_code,
          },
          dias: (d.daily.time as string[]).map((t, i) => ({
            dia: i === 0 ? "Hoje" : new Date(`${t}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "long" }),
            max: Math.round(d.daily.temperature_2m_max[i]),
            min: Math.round(d.daily.temperature_2m_min[i]),
            chuva: Math.round(d.daily.precipitation_probability_max?.[i] ?? 0),
            code: d.daily.weather_code[i],
          })),
        });
      })
      .catch(() => vivo && setErro(true));
    return () => {
      vivo = false;
    };
  }, [lat, lon]);

  if (erro) return <p className="mt-4 text-[var(--tinta-2)]">Não foi possível carregar a previsão agora. Tente de novo em alguns minutos.</p>;
  if (!p) return <p className="mt-4 text-[var(--tinta-2)]">Carregando a previsão…</p>;
  return (
    <>
      <div className="jn-destaque">
        <p className="jn-numero">{p.agora.temp}°</p>
        <div>
          <p className="text-lg font-bold">{descreve(p.agora.code)}</p>
          <p className="text-[var(--tinta-2)]">Sensação de {p.agora.sensacao}°</p>
        </div>
      </div>
      <dl className="jn-dados">
        <div>
          <dt>Umidade</dt>
          <dd>{p.agora.umidade}%</dd>
        </div>
        <div>
          <dt>Vento</dt>
          <dd>{p.agora.vento} km/h</dd>
        </div>
        <div>
          <dt>Chuva hoje</dt>
          <dd>{p.dias[0]?.chuva ?? 0}%</dd>
        </div>
      </dl>
      <h3 className="jn-subtitulo">Próximos dias</h3>
      <ul className="jn-lista">
        {p.dias.map((d) => (
          <li key={d.dia}>
            <span className="flex-1 font-semibold first-letter:uppercase">{d.dia}</span>
            <span className="text-[var(--tinta-2)]">{descreve(d.code)}</span>
            <span className="jn-chuva" title="Chance de chuva">
              {d.chuva}%
            </span>
            <span className="w-20 text-right font-bold tabular-nums">
              {d.max}° <span className="font-normal text-[var(--tinta-2)]">/ {d.min}°</span>
            </span>
          </li>
        ))}
      </ul>
      {!exato && (
        <button type="button" onClick={onGps} className="pill-btn mt-5 w-full justify-center" disabled={buscando}>
          {buscando ? "Buscando a sua localização…" : "Usar a localização exata do meu aparelho"}
        </button>
      )}
      <p className="jn-fonte">Fonte: Open-Meteo, com dados de serviços meteorológicos oficiais.</p>
    </>
  );
}

/* ----------------------------- Liturgia ---------------------------- */

type Leitura = { referencia: string; titulo?: string; texto: string; refrao?: string } | null;
type LiturgiaDia = {
  ok: boolean;
  data?: string;
  celebracao?: string;
  cor?: { nome: string; hex: string };
  primeira?: Leitura;
  salmo?: Leitura;
  segunda?: Leitura;
  evangelho?: Leitura;
};

/** Números de versículo vêm grudados no texto ("4Muito me alegrei"): viram numerozinhos sobrescritos. */
function comVersiculos(texto: string): React.ReactNode[] {
  // Sem "lookbehind" (iOS antigo não entende): marca cada número e divide; fica [texto, número, texto, …]
  const partes = texto.replace(/(^|[\s.;:!?”"])(\d{1,3})(?=[A-ZÀ-Ú“"«(—–-])/gu, "$1\u0000$2\u0000").split("\u0000");
  return partes.map((p, i) => (i % 2 === 1 ? <sup key={i} className="jn-vers">{p}</sup> : p));
}

function Bloco({ nome, l, inteiro = false }: { nome: string; l: Leitura; inteiro?: boolean }) {
  if (!l) return null;
  return (
    <section className="jn-leitura">
      <h3 className="jn-subtitulo">
        {nome} <span className="font-semibold text-[var(--acento)]">{l.referencia}</span>
      </h3>
      {l.titulo && <p className="font-semibold">{l.titulo}</p>}
      {l.refrao && <p className="mt-1 font-semibold italic">{l.refrao}</p>}
      <p className={`reading mt-2 whitespace-pre-line ${inteiro ? "" : "line-clamp-4"}`}>{comVersiculos(l.texto)}</p>
    </section>
  );
}

export function ConteudoLiturgia() {
  const [d, setD] = useState<LiturgiaDia | null>(null);
  useEffect(() => {
    let vivo = true;
    fetch("/api/liturgia")
      .then((r) => r.json())
      .then((x: LiturgiaDia) => vivo && setD(x))
      .catch(() => vivo && setD({ ok: false }));
    return () => {
      vivo = false;
    };
  }, []);
  if (!d) return <p className="mt-4 text-[var(--tinta-2)]">Carregando a liturgia de hoje…</p>;
  if (!d.ok) return <p className="mt-4 text-[var(--tinta-2)]">A liturgia de hoje não carregou agora. Tente de novo em alguns minutos.</p>;
  return (
    <>
      <div className="jn-destaque">
        <span className="jn-cor" style={{ background: d.cor?.hex }} aria-hidden="true" />
        <div>
          <p className="text-lg font-bold">{d.celebracao}</p>
          <p className="text-[var(--tinta-2)]">
            {d.data}, cor litúrgica {d.cor?.nome}
          </p>
        </div>
      </div>
      <Bloco nome="Primeira leitura" l={d.primeira ?? null} />
      <Bloco nome="Salmo" l={d.salmo ?? null} />
      <Bloco nome="Segunda leitura" l={d.segunda ?? null} />
      <Bloco nome="Evangelho" l={d.evangelho ?? null} inteiro />
      <Link href="/liturgia" className="pill-btn mt-5 w-full justify-center">
        Ler a liturgia completa
      </Link>
    </>
  );
}

/* ------------------------------ Câmbio ----------------------------- */

type Cotacao = { nome: string; compra: number; venda: number; alta: number; baixa: number; variacao: number; hora: string };
const MOEDAS: [string, string][] = [
  ["USDBRL", "Dólar americano"],
  ["EURBRL", "Euro"],
  ["GBPBRL", "Libra esterlina"],
  ["ARSBRL", "Peso argentino"],
];
const real = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2, maximumFractionDigits: v < 1 ? 4 : 2 });

export function ConteudoCambio() {
  const [c, setC] = useState<Cotacao[] | null>(null);
  useEffect(() => {
    let vivo = true;
    fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL,GBP-BRL,ARS-BRL")
      .then((r) => r.json())
      .then((d) => {
        if (!vivo) return;
        setC(
          MOEDAS.filter(([k]) => d?.[k]).map(([k, nome]) => ({
            nome,
            compra: Number(d[k].bid),
            venda: Number(d[k].ask),
            alta: Number(d[k].high),
            baixa: Number(d[k].low),
            variacao: Number(d[k].pctChange),
            hora: String(d[k].create_date ?? "").slice(11, 16),
          })),
        );
      })
      .catch(() => vivo && setC([]));
    return () => {
      vivo = false;
    };
  }, []);
  if (!c) return <p className="mt-4 text-[var(--tinta-2)]">Carregando as cotações…</p>;
  if (!c.length) return <p className="mt-4 text-[var(--tinta-2)]">As cotações não carregaram agora. Tente de novo em alguns minutos.</p>;
  return (
    <>
      <ul className="jn-moedas">
        {c.map((m) => (
          <li key={m.nome}>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-bold">{m.nome}</h3>
              <span className={m.variacao >= 0 ? "cc-sobe" : "cc-desce"}>
                <span aria-hidden="true">{m.variacao >= 0 ? "▲" : "▼"}</span>
                <span className="sr-only">{m.variacao >= 0 ? "alta de" : "queda de"}</span> {m.variacao.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%
              </span>
            </div>
            <p className="jn-numero-m">{real(m.compra)}</p>
            <p className="text-sm text-[var(--tinta-2)]">
              Venda {real(m.venda)} · Máxima do dia {real(m.alta)} · Mínima {real(m.baixa)}
            </p>
          </li>
        ))}
      </ul>
      <p className="jn-fonte">Cotação comercial, atualizada a cada 5 minutos{c[0]?.hora ? ` (última às ${c[0].hora})` : ""}. Fonte: AwesomeAPI.</p>
    </>
  );
}
