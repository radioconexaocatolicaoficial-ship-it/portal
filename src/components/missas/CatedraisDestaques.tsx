"use client";

import { useEffect, useState } from "react";

export type DadosCatedral = {
  nome: string;
  diocese: string;
  endereco: string;
  confissoes?: string;
  horarios: string[];
  cor: string;
  lat: number;
  lon: number;
};

function km(lat1: number, lon1: number, lat2: number, lon2: number) {
  const r = Math.PI / 180;
  const h =
    Math.sin(((lat2 - lat1) * r) / 2) ** 2 +
    Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

function CardCatedral({ c, destaque }: { c: DadosCatedral & { distKm?: number }; destaque: string }) {
  return (
    <li className="mi-catedral-card">
      <div className="mi-catedral-card-header" style={{ background: c.cor }}>
        <svg
          viewBox="0 0 24 24"
          className="mi-catedral-card-icone"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 21h18M6 21V10M18 21V10M12 3l9 7H3l9-7ZM12 3v4M10 7h4" />
        </svg>
        <div>
          <p className="mi-catedral-card-diocese">{destaque}</p>
          <h3 className="mi-catedral-card-nome">{c.nome}</h3>
          <p className="mi-catedral-card-ende">{c.endereco}</p>
        </div>
      </div>
      <div className="mi-catedral-card-corpo">
        <ul className="mi-catedral-card-horas">
          {c.horarios.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
        {c.confissoes && (
          <p className="mi-catedral-card-conf">
            <span className="font-semibold">Confissões:</span> {c.confissoes}
          </p>
        )}
        {c.distKm !== undefined && (
          <p className="mi-catedral-card-dist">
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 2a7 7 0 0 1 7 7c0 4.9-7 13-7 13S5 13.9 5 9a7 7 0 0 1 7-7ZM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
            </svg>
            {c.distKm < 1 ? `${Math.round(c.distKm * 1000)} m` : `${c.distKm.toFixed(1).replace(".", ",")} km`} de você
          </p>
        )}
      </div>
    </li>
  );
}

export function CatedraisDestaques({ catedrais }: { catedrais: DadosCatedral[] }) {
  const [ordenadas, setOrdenadas] = useState(catedrais);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const { latitude: lat, longitude: lon } = coords;
        const comDist = catedrais.map((c) => ({ ...c, distKm: km(lat, lon, c.lat, c.lon) }));
        comDist.sort((a, b) => a.distKm - b.distKm);
        setOrdenadas(comDist);
      },
      () => {},
      { maximumAge: 300_000, timeout: 8000 },
    );
  }, [catedrais]);

  const destaques = ["Catedral mais perto de você", "Segunda catedral mais próxima"];

  return (
    <ul className="mi-catedrais-grade">
      {ordenadas.map((c, i) => (
        <CardCatedral key={c.nome} c={c as DadosCatedral & { distKm?: number }} destaque={destaques[i] ?? c.diocese} />
      ))}
    </ul>
  );
}
