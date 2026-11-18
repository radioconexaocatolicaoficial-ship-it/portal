"use client";

import { useEffect, useState } from "react";
import type { DioceseDestaque } from "@/lib/dioceses-destaque";

const distTexto = (d: number) => (d < 1 ? `${Math.round(d * 1000)} m` : `${Math.round(d).toLocaleString("pt-BR")} km`);

function Card({ d, rotulo, cor }: { d: DioceseDestaque; rotulo: string; cor: string }) {
  return (
    <li className="mi-catedral-card">
      <div className="mi-catedral-card-header" style={{ background: cor }}>
        <svg viewBox="0 0 24 24" className="mi-catedral-card-icone" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 21h18M6 21V10M18 21V10M12 3l9 7H3l9-7ZM12 3v4M10 7h4" />
        </svg>
        <div>
          <p className="mi-catedral-card-diocese">{rotulo}</p>
          <h3 className="mi-catedral-card-nome">{d.catedral}</h3>
          <p className="mi-catedral-card-ende">{[d.nome, d.endereco].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      <div className="mi-catedral-card-corpo">
        {d.km !== null && <p className="mi-catedral-card-dist">{distTexto(d.km)} de você</p>}
        {d.horarios.length > 0 ? (
          <ul className="mi-catedral-card-horas">
            {d.horarios.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        ) : (
          <p className="mi-catedral-card-conf">Os horários das missas da catedral estão no site da diocese.</p>
        )}
        {d.confissoes && (
          <p className="mi-catedral-card-conf">
            <span className="font-semibold">Confissões:</span> {d.confissoes}
          </p>
        )}
        {d.horarios.length === 0 && d.site && (
          <a href={d.site} target="_blank" rel="noopener" className="pill-btn mi-catedral-card-cta">
            Site da diocese
          </a>
        )}
      </div>
    </li>
  );
}

/** Esquerda: a diocese da cidade do aparelho. Direita: a diocese mais próxima depois dela. */
export function DiocesesDestaque({ inicial }: { inicial: DioceseDestaque[] }) {
  const [dioceses, setDioceses] = useState(inicial);
  const [cidade, setCidade] = useState<string | null>(null);

  useEffect(() => {
    if (!("geolocation" in navigator)) return;
    let vivo = true;
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const { latitude: lat, longitude: lon } = coords;
          const c = (await (await fetch(`/api/cidade?lat=${lat}&lon=${lon}`)).json()) as { cidade: string | null; uf: string | null };
          const q = new URLSearchParams({ lat: String(lat), lon: String(lon), ...(c.cidade ? { cidade: c.cidade } : {}), ...(c.uf ? { uf: c.uf } : {}) });
          const r = (await (await fetch(`/api/dioceses-destaque?${q}`)).json()) as { dioceses?: DioceseDestaque[] };
          if (vivo && r.dioceses?.length) {
            setDioceses(r.dioceses);
            setCidade(c.cidade);
          }
        } catch {
          /* fica com as dioceses padrão */
        }
      },
      () => {},
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 },
    );
    return () => {
      vivo = false;
    };
  }, []);

  // Sem a localização, mostra as duas dioceses que o portal acompanha.
  const rotulos = cidade ? [`Diocese de ${cidade}`, "Diocese mais próxima"] : ["Casa da Rádio Conexão Católica", "Litoral paulista"];

  return (
    <ul className="mi-catedrais-grade">
      {dioceses.slice(0, 2).map((d, i) => (
        <Card key={d.id} d={i === 0 ? { ...d, km: null } : d} rotulo={rotulos[i]} cor={i === 0 ? "#0b2668" : "#1a3a6b"} />
      ))}
    </ul>
  );
}
