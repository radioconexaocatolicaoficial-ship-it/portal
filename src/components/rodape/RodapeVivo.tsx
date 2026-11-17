"use client";

import { useEffect, useRef, useState } from "react";
import { RedesRodape } from "../RedesFaixa";
import { useRadioRodape } from "./useRadioRodape";

export type GrupoLinks = { titulo: string; links: { nome: string; href: string }[] };

type Props = {
  grupos: GrupoLinks[];
  logo: string;
  site: { nome: string; url: string; email: string; whatsapp: string; app: string; radio: string };
  /** Espaço extra no fim, para a barra de navegação fixa do celular (só no portal). */
  comBarraInferior?: boolean;
};

function Icone({ d, className = "size-[1.1rem]" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const ICONES = {
  zap: "M4 20l1.3-3.9A8 8 0 1 1 8 19.1Z",
  email: "M3 6h18v12H3zM3 7l9 6 9-6",
  partilhar: "M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6",
  app: "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2",
  topo: "M12 19V5M5 12l7-7 7 7",
  seta: "m6 9 6 6 6-6",
};

function Grupo({ grupo, aberto, alternar }: { grupo: GrupoLinks; aberto: boolean; alternar: () => void }) {
  const id = `rf-grupo-${grupo.titulo.normalize("NFD").replace(/[^\w]/g, "").toLowerCase()}`;
  return (
    <div className="rf-grupo" data-aberto={aberto || undefined}>
      <h2>
        <button type="button" className="rf-grupo-btn" aria-expanded={aberto} aria-controls={id} onClick={alternar}>
          {grupo.titulo}
          <Icone d={ICONES.seta} className="rf-grupo-seta size-4" />
        </button>
      </h2>
      <ul id={id} className="rf-grupo-lista">
        {grupo.links.map((l) => (
          <li key={l.href}>
            <a href={l.href}>{l.nome}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RodapeVivo({ grupos, logo, site, comBarraInferior = false }: Props) {
  const radio = useRadioRodape();
  const [aviso, setAviso] = useState("");
  const [aberto, setAberto] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const avisar = (t: string) => {
    setAviso(t);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAviso(""), 2600);
  };
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copiarEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      avisar("E-mail copiado");
    } catch {
      avisar(site.email);
    }
  };

  const compartilhar = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: site.nome, text: "Ouça a Rádio Conexão Católica e acompanhe as notícias da Igreja", url: site.url });
      } catch {
        /* o visitante fechou o menu de compartilhar */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(site.url);
      avisar("Link copiado");
    } catch {
      avisar(site.url);
    }
  };

  const voltarAoTopo = () => {
    const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: suave ? "smooth" : "auto" });
  };

  return (
    <footer className={`rf ${comBarraInferior ? "rf-com-barra" : ""}`}>
      <RedesRodape />

      <div className="rf-corpo max-w-site">
        <div className="rf-marca">
          <img src={logo} alt="Rádio Conexão Católica" loading="lazy" className="rf-logo" />
          <p>Música, oração e notícias da Igreja, 24 horas por dia.</p>
          <ul className="rf-acoes" aria-label="Fale com a rádio">
            <li>
              <a href={site.whatsapp} target="_blank" rel="noopener" className="rf-acao" aria-label="Conversar pelo WhatsApp" title="WhatsApp">
                <Icone d={ICONES.zap} />
              </a>
            </li>
            <li>
              <button type="button" onClick={copiarEmail} className="rf-acao" aria-label={`Copiar o e-mail ${site.email}`} title="Copiar e-mail">
                <Icone d={ICONES.email} />
              </button>
            </li>
            <li>
              <button type="button" onClick={compartilhar} className="rf-acao" aria-label="Compartilhar" title="Compartilhar">
                <Icone d={ICONES.partilhar} />
              </button>
            </li>
            <li>
              <a href={site.app} target="_blank" rel="noopener" className="rf-acao" aria-label="Baixar o app para Android" title="App para Android">
                <Icone d={ICONES.app} />
              </a>
            </li>
          </ul>
        </div>

        <nav className="rf-grupos" aria-label="Mapa do site">
          {grupos.map((g) => (
            <Grupo key={g.titulo} grupo={g} aberto={aberto === g.titulo} alternar={() => setAberto((a) => (a === g.titulo ? null : g.titulo))} />
          ))}
        </nav>
      </div>

      <div className="rf-base">
        <div className="rf-base-inner max-w-site">
          {/* Linha de status: o que está no ar agora, com um play discreto */}
          <div className="rf-status" data-tocando={radio.tocando || undefined}>
            <button type="button" onClick={radio.alternar} className="rf-status-play" aria-pressed={radio.tocando} aria-label={radio.tocando ? "Pausar a rádio" : "Ouvir a rádio ao vivo"}>
              <span className="rf-barras" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </button>
            <p aria-live="polite">
              <span className="rf-status-rotulo">{radio.tocando ? "Tocando" : "No ar"}</span> {radio.programa.nome}
              {radio.musica && <span className="rf-status-musica"> · {radio.musica.titulo}</span>}
            </p>
          </div>
          <p className="rf-legal">
            © conexaocatolica.com. Todos os direitos reservados · Desenvolvido por{" "}
            <a href="https://mktcenter.com.br" target="_blank" rel="noopener">
              Mktcenter Marketing Digital
            </a>
          </p>
          <button type="button" onClick={voltarAoTopo} className="rf-topo" aria-label="Voltar ao topo da página">
            <Icone d={ICONES.topo} className="size-4" /> Topo
          </button>
        </div>
      </div>

      <p className="rf-aviso" role="status" aria-live="polite" data-visivel={aviso ? true : undefined}>
        {aviso}
      </p>
    </footer>
  );
}
