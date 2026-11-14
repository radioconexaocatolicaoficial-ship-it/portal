"use client";

import { useEffect, useState } from "react";
import type { Fluxo, TransitoCet } from "@/lib/transito";
import { useClock } from "@/lib/useClock";

/**
 * Painel "Trânsito na sua região": só informação, sem mapa.
 * - local exato do aparelho (bairro e cidade, pelo GPS);
 * - velocidade agora na rua do aparelho e nos principais corredores (TomTom, quando a chave estiver configurada);
 * - lentidão oficial da CET por região, na capital paulista;
 * - os órgãos de trânsito responsáveis pela região.
 */
type Ponto = { nome: string; lat: number; lon: number };

/** Corredores acompanhados. Só aparecem quando o dado do ponto é de uma via principal (rodovia ou avenida). */
const CORREDORES_SP: Ponto[] = [
  { nome: "Marginal Tietê", lat: -23.5165, lon: -46.625 },
  { nome: "Marginal Pinheiros", lat: -23.589, lon: -46.693 },
  { nome: "Av. 23 de Maio", lat: -23.572, lon: -46.645 },
  { nome: "Radial Leste", lat: -23.544, lon: -46.59 },
  { nome: "Av. Paulista", lat: -23.564, lon: -46.654 },
  { nome: "Rodovia Anchieta (saída de SP)", lat: -23.655, lon: -46.615 },
];
const CORREDORES_BAIXADA: Ponto[] = [
  { nome: "Via Anchieta, serra", lat: -23.88, lon: -46.43 },
  { nome: "Rodovia dos Imigrantes, serra", lat: -23.9, lon: -46.48 },
  { nome: "Orla de Santos", lat: -23.975, lon: -46.325 },
];

/** Órgãos oficiais de trânsito, conforme a região de quem acessa. */
type Orgao = { nome: string; papel: string; href: string };
function orgaosDe(regiao: "sp" | "baixada" | "outra" | null, cidade: string, uf?: string): Orgao[] {
  const prf: Orgao = { nome: "PRF", papel: "rodovias federais", href: "https://www.gov.br/prf/pt-br" };
  const artesp: Orgao = { nome: "ARTESP", papel: "rodovias estaduais de São Paulo", href: "https://www.artesp.sp.gov.br/" };
  const der: Orgao = { nome: "DER-SP", papel: "estradas estaduais de São Paulo", href: "https://www.der.sp.gov.br/" };
  if (regiao === "sp")
    return [{ nome: "CET São Paulo", papel: "trânsito da capital", href: "https://ssl.cetsp.com.br/transito-agora/transito-nas-principais-vias.aspx" }, artesp, der, prf];
  if (regiao === "baixada")
    return [
      { nome: "Ecovias", papel: "Anchieta e Imigrantes", href: "https://www.ecovias.com.br/" },
      { nome: "Prefeitura de Santos", papel: "trânsito e serviços da cidade", href: "https://www.santos.sp.gov.br/" },
      artesp,
      prf,
    ];
  const nome = cidade.toLowerCase();
  const locais: Orgao[] = [];
  if (nome.includes("rio de janeiro")) locais.push({ nome: "COR Rio", papel: "Centro de Operações do Rio", href: "https://cor.rio/" });
  if (nome.includes("belo horizonte")) locais.push({ nome: "BHTrans", papel: "trânsito de Belo Horizonte", href: "https://prefeitura.pbh.gov.br/bhtrans" });
  return [...locais, ...(uf === "SP" ? [artesp, der] : []), prf];
}

/** Região da cidade de São Paulo (como a CET divide), a partir da posição. */
function zonaSp(lat: number, lon: number): string | null {
  const dy = lat + 23.55;
  const dx = lon + 46.633;
  if (Math.hypot(dx, dy) > 0.28) return null; // fora da capital
  if (Math.abs(dx) < 0.035 && Math.abs(dy) < 0.03) return "Centro";
  return Math.abs(dy) > Math.abs(dx) ? (dy > 0 ? "Norte" : "Sul") : dx > 0 ? "Leste" : "Oeste";
}

const SITUACAO: Record<NonNullable<Fluxo["situacao"]>, string> = {
  livre: "Livre",
  moderado: "Moderado",
  lento: "Lento",
  parado: "Parado",
  interditado: "Interditado",
};

const lerFluxo = (p: { lat: number; lon: number }): Promise<Fluxo> =>
  fetch(`/api/fluxo?lat=${p.lat}&lon=${p.lon}`)
    .then((r) => r.json())
    .catch(() => ({ disponivel: false }));

export function TransitoPainel({
  onFechar,
  cidade,
  bairro,
  lat,
  lon,
  regiao,
  aberto,
  exato,
  buscando,
  erro,
  onGps,
  cet,
  uf,
}: {
  onFechar: () => void;
  cidade: string;
  bairro?: string;
  lat: number;
  lon: number;
  regiao: "sp" | "baixada" | "outra" | null;
  /** o painel já foi aberto (só então busca as velocidades) */
  aberto: boolean;
  /** true quando a posição veio do GPS do aparelho */
  exato: boolean;
  buscando: boolean;
  erro: string | null;
  onGps: () => void;
  cet: TransitoCet | null;
  uf?: string;
}) {
  const agora = useClock();
  const hora = agora?.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
  const [aqui, setAqui] = useState<Fluxo | null>(null);
  const [vias, setVias] = useState<{ nome: string; f: Fluxo }[]>([]);
  const corredores = regiao === "sp" ? CORREDORES_SP : regiao === "baixada" ? CORREDORES_BAIXADA : [];

  // Velocidade agora na rua do aparelho e nos corredores (a cada 5 minutos, enquanto a página estiver aberta).
  useEffect(() => {
    if (!aberto) return;
    let vivo = true;
    const carregar = () => {
      if (exato) lerFluxo({ lat, lon }).then((f) => vivo && setAqui(f));
      Promise.all(corredores.map((p) => lerFluxo(p).then((f) => ({ nome: p.nome, f })))).then((r) => vivo && setVias(r));
    };
    carregar();
    const t = setInterval(carregar, 5 * 60 * 1000);
    return () => {
      vivo = false;
      clearInterval(t);
    };
    // corredores depende só da região
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto, exato, lat, lon, regiao]);

  const viasComDado = vias.filter((v) => v.f.disponivel && (v.f.classe === undefined || v.f.classe <= 2));
  const local = bairro ? `${bairro}, ${cidade}` : cidade;

  return (
    <>
      <div className="tr-cab">
        <div className="min-w-0">
          <h2 className="headline tr-titulo">Trânsito na sua região</h2>
          <p className="tr-local">
            <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true" fill="currentColor">
              <path d="M12 2a7 7 0 0 0-7 7c0 5.3 7 13 7 13s7-7.7 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
            </svg>
            <span className="min-w-0">
              <strong>{local}</strong>
              <span className="tr-origem">{exato ? " · localização do seu aparelho" : " · localização aproximada"}</span>
            </span>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {hora && <span className="tr-hora">{hora}</span>}
          <button type="button" onClick={onFechar} className="a11y-close" aria-label="Fechar o trânsito">
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      </div>

      {!exato && (
        <div className="tr-aviso" role="status">
          <span>
            {buscando
              ? "Buscando a localização do seu aparelho…"
              : (erro ?? "Permita a localização para ver o trânsito exatamente onde você está.")}
          </span>
          {!buscando && (
            <button type="button" onClick={onGps} className="pill-btn">
              Usar minha localização
            </button>
          )}
        </div>
      )}

      {/* Velocidade agora na rua de quem acessa */}
      {exato && aqui?.disponivel && aqui.atual !== undefined && (
        <section className="tr-bloco" aria-label="Trânsito na sua rua agora">
          <p className="tr-bloco-titulo">Na sua rua agora</p>
          <div className="tr-aqui">
            <p className="tr-vel">
              {aqui.atual}
              <span> km/h</span>
            </p>
            <p className="text-sm text-[var(--tinta-2)]">
              velocidade média agora, onde o normal é {aqui.normal} km/h
            </p>
            {aqui.situacao && <span className={`tr-sit tr-sit-${aqui.situacao}`}>{SITUACAO[aqui.situacao]}</span>}
          </div>
        </section>
      )}

      {/* Lentidão oficial da CET (capital paulista) */}
      {regiao === "sp" && <BlocoCet cet={cet} zona={exato ? zonaSp(lat, lon) : null} />}

      {/* Principais corredores */}
      {viasComDado.length > 0 && (
        <section className="tr-bloco" aria-label="Principais vias agora">
          <p className="tr-bloco-titulo">Principais vias agora</p>
          <ul className="tr-vias">
            {viasComDado.map(({ nome, f }) => (
              <li key={nome}>
                <span className="min-w-0 flex-1 font-semibold">{nome}</span>
                <span className="tr-vias-vel">{f.atual} km/h</span>
                {f.situacao && <span className={`tr-sit tr-sit-${f.situacao}`}>{SITUACAO[f.situacao]}</span>}
              </li>
            ))}
          </ul>
          <p className="tr-fonte">Velocidades: TomTom, atualizadas a cada 5 minutos.</p>
        </section>
      )}

      <section className="tr-bloco" aria-label="Órgãos de trânsito da sua região">
        <p className="tr-bloco-titulo">Órgãos de trânsito da sua região</p>
        <ul className="cc-tp-links">
          {orgaosDe(regiao, cidade, uf).map((o) => (
            <li key={o.nome}>
              <a href={o.href} target="_blank" rel="noopener">
                <span>
                  {o.nome} <span className="font-normal text-[var(--tinta-2)]">{o.papel}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

/** Lentidão oficial da CET por região da capital, com a região de quem acessa em destaque. */
function BlocoCet({ cet, zona }: { cet: TransitoCet | null; zona: string | null }) {
  if (!cet)
    return (
      <section className="tr-bloco">
        <p className="text-sm text-[var(--tinta-2)]">Carregando os dados da CET…</p>
      </section>
    );
  if (!cet.regioes.length)
    return (
      <section className="tr-bloco">
        <p className="text-sm text-[var(--tinta-2)]">O site da CET não respondeu agora. Tente de novo em alguns minutos.</p>
      </section>
    );
  const max = Math.max(...cet.regioes.map((r) => r.km), 1);
  const seta = { alta: ["▲", "subindo"], baixa: ["▼", "caindo"], estavel: ["=", "estável"] } as const;
  return (
    <section className="tr-bloco" aria-label="Lentidão na cidade de São Paulo, segundo a CET">
      <div className="tr-cet-topo">
        <p className="tr-cet-km">
          {cet.totalKm.toLocaleString("pt-BR")}
          <span> km</span>
        </p>
        <p className="text-sm font-semibold">
          de lentidão na cidade de São Paulo
          <span className="block font-normal text-[var(--tinta-2)]">Último boletim publicado pela CET</span>
        </p>
      </div>
      <ul className="tr-cet">
        {cet.regioes.map((r) => (
          <li key={r.nome} className={zona === r.nome ? "tr-cet-sua" : undefined}>
            <span className="tr-cet-nome">
              {r.nome}
              {zona === r.nome && <span className="tr-cet-voce">sua região</span>}
            </span>
            <span className="tr-cet-barra" aria-hidden="true">
              <span style={{ width: `${Math.max(6, (r.km / max) * 100)}%` }} />
            </span>
            <span className="tr-cet-valor">
              {r.km} km
              {r.tendencia && (
                <span className={`tr-tend tr-tend-${r.tendencia}`} title={seta[r.tendencia][1]}>
                  <span aria-hidden="true">{seta[r.tendencia][0]}</span>
                  <span className="sr-only">{seta[r.tendencia][1]}</span>
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
      <p className="tr-fonte">Fonte: CET, Companhia de Engenharia de Tráfego de São Paulo. A CET não informa o horário do boletim.</p>
    </section>
  );
}
