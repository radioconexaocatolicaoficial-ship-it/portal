"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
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
  horarios: HorarioMissa[];
};

type Diocese = {
  id: string;
  nome: string;
  sede: string | null;
  pais: string;
  site: string | null;
  catedral: string | null;
  km?: number;
  pelaLista?: boolean;
};
type Lugar = {
  nome: string;
  detalhe: string;
  lat: number;
  lon: number;
  iso: string | null;
  uf: string | null;
};

let paises: Promise<{ iso: string; nome: string }[]> | undefined;
type Ponto = { lat: number; lon: number; nome: string };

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

/** Dia da semana de hoje e minutos de agora, no horário de Brasília. */
function agoraSP() {
  const iso = hojeEmSaoPaulo();
  const dia = new Date(`${iso}T12:00:00`).getDay();
  const [h, m] = new Date()
    .toLocaleTimeString("pt-BR", {
      timeZone: "America/Sao_Paulo",
      hour12: false,
    })
    .split(":")
    .map(Number);
  return { dia, min: h * 60 + m };
}

const assinarRelogio = (avisar: () => void) => {
  const t = setInterval(avisar, 30_000);
  return () => clearInterval(t);
};
const agoraTexto = () => {
  const a = agoraSP();
  return `${a.dia}:${a.min}`;
};

const mapsBusca = (lugar: string) => `https://www.google.com/maps/search/${encodeURIComponent(`missa igreja católica ${lugar}`)}`;

const distTexto = (d: number) => (d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1).replace(".", ",")} km`);

export function MissasPerto({ paroquias }: { paroquias: ParoquiaMissa[] }) {
  const [texto, setTexto] = useState("");
  const [busca, setBusca] = useState("");
  const [dia, setDia] = useState<number | "todos" | "hoje" | "amanha">("hoje");
  const [periodo, setPeriodo] = useState<(typeof PERIODOS)[number]["id"]>("todos");
  const [ponto, setPonto] = useState<Ponto | null>(null);
  const [dioceses, setDioceses] = useState<Diocese[]>([]);
  const [igrejas, setIgrejas] = useState<IgrejaProxima[]>([]);
  const [estado, setEstado] = useState<"" | "buscando" | "localizando" | "erro" | "negado">("");
  const [mostrar, setMostrar] = useState(8);
  const [mostrarIgrejas, setMostrarIgrejas] = useState(8);

  const relogio = useSyncExternalStore(assinarRelogio, agoraTexto, () => null);
  const agora = relogio ? { dia: Number(relogio.split(":")[0]), min: Number(relogio.split(":")[1]) } : null;

  const diaAlvo = dia === "hoje" ? agora?.dia : dia === "amanha" ? (agora ? (agora.dia + 1) % 7 : undefined) : dia === "todos" ? undefined : dia;
  const faixa = PERIODOS.find((p) => p.id === periodo)!;

  // Paróquias com horário de missa no portal: só as perto do lugar (ou com o nome buscado), nunca uma lista fixa.
  const resultados = (() => {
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
    // Hoje: primeiro quem ainda tem missa; as que já passaram vão para o fim.
    const chave = (hs: HorarioMissa[]) => {
      if (dia !== "hoje" || !agora) return hs[0].min;
      const prox = hs.find((h) => h.min >= agora.min);
      return prox ? prox.min : 10_000 + hs[0].min;
    };
    return lista.filter((r) => r.horarios.length).sort((a, b) => (a.distancia ?? 0) - (b.distancia ?? 0) || chave(a.horarios) - chave(b.horarios));
  })();

  // Igrejas católicas do mapa que não são as paróquias já listadas com horário
  const comHorario = paroquias.filter((p) => p.lat !== null && p.lng !== null);
  const outrasIgrejas = igrejas.filter((i) => !comHorario.some((p) => km(i, { lat: p.lat!, lon: p.lng! }) < 0.3));

  async function procurarDioceses(params: Record<string, string>) {
    const r = await fetch(`/api/dioceses?${new URLSearchParams(params)}`);
    return (await r.json()) as { dioceses?: Diocese[]; lugares?: Lugar[] };
  }

  async function carregarIgrejas(lat: number, lon: number) {
    setIgrejas([]);
    setMostrarIgrejas(8);
    try {
      const r = (await (await fetch(`/api/igrejas?lat=${lat}&lon=${lon}`)).json()) as { igrejas?: IgrejaProxima[] };
      setIgrejas(r.igrejas ?? []);
    } catch {
      setIgrejas([]);
    }
  }

  async function buscar(e?: React.FormEvent) {
    e?.preventDefault();
    const q = texto.trim();
    setBusca(q);
    setMostrar(8);
    setPonto(null);
    setDioceses([]);
    setIgrejas([]);
    if (!q) return;
    setEstado("buscando");
    try {
      // Nome de país: mostra as dioceses do país (a busca de cidades acharia uma cidade com o mesmo nome).
      paises ??= procurarDioceses({}).then((r) => (r as { paises?: { iso: string; nome: string }[] }).paises ?? []);
      const pais = (await paises).find((p) => semAcento(p.nome) === semAcento(q));
      if (pais) {
        const r = await procurarDioceses({ pais: pais.iso });
        setBusca(pais.nome);
        setDioceses((r.dioceses ?? []).slice(0, 6));
        setEstado("");
        return;
      }
      const d = await procurarDioceses({ local: q });
      // Entre os lugares com o mesmo nome, prefere o que fica perto das paróquias com horário no portal.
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
    } catch {
      setEstado("erro");
    }
  }

  function localizar() {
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
          setTexto(nome === "você" ? "" : nome);
          setBusca("");
          setMostrar(8);
          setEstado("");
          const d = await procurarDioceses({ lat: String(coords.latitude), lon: String(coords.longitude), n: "1", ...(c.cidade ? { cidade: c.cidade } : {}), ...(c.uf ? { uf: c.uf, iso: "BR" } : {}) });
          setDioceses(d.dioceses ?? []);
        } catch {
          setEstado("erro");
        }
      },
      () => setEstado("negado"),
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 },
    );
  }

  // Ao abrir a página, já mostra as igrejas de onde o aparelho está (o navegador pede a permissão).
  useEffect(() => {
    const t = setTimeout(() => {
      const perm = navigator.permissions?.query({ name: "geolocation" as PermissionName });
      if (!perm) return localizar();
      perm.then((p) => (p.state === "denied" ? setEstado("negado") : localizar())).catch(localizar);
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lugarNome = ponto?.nome ?? busca;
  const proxima = (h: HorarioMissa) => dia === "hoje" && agora && h.dia === agora.dia && h.min >= agora.min;
  const quando = dia === "todos" ? "" : diaAlvo !== undefined ? (dia === "hoje" ? " hoje" : dia === "amanha" ? " amanhã" : ` no ${NOMES_DIA[diaAlvo].toLowerCase()}`) : "";

  return (
    <div className="mp-perto">
      <form className="mp-perto-busca" onSubmit={buscar} role="search" aria-label="Buscar missas">
        <label className="mp-perto-campo">
          <span className="sr-only">Onde você quer ir à missa</span>
          <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Bairro, cidade, município ou país" autoComplete="address-level2" />
        </label>
        <button type="submit" className="pill-btn pill-gold mp-perto-acao">
          Buscar
        </button>
        <button type="button" onClick={localizar} className="mp-perto-local">
          <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            <circle cx="12" cy="12" r="7.5" />
          </svg>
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
        {estado === "buscando"
          ? "Procurando…"
          : estado === "localizando"
            ? "Procurando as igrejas perto de você…"
            : estado === "negado"
              ? "Sem acesso à localização do aparelho. Digite o bairro, a cidade ou o país para ver as igrejas de lá."
              : estado === "erro"
                ? "A busca não respondeu agora. Tente de novo em instantes."
                : lugarNome
                  ? `Igrejas perto de ${lugarNome}`
                  : "Digite o bairro, a cidade ou o país, ou toque em “Perto de mim”."}
      </p>

      {resultados.length > 0 && (
        <>
          <p className="mp-perto-sub">Com horário de missa{quando}</p>
          <ul className="mp-perto-lista">
            {resultados.slice(0, mostrar).map(({ p, distancia, horarios }) => {
              const destino = p.lat !== null && p.lng !== null ? `${p.lat},${p.lng}` : encodeURIComponent(`${p.nome}, ${p.endereco ?? p.cidade}`);
              const porDia = new Map<number, HorarioMissa[]>();
              for (const h of horarios) porDia.set(h.dia, [...(porDia.get(h.dia) ?? []), h]);
              return (
                <li key={p.nome + p.cidade} className="mp-paroquia">
                  <div className="min-w-0">
                    <p className="mp-paroquia-nome">{p.nome}</p>
                    <p className="mp-paroquia-onde">
                      {[p.bairro, p.cidade].filter(Boolean).join(", ")}
                      {distancia !== null && ` · ${distTexto(distancia)}`}
                    </p>
                    <ul className="mp-paroquia-horas">
                      {[...porDia.entries()].map(([d, hs]) => (
                        <li key={d}>
                          {diaAlvo === undefined && <span className="mp-paroquia-dia">{NOMES_DIA[d].slice(0, 3)}</span>}
                          {hs.map((h, k) => (
                            <span
                              key={k}
                              className={`mp-hora${proxima(h) && !hs.slice(0, k).some(proxima) ? " mp-hora-prox" : ""}${dia === "hoje" && agora && h.min < agora.min ? " mp-hora-passou" : ""}`}
                              title={[h.local, h.nota, h.mensal ? "uma vez por mês" : ""].filter(Boolean).join(" · ") || undefined}
                            >
                              {horaTexto(h.min)}
                              {h.mensal && "*"}
                            </span>
                          ))}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mp-paroquia-botoes">
                    <a href={`https://www.google.com/maps/dir/?api=1&destination=${destino}`} target="_blank" rel="noopener" className="mp-paroquia-btn mp-paroquia-btn-forte">
                      Como chegar
                    </a>
                    {p.telefone && (
                      <a href={`tel:${p.telefone.replace(/\D/g, "")}`} className="mp-paroquia-btn">
                        Ligar
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          {resultados.length > mostrar && (
            <button type="button" className="pill-btn mx-auto mt-4 flex" onClick={() => setMostrar((n) => n + 8)}>
              Ver mais paróquias
            </button>
          )}
        </>
      )}

      {outrasIgrejas.length > 0 && (
        <>
          <p className="mp-perto-sub">{resultados.length ? "Outras igrejas católicas por perto" : "Igrejas católicas por perto"}</p>
          <ul className="mp-perto-lista">
            {outrasIgrejas.slice(0, mostrarIgrejas).map((i) => (
              <li key={`${i.lat},${i.lon}`} className="mp-paroquia">
                <div className="min-w-0">
                  <p className="mp-paroquia-nome">{i.nome}</p>
                  <p className="mp-paroquia-onde">
                    {[i.rua, i.bairro, i.cidade].filter(Boolean).join(", ")}
                    {` · ${distTexto(i.km)}`}
                  </p>
                  <p className="mp-paroquia-aviso">Horários das missas: confirme com a paróquia</p>
                </div>
                <div className="mp-paroquia-botoes">
                  <a href={`https://www.google.com/maps/dir/?api=1&destination=${i.lat},${i.lon}`} target="_blank" rel="noopener" className="mp-paroquia-btn mp-paroquia-btn-forte">
                    Como chegar
                  </a>
                  <a href={`https://www.google.com/maps/search/${encodeURIComponent(`${i.nome} ${i.cidade ?? ""}`)}`} target="_blank" rel="noopener" className="mp-paroquia-btn">
                    Ver no mapa
                  </a>
                </div>
              </li>
            ))}
          </ul>
          {outrasIgrejas.length > mostrarIgrejas && (
            <button type="button" className="pill-btn mx-auto mt-4 flex" onClick={() => setMostrarIgrejas((n) => n + 8)}>
              Ver mais igrejas
            </button>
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
                {d.site && (
                  <a href={d.site} target="_blank" rel="noopener" className="mp-paroquia-btn mt-2 inline-flex">
                    Horários no site da diocese
                  </a>
                )}
              </li>
            ))}
          </ul>
          {lugarNome && (
            <a href={mapsBusca(lugarNome)} target="_blank" rel="noopener" className="pill-btn mt-3">
              Mais igrejas no mapa
            </a>
          )}
        </div>
      )}
    </div>
  );
}
