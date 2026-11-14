"use client";

import { useEffect, useState } from "react";

/** Códigos de tempo da Open-Meteo (WMO) em português. */
function describe(code: number) {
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

/** Temperatura agora, pela Open-Meteo (gratuita, sem chave). */
export function Weather({ lat, lon, place }: { lat: number; lon: number; place: string }) {
  const [now, setNow] = useState<{ t: number; code: number; max: number; min: number } | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=America%2FSao_Paulo&forecast_days=1`,
    )
      .then((r) => r.json())
      .then((d) => {
        if (alive && d?.current)
          setNow({ t: d.current.temperature_2m, code: d.current.weather_code, max: d.daily.temperature_2m_max[0], min: d.daily.temperature_2m_min[0] });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [lat, lon]);

  return (
    <a href={`https://www.google.com/search?q=${encodeURIComponent(`previsão do tempo ${place}`)}`} target="_blank" rel="noopener" className="praca-card">
      <p className="praca-label">Tempo em {place}</p>
      {now ? (
        <>
          <p className="headline text-3xl font-extrabold">{Math.round(now.t)}°C</p>
          <p className="text-sm text-[var(--tinta-2)]">
            {describe(now.code)}, máx. {Math.round(now.max)}° e mín. {Math.round(now.min)}°
          </p>
        </>
      ) : (
        <p className="text-sm text-[var(--tinta-2)]">Ver a previsão do tempo</p>
      )}
    </a>
  );
}
