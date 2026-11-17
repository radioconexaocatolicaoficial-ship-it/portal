"use client";

import { useEffect, useRef, useState } from "react";
import { RedesRodape } from "../RedesFaixa";
import { useRadioRodape } from "./useRadioRodape";

export type GrupoLinks = { titulo: string; links: { nome: string; href: string }[] };

type Props = {
  grupos: GrupoLinks[];
  logo: string;
  mascotes: [string, string];
  site: { nome: string; url: string; email: string; whatsapp: string; whatsappTexto: string; app: string; radio: string };
  /** Espaço extra no fim, para a barra de navegação fixa do celular (só no portal). */
  comBarraInferior?: boolean;
};

const BARRAS = 64;
// Alturas fixas (sem Math.random) para o servidor e o navegador desenharem igual.
const ALTURAS = Array.from({ length: BARRAS }, (_, i) => 28 + Math.round(((Math.sin(i * 1.7) + Math.sin(i * 0.53) + 2) / 4) * 72));

function Equalizador({ tocando }: { tocando: boolean }) {
  return (
    <div className="rf-eq" data-tocando={tocando || undefined} aria-hidden="true">
      {ALTURAS.map((h, i) => (
        <span key={i} style={{ height: `${h}%`, animationDelay: `${-((i * 137) % 1100)}ms`, animationDuration: `${700 + ((i * 53) % 600)}ms` }} />
      ))}
    </div>
  );
}

function Icone({ d, className = "size-5" }: { d: string; className?: string }) {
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
  app: "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2M12 8v6M9.5 11.5 12 14l2.5-2.5",
  topo: "M12 19V5M5 12l7-7 7 7",
  seta: "m6 9 6 6 6-6",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3",
  agenda: "M4 6h16v14H4zM4 10h16M9 3v4M15 3v4",
  ok: "m5 12 5 5 9-10",
};

function Aviso({ texto }: { texto: string }) {
  return (
    <p className="rf-aviso" role="status" aria-live="polite" data-visivel={texto ? true : undefined}>
      {texto}
    </p>
  );
}

function Grupo({ grupo, aberto, alternar }: { grupo: GrupoLinks; aberto: boolean; alternar: () => void }) {
  const id = `rf-grupo-${grupo.titulo.normalize("NFD").replace(/[^\w]/g, "").toLowerCase()}`;
  return (
    <div className="rf-grupo" data-aberto={aberto || undefined}>
      <h2>
        <button type="button" className="rf-grupo-btn" aria-expanded={aberto} aria-controls={id} onClick={alternar}>
          {grupo.titulo}
          <Icone d={ICONES.seta} className="rf-grupo-seta size-5" />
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

export function RodapeVivo({ grupos, logo, mascotes, site, comBarraInferior = false }: Props) {
  const radio = useRadioRodape();
  const [aviso, setAviso] = useState("");
  const [aberto, setAberto] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const avisar = (t: string) => {
    setAviso(t);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAviso(""), 2600);
  };
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copiarEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      avisar("E-mail copiado");
    } catch {
      avisar(site.email);
    }
  };

  const compartilhar = async () => {
    const dados = { title: site.nome, text: "Ouça a Rádio Conexão Católica e acompanhe as notícias da Igreja", url: site.url };
    if (navigator.share) {
      try {
        await navigator.share(dados);
      } catch {
        /* o visitante fechou o menu de compartilhar */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(site.url);
      avisar("Link copiado para compartilhar");
    } catch {
      avisar(site.url);
    }
  };

  const voltarAoTopo = () => {
    const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: suave ? "smooth" : "auto" });
  };

  const pedido = `${site.whatsapp}?text=${encodeURIComponent("Olá, Rádio Conexão Católica! Quero pedir uma música: ")}`;

  return (
    <footer className={`rf ${comBarraInferior ? "rf-com-barra" : ""}`}>
      <Equalizador tocando={radio.tocando} />
      <RedesRodape />

      <div className="rf-corpo max-w-site">
        {/* No ar agora: o rodapé também é um player */}
        <section className="rf-noar" aria-labelledby="rf-noar-titulo" data-tocando={radio.tocando || undefined}>
          <button type="button" onClick={radio.alternar} className="rf-noar-play" aria-pressed={radio.tocando} aria-label={radio.tocando ? "Pausar a rádio" : "Ouvir a rádio ao vivo"}>
            {radio.carregando ? (
              <span className="rf-girando" />
            ) : radio.tocando ? (
              <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden="true">
                <path d="M7 4h3.5v16H7zM13.5 4H17v16h-3.5z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="ml-1 size-8" fill="currentColor" aria-hidden="true">
                <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.04-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
              </svg>
            )}
          </button>
          <div className="min-w-0">
            <p className="rf-noar-selo">
              <span className="rf-ponto" aria-hidden="true" /> {radio.tocando ? "Você está ouvindo" : "No ar agora"}
            </p>
            <h2 id="rf-noar-titulo" className="rf-noar-programa">
              {radio.programa.nome}
            </h2>
            <p className="rf-noar-musica" aria-live="polite">
              {radio.musica ? (
                <>
                  <strong>{radio.musica.titulo}</strong>
                  {radio.musica.artista ? ` · ${radio.musica.artista}` : ""}
                </>
              ) : (
                radio.programa.desc
              )}
            </p>
            {radio.ouvintes > 0 && (
              <p className="rf-noar-ouvintes">
                {radio.ouvintes} {radio.ouvintes === 1 ? "pessoa ouvindo" : "pessoas ouvindo"} com você
              </p>
            )}
          </div>
          <div className="rf-noar-links">
            <a href={pedido} target="_blank" rel="noopener">
              <Icone d={ICONES.mic} className="size-4" /> Pedir música
            </a>
            <a href={`${site.radio}/#programacao`}>
              <Icone d={ICONES.agenda} className="size-4" /> Programação
            </a>
          </div>
        </section>

        {/* Ações de um toque, do tamanho do polegar no celular */}
        <ul className="rf-acoes" aria-label="Fale com a rádio">
          <li>
            <a href={site.whatsapp} target="_blank" rel="noopener" className="rf-acao rf-acao-zap">
              <Icone d={ICONES.zap} className="size-6" />
              <span>
                WhatsApp
                <small>{site.whatsappTexto}</small>
              </span>
            </a>
          </li>
          <li>
            <button type="button" onClick={copiarEmail} className="rf-acao">
              <Icone d={ICONES.email} className="size-6" />
              <span>
                E-mail
                <small>Toque para copiar</small>
              </span>
            </button>
          </li>
          <li>
            <button type="button" onClick={compartilhar} className="rf-acao">
              <Icone d={ICONES.partilhar} className="size-6" />
              <span>
                Compartilhar
                <small>Envie a um amigo</small>
              </span>
            </button>
          </li>
          <li>
            <a href={site.app} target="_blank" rel="noopener" className="rf-acao rf-acao-app">
              <Icone d={ICONES.app} className="size-6" />
              <span>
                Baixar o app
                <small>Grátis no Android</small>
              </span>
            </a>
          </li>
        </ul>

        <div className="rf-marca">
          <span className="rf-logo">
            <img src={logo} alt="Rádio Conexão Católica" loading="lazy" />
          </span>
          <p>A sintonia de vida no ar. Música, oração, notícias da Igreja e a Palavra de Deus, 24 horas por dia, desde 2013.</p>
          <div className="rf-mascotes">
            <img src={mascotes[0]} alt="Mascote da Rádio Conexão Católica com fone de ouvido" loading="lazy" />
            <img src={mascotes[1]} alt="Mascote da Rádio Conexão Católica sorrindo" loading="lazy" />
            <span>Estamos com você em cada momento do dia.</span>
          </div>
        </div>

        <nav className="rf-grupos" aria-label="Mapa do site">
          {grupos.map((g) => (
            <Grupo key={g.titulo} grupo={g} aberto={aberto === g.titulo} alternar={() => setAberto((a) => (a === g.titulo ? null : g.titulo))} />
          ))}
        </nav>
      </div>

      <div className="rf-base">
        <div className="rf-base-inner max-w-site">
          <p>© conexaocatolica.com. Todos os direitos reservados.</p>
          <p>
            Desenvolvido por{" "}
            <a href="https://mktcenter.com.br" target="_blank" rel="noopener">
              Mktcenter Marketing Digital
            </a>
          </p>
          <button type="button" onClick={voltarAoTopo} className="rf-topo">
            <Icone d={ICONES.topo} className="size-4" /> Voltar ao topo
          </button>
        </div>
      </div>

      <Aviso texto={aviso} />
    </footer>
  );
}
