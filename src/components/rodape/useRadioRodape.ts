"use client";

import { useEffect, useState } from "react";
import { MUSICAL, programaAgora } from "@/lib/programacao";
import { usePlayer } from "../player/PlayerProvider";

/** O que o rodapé precisa saber da rádio, no formato do player do portal. */
export function useRadioRodape() {
  const { toggle, isPlaying, isCurrent, status, live, nowPlaying } = usePlayer();
  const [programa, setPrograma] = useState<{ nome: string; desc: string }>(MUSICAL);
  useEffect(() => {
    const ler = () => setPrograma(programaAgora(new Date()));
    ler();
    const t = setInterval(ler, 60_000);
    return () => clearInterval(t);
  }, []);
  return {
    tocando: isPlaying(live),
    carregando: isCurrent(live) && status === "loading",
    alternar: () => toggle(live),
    musica: nowPlaying ? { titulo: nowPlaying.title, artista: nowPlaying.artist === "Conexão Católica" ? "" : nowPlaying.artist } : null,
    ouvintes: nowPlaying?.listeners ?? 0,
    programa,
  };
}
