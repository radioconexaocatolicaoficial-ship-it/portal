"use client";

import { useEffect, useState } from "react";
import { MUSICAL, programaAgora } from "@/lib/programacao";
import { SITE } from "@/lib/site";
import { PauseIcon, PlayIcon } from "../icons";
import { usePlayer } from "../player/PlayerProvider";

const PAGINA_RADIO = "https://radio.conexaocatolica.com";

const REDES = [
  ["Instagram", SITE.social.instagram, "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM17.5 6.5h.01"],
  ["YouTube", SITE.social.youtube, "M3 7.5a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3ZM10 9v6l5-3Z"],
  ["Facebook", SITE.social.facebook, "M14 8h2.5V4.5H14A3.5 3.5 0 0 0 10.5 8v2.5H8V14h2.5v6.5H14V14h2.5l.5-3.5h-3V8Z"],
  ["TikTok", SITE.social.tiktok, "M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.5 2.5 4.5 5 4.5"],
  ["X", SITE.social.x, "M4 4l11.7 16H20L8.3 4ZM20 4l-6.6 7.5M4 20l6.6-7.5"],
];

/** Banner da rádio ao vivo: logo e redes à esquerda; play grande, programa no ar e música tocando à direita. */
/** `larguraTotal`: o fundo ocupa a tela toda e o conteúdo fica na largura do site (como no site da rádio). */
export function RadioAoVivo({ className = "", larguraTotal = false }: { className?: string; larguraTotal?: boolean }) {
  const { toggle, isPlaying, isCurrent, status, live, nowPlaying } = usePlayer();
  const [programa, setPrograma] = useState<{ nome: string; desc: string }>(MUSICAL);
  useEffect(() => {
    const ler = () => setPrograma(programaAgora(new Date()));
    ler();
    const t = setInterval(ler, 60_000);
    return () => clearInterval(t);
  }, []);
  const tocando = isPlaying(live);
  const carregando = isCurrent(live) && status === "loading";

  return (
    <section aria-label="Rádio Conexão Católica ao vivo" className={`radio-aovivo ${larguraTotal ? "radio-aovivo-total" : ""} ${className}`}>
      <img src="/destaques/radio-igreja.webp" alt="" loading="lazy" className="radio-aovivo-fundo" />
      <div className={`radio-aovivo-grade ${larguraTotal ? "max-w-site" : ""}`}>
        <div className="flex flex-col items-center text-center md:items-start md:text-left">
          <img src="/destaques/radio-logo.png" alt="Rádio Conexão Católica" loading="lazy" className="w-60 max-w-full md:w-72" />
          <p className="mt-3 text-lg font-bold text-[#123c9c]">A sintonia de vida no ar</p>
          <p className="mt-1 text-[var(--tinta-2)]">Web rádio católica 24 horas, desde 5 de dezembro de 2013.</p>
          <div className="mt-5 flex items-center gap-2 border-l-2 border-[var(--ouro)] pl-3">
            <span className="text-sm font-bold text-[#123c9c]">Siga nas redes</span>
            {REDES.map(([nome, href, d]) => (
              <a key={nome} href={href} target="_blank" rel="noopener" aria-label={nome} className="grid size-9 place-items-center rounded-full text-[#123c9c] hover:bg-white/70">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={d} />
                </svg>
              </a>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <button type="button" onClick={() => toggle(live)} className="radio-aovivo-play" aria-pressed={tocando} aria-label={tocando ? "Pausar a rádio" : "Ouvir a rádio ao vivo"}>
            {carregando ? <span className="spinner" /> : tocando ? <PauseIcon className="size-14" /> : <PlayIcon className="ml-2 size-16" />}
          </button>
          <div className="min-w-0 text-center sm:text-left">
            <p className="flex items-center justify-center gap-2 text-lg text-[#123c9c] sm:justify-start">
              <span className={`radio-flutuante-ondas ${tocando ? "tocando" : ""}`} aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
              você está ouvindo agora ao vivo
            </p>
            <p className="mt-1 text-xl font-light uppercase tracking-wide text-[#d9a400]">Programa</p>
            <h2 className="text-[2.1rem] font-black leading-[1.05] text-[#123c9c] sm:text-[2.7rem]">{programa.nome}</h2>
            <div className="mt-3 flex items-center gap-3">
              <span className="h-0.5 flex-1 bg-[#123c9c]" />
              <span className="flex items-center gap-1.5 rounded-md bg-[#d61f1f] px-2.5 py-1 text-sm font-black text-white">
                <span className="size-2 animate-pulse rounded-full bg-white" aria-hidden="true" /> Ao vivo
              </span>
              <span className="h-0.5 flex-1 bg-[#123c9c]" />
            </div>
            <p className="mt-3 text-sm text-[var(--tinta-2)]" aria-live="polite">
              {nowPlaying ? (
                <>
                  Tocando agora: <strong className="text-[var(--tinta)]">{nowPlaying.title}</strong>
                  {nowPlaying.artist && nowPlaying.artist !== "Conexão Católica" ? `, ${nowPlaying.artist}` : ""}
                </>
              ) : (
                programa.desc
              )}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-black text-[#123c9c] sm:justify-start">
              <a href={`${PAGINA_RADIO}/#pedidos`} className="flex items-center gap-1.5 hover:underline">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3" />
                </svg>
                PARTICIPE
              </a>
              <a href={`${SITE.whatsapp}?text=${encodeURIComponent("Olá, Rádio Conexão Católica! ")}`} target="_blank" rel="noopener" className="flex items-center gap-1.5 hover:underline">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1Z" />
                </svg>
                ENVIE SUA MENSAGEM
              </a>
              <a href={SITE.app} target="_blank" rel="noopener" className="flex items-center gap-1.5 hover:underline">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2" />
                </svg>
                BAIXE O APP
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
