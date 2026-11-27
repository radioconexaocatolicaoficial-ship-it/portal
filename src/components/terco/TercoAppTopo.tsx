"use client";

import { useEffect, useState } from "react";

const NOMES: Record<string, string> = { gozosos: "Mistérios Gozosos", luminosos: "Mistérios Luminosos", dolorosos: "Mistérios Dolorosos", gloriosos: "Mistérios Gloriosos" };
const FRASES: Record<string, string> = {
  gozosos: "Com Maria, contemplamos a alegria da Encarnação.",
  luminosos: "Com Maria, contemplamos Jesus, luz do mundo.",
  dolorosos: "Com Maria, ficamos aos pés da Cruz.",
  gloriosos: "Com Maria, contemplamos a vitória da Ressurreição.",
  misericordia: "Pela sua dolorosa Paixão, tende misericórdia de nós e do mundo inteiro.",
};

/** Topo da tela do terço no app: os mistérios que estão sendo rezados, sob um céu estrelado mariano. */
export function TercoAppTopo() {
  const [chave, setChave] = useState<string | null>(null);
  useEffect(() => {
    const ouvir = (e: Event) => {
      const d = (e as CustomEvent<{ tipo: string; conjunto: string }>).detail;
      setChave(d.tipo === "misericordia" ? "misericordia" : d.conjunto);
    };
    addEventListener("cc:terco", ouvir);
    return () => removeEventListener("cc:terco", ouvir);
  }, []);
  const titulo = chave === "misericordia" ? "Terço da Misericórdia" : chave ? NOMES[chave] : "Santo Terço";
  return (
    <header className="ta-topo">
      <div className="ta-ceu" aria-hidden="true" />
      <p className="ta-sobre">Terço digital</p>
      <h1>{titulo}</h1>
      <p className="ta-frase">{chave ? FRASES[chave] : "Reze conta por conta, com Nossa Senhora."}</p>
    </header>
  );
}
