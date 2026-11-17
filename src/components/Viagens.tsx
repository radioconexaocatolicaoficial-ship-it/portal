"use client";

import { useEffect, useState } from "react";
import type { Aeroporto, Metar } from "@/app/api/aeroportos/route";
import type { Rodoviaria } from "@/app/api/rodoviarias/route";

/** Janelas de viagem da barra de informações: aeroportos e rodoviárias mais próximos do aparelho. */

type Coord = { lat: number; lon: number; exato: boolean; buscando: boolean; onGps: () => void };

const CONDICAO: Record<NonNullable<Metar["categoria"]>, { texto: string; detalhe: string; ok: boolean }> = {
  VFR: { texto: "Operação normal", detalhe: "Tempo bom para pousos e decolagens.", ok: true },
  MVFR: { texto: "Atenção", detalhe: "Nuvens baixas ou visibilidade reduzida: pequenos atrasos são possíveis.", ok: false },
  IFR: { texto: "Atrasos prováveis", detalhe: "Visibilidade baixa: pousos e decolagens só por instrumentos.", ok: false },
  LIFR: { texto: "Risco de atrasos e cancelamentos", detalhe: "Visibilidade muito baixa no aeroporto.", ok: false },
};

/** Resumo para o card: o aeroporto mais próximo e a situação dele. */
export function useAeroportoProximo(lat: number, lon: number, ativo: boolean) {
  const [lista, setLista] = useState<Aeroporto[] | null>(null);
  useEffect(() => {
    if (!ativo) return;
    let vivo = true;
    fetch(`/api/aeroportos?lat=${lat}&lon=${lon}`)
      .then((r) => r.json())
      .then((d: { aeroportos: Aeroporto[] }) => vivo && setLista(d.aeroportos ?? []))
      .catch(() => vivo && setLista([]));
    return () => {
      vivo = false;
    };
  }, [lat, lon, ativo]);
  return lista;
}

export function resumoAeroporto(lista: Aeroporto[] | null) {
  const a = lista?.[0];
  if (!a) return null;
  const c = a.metar?.categoria ? CONDICAO[a.metar.categoria] : null;
  return { sigla: a.iata, texto: c ? c.texto : "Ver voos", alerta: c ? !c.ok : false };
}

function vento(m: Metar) {
  if (m.vento == null) return null;
  const kmh = Math.round(m.vento * 1.852);
  return `vento de ${kmh} km/h${m.rajada ? `, rajadas de ${Math.round(m.rajada * 1.852)} km/h` : ""}`;
}

function BotaoGps({ exato, buscando, onGps, texto }: { exato: boolean; buscando: boolean; onGps: () => void; texto: string }) {
  if (exato) return null;
  return (
    <button type="button" onClick={onGps} className="pill-btn mt-4 w-full justify-center" disabled={buscando}>
      {buscando ? "Buscando a sua localização…" : texto}
    </button>
  );
}

export function ConteudoAeroportos({ lista, exato, buscando, onGps }: Omit<Coord, "lat" | "lon"> & { lista: Aeroporto[] | null }) {
  if (!lista) return <p className="text-sm text-[var(--tinta-2)]">Procurando os aeroportos perto de você…</p>;
  if (!lista.length) return <p className="text-sm text-[var(--tinta-2)]">Não foi possível carregar os aeroportos agora. Tente de novo em instantes.</p>;
  return (
    <>
      <ul className="vg-lista">
        {lista.map((a) => {
          const c = a.metar?.categoria ? CONDICAO[a.metar.categoria] : null;
          const extra = a.metar ? [a.metar.temp != null ? `${Math.round(a.metar.temp)}°C` : null, vento(a.metar)].filter(Boolean).join(", ") : null;
          const codigo = a.iata.toLowerCase();
          return (
            <li key={a.icao} className="vg-item">
              <div className="flex items-start gap-3">
                <span className="vg-sigla">{a.iata}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold leading-tight">{a.nome}</p>
                  <p className="text-sm text-[var(--tinta-2)]">
                    {a.cidade}
                    {a.pais !== "BR" ? ` (${a.pais})` : ""}, a {a.km.toLocaleString("pt-BR")} km
                  </p>
                </div>
              </div>
              {c ? (
                <p className="mt-2 text-sm">
                  <span className={c.ok ? "cc-ok" : "cc-atencao"}>{c.texto}</span> {c.detalhe}
                  {extra && <span className="text-[var(--tinta-2)]"> Agora: {extra}.</span>}
                </p>
              ) : (
                <p className="mt-2 text-sm text-[var(--tinta-2)]">Sem boletim meteorológico do aeroporto neste momento.</p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={`https://www.flightradar24.com/data/airports/${codigo}/departures`} target="_blank" rel="noopener" className="chip">
                  Partidas e atrasos
                </a>
                <a href={`https://www.flightradar24.com/data/airports/${codigo}/arrivals`} target="_blank" rel="noopener" className="chip">
                  Chegadas
                </a>
                <a href={`https://www.google.com/maps/dir/?api=1&destination=${a.lat},${a.lon}`} target="_blank" rel="noopener" className="chip">
                  Como chegar
                </a>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-[var(--tinta-2)]">
        Situação pelo boletim meteorológico oficial de cada aeroporto (METAR), atualizado a cada 10 minutos. Horários, atrasos e cancelamentos de cada voo ficam no painel de partidas e chegadas.
      </p>
      <BotaoGps exato={exato} buscando={buscando} onGps={onGps} texto="Usar a localização exata do meu aparelho" />
    </>
  );
}

export function ConteudoRodoviarias({ lat, lon, exato, buscando, onGps, aberto }: Coord & { aberto: boolean }) {
  const [lista, setLista] = useState<Rodoviaria[] | null>(null);
  useEffect(() => {
    if (!aberto) return;
    let vivo = true;
    setLista(null);
    fetch(`/api/rodoviarias?lat=${lat}&lon=${lon}`)
      .then((r) => r.json())
      .then((d: { rodoviarias: Rodoviaria[] }) => vivo && setLista(d.rodoviarias ?? []))
      .catch(() => vivo && setLista([]));
    return () => {
      vivo = false;
    };
  }, [lat, lon, aberto]);

  const mapa = `https://www.google.com/maps/search/${encodeURIComponent("rodoviária")}/@${lat},${lon},11z`;
  return (
    <>
      {!lista ? (
        <p className="text-sm text-[var(--tinta-2)]">Procurando as rodoviárias perto de você…</p>
      ) : !lista.length ? (
        <p className="text-sm text-[var(--tinta-2)]">
          Não encontramos rodoviárias registradas perto de você agora.{" "}
          <a href={mapa} target="_blank" rel="noopener" className="font-semibold text-[var(--acento)] underline">
            Ver no mapa
          </a>
        </p>
      ) : (
        <ul className="vg-lista">
          {lista.map((r) => (
            <li key={`${r.nome}-${r.lat}`} className="vg-item">
              <p className="font-bold leading-tight">{r.nome}</p>
              <p className="text-sm text-[var(--tinta-2)]">
                {[r.endereco, r.cidade, r.uf].filter(Boolean).join(", ")}
                {r.endereco || r.cidade ? ", " : ""}a {r.km.toLocaleString("pt-BR")} km
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={`https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lon}`} target="_blank" rel="noopener" className="chip">
                  Como chegar
                </a>
                <a href={`https://www.google.com/search?q=${encodeURIComponent(`${r.nome} ${r.cidade ?? ""} horários e passagens`)}`} target="_blank" rel="noopener" className="chip">
                  Horários e passagens
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-xs text-[var(--tinta-2)]">Rodoviárias do OpenStreetMap num raio de 150 km, da mais próxima para a mais distante.</p>
      <BotaoGps exato={exato} buscando={buscando} onGps={onGps} texto="Usar a localização exata do meu aparelho" />
    </>
  );
}
