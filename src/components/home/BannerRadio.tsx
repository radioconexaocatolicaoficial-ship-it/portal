"use client";

import Image from "next/image";
import { Poppins } from "next/font/google";
import { useState } from "react";
import { SITE } from "@/lib/site";
import { pedirInstalacao, useAppInstalado } from "../app/instalar";
import { usePlayer } from "../player/PlayerProvider";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "700", "900"], display: "swap" });

/** Faixa da rádio no estilo do site radioconexaocatolica.com.br: Basílica de São Pedro ao fundo, logo, slogan e botões. */
export function BannerRadio() {
  const { toggle, isPlaying, isCurrent, status, live } = usePlayer();
  const tocando = isPlaying(live);
  const carregando = isCurrent(live) && status === "loading";
  const [dica, setDica] = useState("");

  const instalado = useAppInstalado();
  // Botão INSTALAR do portal: instala com um toque quando o navegador permite; senão, abre o guia do aparelho.
  // Com o app já instalado, o link abre a rádio (/app). Sem JavaScript, o link leva ao app.
  const baixarApp = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (instalado) return;
    e.preventDefault();
    if ((await pedirInstalacao()) === "instalando") setDica("Instalando o app…");
  };

  return (
    <section className={`banner-radio ${poppins.className}`} aria-labelledby="banner-radio-titulo">
      <div className="banner-radio-fundo" aria-hidden="true" />
      <div className="banner-radio-in">
        <Image className="banner-radio-logo" src="/modelo/logo.webp" alt="Rádio Conexão Católica" width={367} height={128} />
        <div className="banner-radio-txt">
          <p className="banner-radio-selo">Web Rádio Católica</p>
          <h2 id="banner-radio-titulo">a sintonia de vida no ar</h2>
          <p className="banner-radio-sub">Levando a Boa Nova para todos os cantos.</p>
          <div className="banner-radio-ctas">
            <button type="button" className="banner-radio-btn vidro" onClick={() => toggle(live)} aria-pressed={tocando}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {tocando ? <path d="M8 5v14M16 5v14" /> : <polygon points="6 3 20 12 6 21 6 3" />}
              </svg>
              {carregando ? "Conectando…" : tocando ? "Pausar" : "Ouvir ao Vivo"}
            </button>
            <a className="banner-radio-btn ouro" href={SITE.app} onClick={baixarApp}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="6" y="2" width="12" height="20" rx="2.5" />
                <path d="M11 18h2" />
              </svg>
              {instalado ? "Abrir a rádio" : "Baixe nosso app"}
            </a>
          </div>
          {dica && (
            <p className="banner-radio-dica" role="status">
              {dica}
            </p>
          )}
        </div>
      </div>
      <a
        className="banner-radio-credito"
        href="https://commons.wikimedia.org/wiki/File:Basilica_di_San_Pietro_in_Vaticano_September_2015-1a.jpg"
        target="_blank"
        rel="noopener"
      >
        Foto: Alvesgaspar, CC BY-SA 4.0
      </a>
    </section>
  );
}
