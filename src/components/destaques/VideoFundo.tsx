"use client";

import { useEffect, useState } from "react";
import { useTerceiros } from "@/lib/consentimento";

/** Vídeo do YouTube sem som e em repetição, cobrindo o banner inteiro como plano de fundo. */
export function VideoFundo({ id, capa }: { id: string; capa?: string | null }) {
  const [ligado, setLigado] = useState(false);
  const aceito = useTerceiros();
  useEffect(() => {
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const economia = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!reduzir && !economia) setLigado(true);
  }, []);
  return (
    <div className="video-fundo absolute inset-0" aria-hidden="true">
      <img src={capa ?? `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover" />
      {ligado && aceito && (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&rel=0&playsinline=1&modestbranding=1&disablekb=1&iv_load_policy=3`}
          title=""
          tabIndex={-1}
          allow="autoplay; encrypted-media"
          className="border-0"
        />
      )}
    </div>
  );
}
