"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { IgrejaProxima } from "@/app/api/igrejas/route";
import { hojeEmSaoPaulo } from "@/components/musicas/festas";
import { type HorarioMissa, horaTexto, NOMES_DIA } from "@/lib/missas-horarios";

export type ParoquiaMissa = {
  nome: string;
  cidade: string;
  bairro: string | null;
  endereco: string | null;
  telefone: string | null;
  lat: number | null;
  lng: number | null;
  foto: string | null;
  link: string | null;
  horarios: HorarioMissa[];
};

type Diocese = { id: string; nome: string; sede: string | null; pais: string; site: string | null; catedral: string | null; km?: number; pelaLista?: boolean };
type Lugar = { nome: string; detalhe: string; lat: number; lon: number; iso: string | null; uf: string | null };

let paises: Promise<{ iso: string; nome: string }[]> | undefined;

const PERIODOS = [
  { id: "todos", nome: "Qualquer horário", de: 0, ate: 24 * 60 },
  { id: "manha", nome: "Manhã", de: 0, ate: 12 * 60 },
  { id: "tarde", nome: "Tarde", de: 12 * 60, ate: 18 * 60 },
  { id: "noite", nome: "Noite", de: 18 * 60, ate: 24 * 60 },
] as const;

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function km(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

function agoraSP() {
  const iso = hojeEmSaoPaulo();
  const dia = new Date(`${iso}T12:00:00`).getDay();
  const [h, m] = new Date().toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour12: false }).split(":").map(Number);
  return { dia, min: h * 60 + m };
}

const assinarRelogio = (avisar: () => void) => { const t = setInterval(avisar, 30_000); return () => clearInterval(t); };
const agoraTexto = () => { const a = agoraSP(); return `${a.dia}:${a.min}`; };
const distTexto = (d: number) => (d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1).replace(".", ",")} km`);

type ItemResultado = { p: ParoquiaMissa; distancia: number | null; horarios: HorarioMissa[] };
type ItemIgreja = IgrejaProxima & { distancia?: number };
type SubModal = "rotas" | "transporte" | null;

/* ── Modal de paróquia ──────────────────────────────────────────────────── */
function ModalParoquia({
  item,
  diaAlvo,
  agora,
  ponto,
  onClose,
}: {
  item: ItemResultado | (ItemIgreja & { semHorario: true }) | null;
  diaAlvo: number | undefined;
  agora: { dia: number; min: number } | null;
  ponto: { lat: number; lon: number } | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [sub, setSub] = useState<SubModal>(null);
  const subRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (item) { ref.current?.showModal(); setSub(null); }
    else ref.current?.close();
  }, [item]);

  useEffect(() => {
    if (sub) subRef.current?.showModal();
    else subRef.current?.close();
  }, [sub]);

  if (!item) return null;

  const isIgreja = "semHorario" in item;
  const nome = isIgreja ? item.nome : item.p.nome;
  const foto = isIgreja ? item.foto : item.p.foto;
  const ende = isIgreja
    ? [item.rua, item.bairro, item.cidade].filter(Boolean).join(", ")
    : [item.p.endereco, item.p.bairro, item.p.cidade].filter(Boolean).join(" · ");
  const dist = isIgreja ? item.km : item.distancia;
  const lat = isIgreja ? item.lat : item.p.lat;
  const lon = isIgreja ? item.lon : item.p.lng;
  const tel = isIgreja ? null : item.p.telefone;
  const site = isIgreja ? null : item.p.link;

  const horarios = isIgreja ? [] : item.horarios;
  const proxima = (h: HorarioMissa) => agora && h.dia === agora.dia && h.min >= agora.min;
  const porDia = new Map<number, HorarioMissa[]>();
  for (const h of horarios) porDia.set(h.dia, [...(porDia.get(h.dia) ?? []), h]);

  const destStr = lat && lon ? `${lat},${lon}` : encodeURIComponent(nome);
  const origemStr = ponto ? `${ponto.lat},${ponto.lon}` : "";
  const gmapsCarro = origemStr
    ? `https://www.google.com/maps/dir/?api=1&origin=${origemStr}&destination=${destStr}&travelmode=driving`
    : `https://www.google.com/maps/search/?api=1&query=${destStr}`;
  const waze = lat && lon ? `https://waze.com/ul?ll=${lat},${lon}&navigate=yes` : null;
  const gmapsTransito = origemStr
    ? `https://www.google.com/maps/dir/?api=1&origin=${origemStr}&destination=${destStr}&travelmode=transit`
    : `https://www.google.com/maps/dir/?api=1&destination=${destStr}&travelmode=transit`;

  return (
    <>
      <dialog ref={ref} className="mp-modal" onClick={(e) => e.target === ref.current && onClose()} onClose={onClose}>
        {foto && <img src={foto} alt="" className="mp-modal-foto" loading="lazy" />}
        {!foto && (
          <div className="mp-modal-foto mp-modal-foto-fallback" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="size-16 opacity-30">
              <path d="M3 21h18M6 21V10M18 21V10M12 3l9 7H3l9-7ZM12 3v4M10 7h4" />
            </svg>
          </div>
        )}
        <div className="mp-modal-corpo">
          <button type="button" className="mp-modal-fechar" onClick={onClose} aria-label="Fechar">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
          <h2 className="mp-modal-nome">{nome}</h2>
          {ende && <p className="mp-modal-ende">{ende}</p>}
          {dist !== null && dist !== undefined && <p className="mp-modal-dist">{distTexto(dist)} de você</p>}

          {horarios.length > 0 ? (
            <div className="mp-modal-horas-wrap">
              <p className="mp-modal-horas-titulo">Horários de missa</p>
              <ul className="mp-modal-horas">
                {[...porDia.entries()].map(([d, hs]) => (
                  <li key={d} className="mp-modal-hora-linha">
                    {diaAlvo === undefined && <span className="mp-modal-dia">{NOMES_DIA[d]}</span>}
                    <div className="flex flex-wrap gap-1.5">
                      {hs.map((h, k) => (
                        <span
                          key={k}
                          className={`mp-hora${proxima(h) && !hs.slice(0, k).some(proxima) ? " mp-hora-prox" : ""}${agora && h.min < agora.min ? " mp-hora-passou" : ""}`}
                          title={[h.local, h.nota, h.mensal ? "uma vez por mês" : ""].filter(Boolean).join(" · ") || undefined}
                        >
                          {horaTexto(h.min)}{h.mensal && "*"}
                        </span>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mp-modal-aviso">Horários das missas: confirme com a paróquia</p>
          )}

          <div className="mp-modal-acoes">
            <button type="button" className="mp-modal-btn mp-modal-btn-forte" onClick={() => setSub("rotas")}>
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2a7 7 0 0 1 7 7c0 4.9-7 13-7 13S5 13.9 5 9a7 7 0 0 1 7-7ZM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
              </svg>
              Como chegar
            </button>
            <button type="button" className="mp-modal-btn" onClick={() => setSub("transporte")}>
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="13" rx="3" /><path d="M8 17v3M16 17v3M3 10h18" />
              </svg>
              Transporte público
            </button>
            {tel && (
              <a href={`tel:${tel.replace(/\D/g, "")}`} className="mp-modal-btn">
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 4.2 2 2 0 0 1 5 2h3a2 2 0 0 1 2 1.7 12.7 12.7 0 0 0 .7 2.8 2 2 0 0 1-.5 2.1l-1.3 1.3a16 16 0 0 0 6.9 6.9l1.3-1.3a2 2 0 0 1 2.1-.4 12.7 12.7 0 0 0 2.8.7A2 2 0 0 1 22 16.9Z" />
                </svg>
                Ligar
              </a>
            )}
            {site && (
              <a href={site} target="_blank" rel="noopener" className="mp-modal-btn">
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20M2 12h20" /><path d="M12 2a14.5 14.5 0 0 1 0 20" />
                </svg>
                Site da paróquia
              </a>
            )}
          </div>
        </div>
      </dialog>

      {/* Sub-modal de rotas */}
      <dialog ref={subRef} className="mp-sub-modal" onClick={(e) => e.target === subRef.current && setSub(null)} onClose={() => setSub(null)}>
        <div className="mp-sub-corpo">
          <p className="mp-sub-titulo">{sub === "rotas" ? "Como chegar" : "Transporte público"}</p>
          {sub === "rotas" && (
            <ul className="mp-sub-lista">
              <li>
                <a href={gmapsCarro} target="_blank" rel="noopener" className="mp-sub-btn">
                  <img src="/icons/google-maps.svg" alt="" className="size-5" onError={(e) => (e.currentTarget.style.display = "none")} />
                  <span>Google Maps</span>
                  <span className="mp-sub-desc">Carro ou moto</span>
                </a>
              </li>
              {waze && (
                <li>
                  <a href={waze} target="_blank" rel="noopener" className="mp-sub-btn">
                    <img src="/icons/waze.svg" alt="" className="size-5" onError={(e) => (e.currentTarget.style.display = "none")} />
                    <span>Waze</span>
                    <span className="mp-sub-desc">Rota com trânsito em tempo real</span>
                  </a>
                </li>
              )}
            </ul>
          )}
          {sub === "transporte" && (
            <ul className="mp-sub-lista">
              <li>
                <a href={gmapsTransito} target="_blank" rel="noopener" className="mp-sub-btn">
                  <img src="/icons/google-maps.svg" alt="" className="size-5" onError={(e) => (e.currentTarget.style.display = "none")} />
                  <span>Google Maps</span>
                  <span className="mp-sub-desc">Ônibus, metrô e trem</span>
                </a>
              </li>
              <li>
                <a href="https://www.sptrans.com.br/itinerarios/" target="_blank" rel="noopener" className="mp-sub-btn">
                  <span className="mp-sub-icone-txt">SP</span>
                  <span>SPTrans</span>
                  <span className="mp-sub-desc">Ônibus municipais de São Paulo</span>
                </a>
              </li>
              <li>
                <a href="https://www.emtu.sp.gov.br/emtu/itinerarios-de-linhas.fss" target="_blank" rel="noopener" className="mp-sub-btn">
                  <span className="mp-sub-icone-txt">EM</span>
                  <span>EMTU</span>
                  <span className="mp-sub-desc">Ônibus intermunicipais da Grande SP</span>
                </a>
              </li>
              <li>
                <a href="https://www.grupocct.com.br/linhas" target="_blank" rel="noopener" className="mp-sub-btn">
                  <span className="mp-sub-icone-txt">BS</span>
                  <span>7Mares / CCT</span>
                  <span className="mp-sub-desc">Ônibus da Baixada Santista</span>
                </a>
              </li>
            </ul>
          )}
          <button type="button" className="pill-btn mt-4 w-full justify-center" onClick={() => setSub(null)}>
            Fechar
          </button>
        </div>
      </dialog>
    </>
  );
}

/* ── Card de paróquia ───────────────────────────────────────────────────── */
function CardParoquia({
  item,
  diaAlvo,
  agora,
  onClick,
}: {
  item: ItemResultado;
  diaAlvo: number | undefined;
  agora: { dia: number; min: number } | null;
  onClick: () => void;
}) {
  const { p, distancia, horarios } = item;
  const proxima = (h: HorarioMissa) => agora && h.dia === agora.dia && h.min >= agora.min;
  const porDia = new Map<number, HorarioMissa[]>();
  for (const h of horarios) porDia.set(h.dia, [...(porDia.get(h.dia) ?? []), h]);
  const primeirasHoras = horarios.slice(0, 4);

  return (
    <li>
      <button type="button" className="mp-card" onClick={onClick}>
        {p.foto ? (
          <img src={p.foto} alt="" className="mp-card-foto" loading="lazy" />
        ) : (
          <div className="mp-card-foto mp-card-foto-fallback" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="size-10 opacity-20">
              <path d="M3 21h18M6 21V10M18 21V10M12 3l9 7H3l9-7ZM12 3v4M10 7h4" />
            </svg>
          </div>
        )}
        <div className="mp-card-corpo">
          <p className="mp-card-nome">{p.nome}</p>
          <p className="mp-card-onde">
            {[p.bairro, p.cidade].filter(Boolean).join(", ")}
            {distancia !== null && ` · ${distTexto(distancia)}`}
          </p>
          {primeirasHoras.length > 0 && (
            <div className="mp-card-horas">
              {primeirasHoras.map((h, k) => (
                <span key={k} className={`mp-hora${proxima(h) ? " mp-hora-prox" : ""}${agora && h.min < agora.min ? " mp-hora-passou" : ""}`}>
                  {horaTexto(h.min)}
                </span>
              ))}
              {horarios.length > 4 && <span className="mp-card-mais">+{horarios.length - 4}</span>}
            </div>
          )}
        </div>
      </button>
    </li>
  );
}

/* ── Card de outra igreja (sem horário) ─────────────────────────────────── */
function CardIgreja({ item, onClick }: { item: ItemIgreja; onClick: () => void }) {
  return (
    <li>
      <button type="button" className="mp-card" onClick={onClick}>
        {item.foto ? (
          <img src={item.foto} alt="" className="mp-card-foto" loading="lazy" />
        ) : (
          <div className="mp-card-foto mp-card-foto-fallback" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="size-10 opacity-20">
              <path d="M3 21h18M6 21V10M18 21V10M12 3l9 7H3l9-7ZM12 3v4M10 7h4" />
            </svg>
          </div>
        )}
        <div className="mp-card-corpo">
          <p className="mp-card-nome">{item.nome}</p>
          <p className="mp-card-onde">
            {[item.bairro, item.cidade].filter(Boolean).join(", ")}
            {` · ${distTexto(item.km)}`}
          </p>
          <p className="mp-card-aviso">Confirme os horários com a paróquia</p>
        </div>
      </button>
    </li>
  );
}

/* ── Componente principal ───────────────────────────────────────────────── */
export function MissasPerto({ paroquias }: { paroquias: ParoquiaMissa[] }) {
  const [texto, setTexto] = useState("");
  const [busca, setBusca] = useState("");
  const [dia, setDia] = useState<number | "todos" | "hoje" | "amanha">("hoje");
  const [periodo, setPeriodo] = useState<(typeof PERIODOS)[number]["id"]>("todos");
  const [ponto, setPonto] = useState<{ lat: number; lon: number; nome: string } | null>(null);
  const [dioceses, setDioceses] = useState<Diocese[]>([]);
  const [igrejas, setIgrejas] = useState<IgrejaProxima[]>([]);
  const [estado, setEstado] = useState<"" | "buscando" | "localizando" | "erro" | "negado">("");
  const [mostrar, setMostrar] = useState(8);
  const [mostrarIgrejas, setMostrarIgrejas] = useState(8);
  const [modalItem, setModalItem] = useState<ItemResultado | (ItemIgreja & { semHorario: true }) | null>(null);

  const relogio = useSyncExternalStore(assinarRelogio, agoraTexto, () => null);
  const agora = relogio ? { dia: Number(relogio.split(":")[0]), min: Number(relogio.split(":")[1]) } : null;

  const diaAlvo = dia === "hoje" ? agora?.dia : dia === "amanha" ? (agora ? (agora.dia + 1) % 7 : undefined) : dia === "todos" ? undefined : dia;
  const faixa = PERIODOS.find((p) => p.id === periodo)!;

  const resultados: ItemResultado[] = (() => {
    const q = semAcento(busca.trim());
    if (!q && !ponto) return [];
    const todas = paroquias.map((p) => {
      const distancia = ponto && p.lat !== null && p.lng !== null ? km(ponto, { lat: p.lat, lon: p.lng }) : null;
      const horarios = p.horarios.filter((h) => (diaAlvo === undefined || h.dia === diaAlvo) && h.min >= faixa.de && h.min < faixa.ate);
      return { p, distancia, horarios };
    });
    const perto = todas.filter((r) => r.distancia !== null && r.distancia < 15);
    const porTexto = q ? todas.filter(({ p }) => semAcento(`${p.nome} ${p.cidade} ${p.bairro ?? ""} ${p.endereco ?? ""}`).includes(q)) : [];
    const lista = porTexto.length ? porTexto : perto;
    const chave = (hs: HorarioMissa[]) => {
      if (dia !== "hoje" || !agora) return hs[0]?.min ?? 0;
      const prox = hs.find((h) => h.min >= agora.min);
      return prox ? prox.min : 10_000 + (hs[0]?.min ?? 0);
    };
    return lista.filter((r) => r.horarios.length).sort((a, b) => (a.distancia ?? 0) - (b.distancia ?? 0) || chave(a.horarios) - chave(b.horarios));
  })();

  const comHorario = paroquias.filter((p) => p.lat !== null && p.lng !== null);
  const outrasIgrejas = igrejas.filter((i) => !comHorario.some((p) => km(i, { lat: p.lat!, lon: p.lng! }) < 0.3));

  async function procurarDioceses(params: Record<string, string>) {
    const r = await fetch(`/api/dioceses?${new URLSearchParams(params)}`);
    return (await r.json()) as { dioceses?: Diocese[]; lugares?: Lugar[] };
  }

  async function carregarIgrejas(lat: number, lon: number) {
    setIgrejas([]); setMostrarIgrejas(8);
    try { const r = (await (await fetch(`/api/igrejas?lat=${lat}&lon=${lon}`)).json()) as { igrejas?: IgrejaProxima[] }; setIgrejas(r.igrejas ?? []); }
    catch { setIgrejas([]); }
  }

  async function buscar(e?: React.FormEvent) {
    e?.preventDefault();
    const q = texto.trim(); setBusca(q); setMostrar(8); setPonto(null); setDioceses([]); setIgrejas([]);
    if (!q) return;
    setEstado("buscando");
    try {
      paises ??= procurarDioceses({}).then((r) => (r as { paises?: { iso: string; nome: string }[] }).paises ?? []);
      const pais = (await paises).find((p) => semAcento(p.nome) === semAcento(q));
      if (pais) { const r = await procurarDioceses({ pais: pais.iso }); setBusca(pais.nome); setDioceses((r.dioceses ?? []).slice(0, 6)); setEstado(""); return; }
      const d = await procurarDioceses({ local: q });
      const pertoDasParoquias = (l: Lugar) => comHorario.some((p) => km(l, { lat: p.lat!, lon: p.lng! }) < 40);
      const l = d.lugares?.find(pertoDasParoquias) ?? d.lugares?.[0];
      let lista = d.dioceses ?? [];
      if (l) {
        setPonto({ lat: l.lat, lon: l.lon, nome: `${l.nome}${l.detalhe ? `, ${l.detalhe}` : ""}` });
        if (l !== d.lugares?.[0]) {
          const outro = await procurarDioceses({ lat: String(l.lat), lon: String(l.lon), n: "1", cidade: l.nome, ...(l.iso ? { iso: l.iso } : {}), ...(l.uf ? { uf: l.uf } : {}) });
          lista = outro.dioceses ?? lista;
        }
      }
      if (!lista.length) lista = (await procurarDioceses({ q })).dioceses ?? [];
      setDioceses(lista.slice(0, l ? 1 : 6));
      setEstado("");
      if (l) await carregarIgrejas(l.lat, l.lon);
    } catch { setEstado("erro"); }
  }

  const localizar = useCallback(() => {
    if (!("geolocation" in navigator)) return setEstado("negado");
    setEstado("localizando");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const [c] = await Promise.all([
            fetch(`/api/cidade?lat=${coords.latitude}&lon=${coords.longitude}`).then((r) => r.json() as Promise<{ cidade: string | null; uf: string | null; bairro?: string | null }>),
            carregarIgrejas(coords.latitude, coords.longitude),
          ]);
          const nome = [c.bairro, c.cidade].filter(Boolean).join(", ") || "você";
          setPonto({ lat: coords.latitude, lon: coords.longitude, nome });
          setTexto(nome === "você" ? "" : nome); setBusca(""); setMostrar(8); setEstado("");
          const d = await procurarDioceses({ lat: String(coords.latitude), lon: String(coords.longitude), n: "1", ...(c.cidade ? { cidade: c.cidade } : {}), ...(c.uf ? { uf: c.uf, iso: "BR" } : {}) });
          setDioceses(d.dioceses ?? []);
        } catch { setEstado("erro"); }
      },
      () => setEstado("negado"),
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      const perm = navigator.permissions?.query({ name: "geolocation" as PermissionName });
      if (!perm) return localizar();
      perm.then((p) => (p.state === "denied" ? setEstado("negado") : localizar())).catch(localizar);
    }, 300);
    return () => clearTimeout(t);
  }, [localizar]);

  const lugarNome = ponto?.nome ?? busca;
  const quando = dia === "todos" ? "" : diaAlvo !== undefined ? (dia === "hoje" ? " hoje" : dia === "amanha" ? " amanhã" : ` no ${NOMES_DIA[diaAlvo].toLowerCase()}`) : "";
  const pontoNav = ponto ? { lat: ponto.lat, lon: ponto.lon } : null;

  return (
    <div className="mp-perto">
      <form className="mp-perto-busca" onSubmit={buscar} role="search" aria-label="Buscar missas">
        <label className="mp-perto-campo">
          <span className="sr-only">Onde você quer ir à missa</span>
          <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Bairro, cidade, município ou país" autoComplete="address-level2" />
        </label>
        <button type="submit" className="pill-btn pill-gold mp-perto-acao">Buscar</button>
        <button type="button" onClick={localizar} className="mp-perto-local">
          <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /><circle cx="12" cy="12" r="7.5" /></svg>
          Perto de mim
        </button>
      </form>

      <div className="mp-perto-filtros">
        <div className="mp-perto-chips" role="group" aria-label="Dia da missa">
          {(["hoje", "amanha", 0, 1, 2, 3, 4, 5, 6, "todos"] as const).map((d) => (
            <button key={String(d)} type="button" className="mp-chip" aria-pressed={dia === d} onClick={() => setDia(d)}>
              {d === "hoje" ? "Hoje" : d === "amanha" ? "Amanhã" : d === "todos" ? "Qualquer dia" : NOMES_DIA[d].slice(0, 3)}
            </button>
          ))}
        </div>
        <div className="mp-perto-chips" role="group" aria-label="Horário">
          {PERIODOS.map((p) => (
            <button key={p.id} type="button" className="mp-chip" aria-pressed={periodo === p.id} onClick={() => setPeriodo(p.id)}>
              {p.nome}
            </button>
          ))}
        </div>
      </div>

      <p className="mp-perto-status" role="status">
        {estado === "buscando" ? "Procurando…"
          : estado === "localizando" ? "Procurando as igrejas perto de você…"
          : estado === "negado" ? "Sem acesso à localização. Digite o bairro, a cidade ou o país para ver as igrejas de lá."
          : estado === "erro" ? "A busca não respondeu. Tente de novo em instantes."
          : lugarNome ? `Igrejas perto de ${lugarNome}`
          : `Digite o bairro, a cidade ou o país, ou toque em "Perto de mim".`}
      </p>

      {resultados.length > 0 && (
        <>
          <p className="mp-perto-sub">Com horário de missa{quando} · {resultados.length} paróquia{resultados.length > 1 ? "s" : ""}</p>
          <ul className="mp-grade">
            {resultados.slice(0, mostrar).map((item) => (
              <CardParoquia key={item.p.nome + item.p.cidade} item={item} diaAlvo={diaAlvo} agora={agora} onClick={() => setModalItem(item)} />
            ))}
          </ul>
          {resultados.length > mostrar && (
            <button type="button" className="pill-btn mx-auto mt-4 flex" onClick={() => setMostrar((n) => n + 8)}>Ver mais paróquias</button>
          )}
        </>
      )}

      {outrasIgrejas.length > 0 && (
        <>
          <p className="mp-perto-sub">{resultados.length ? "Outras igrejas católicas por perto" : "Igrejas católicas por perto"}</p>
          <ul className="mp-grade">
            {outrasIgrejas.slice(0, mostrarIgrejas).map((i) => (
              <CardIgreja key={`${i.lat},${i.lon}`} item={i} onClick={() => setModalItem({ ...i, semHorario: true })} />
            ))}
          </ul>
          {outrasIgrejas.length > mostrarIgrejas && (
            <button type="button" className="pill-btn mx-auto mt-4 flex" onClick={() => setMostrarIgrejas((n) => n + 8)}>Ver mais igrejas</button>
          )}
        </>
      )}

      {lugarNome && estado === "" && !resultados.length && !outrasIgrejas.length && !dioceses.length && (
        <p className="mp-perto-fora-d mt-3">Não encontramos igrejas católicas no mapa perto de {lugarNome}.</p>
      )}

      {dioceses.length > 0 && (
        <div className="mp-perto-fora">
          <p className="mp-perto-fora-t">{ponto ? "A diocese deste lugar" : `Dioceses: ${lugarNome}`}</p>
          <p className="mp-perto-fora-d">Os horários de todas as paróquias ficam com a diocese.</p>
          <ul className="mp-dioceses">
            {dioceses.map((d) => (
              <li key={d.id} className="mp-diocese">
                <p className="font-bold">{d.nome}</p>
                <p className="text-sm text-[var(--tinta-2)]">{[d.catedral, d.sede, d.pais].filter(Boolean).join(" · ")}</p>
                {d.site && <a href={d.site} target="_blank" rel="noopener" className="mp-paroquia-btn mt-2 inline-flex">Horários no site da diocese</a>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <ModalParoquia item={modalItem} diaAlvo={diaAlvo} agora={agora} ponto={pontoNav} onClose={() => setModalItem(null)} />
    </div>
  );
}
