"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePlayer } from "@/components/player/PlayerProvider";

type Sugestao = { saudacao: string; texto: string; href: string; acao: string };

/** O que sugerir pela hora do dia em São Paulo. */
function sugestaoDaHora(h: number, dow: number): Sugestao {
  if (h >= 5 && h < 12) return { saudacao: "Bom dia!", texto: "Comece o dia com a Palavra: as leituras da missa de hoje.", href: "/liturgia", acao: "Ler a liturgia" };
  if (h >= 12 && h < 15) return { saudacao: "Boa tarde!", texto: "Uma pausa para rezar: o Ângelus e o terço com os mistérios de hoje.", href: "/terco", acao: "Rezar o terço" };
  if (h === 15) return { saudacao: "Boa tarde!", texto: "É a Hora da Misericórdia: reze o Terço da Misericórdia.", href: "/terco", acao: "Rezar agora" };
  if (h >= 16 && h < 19) return { saudacao: "Boa tarde!", texto: dow === 0 ? "Fim de domingo: reze o terço em família." : "Ao entardecer, o terço em família: reze junto com a rádio.", href: "/terco", acao: "Rezar o terço" };
  return { saudacao: "Boa noite!", texto: "Termine o dia em oração: o louvor da noite está no ar.", href: "#", acao: "Ouvir a rádio" };
}

const ATALHOS: { href: string; nome: string; icone: string; cor: string }[] = [
  { href: "/terco", nome: "Terço", cor: "#c98a00", icone: "M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM6 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm12 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM12 11v6M9.5 14h5M12 17v4" },
  { href: "/liturgia", nome: "Liturgia", cor: "#1aa65a", icone: "M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4zM8 8h6M8 12h6" },
  { href: "/biblia/app", nome: "Bíblia", cor: "#8a5a2b", icone: "M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11M11.5 7v6M9 9.5h5" },
  { href: "/missas", nome: "Missas", cor: "#e2463b", icone: "M12 2v6M9 5h6M5 22V12l7-4 7 4v10M10 22v-5h4v5" },
  { href: "/eventos", nome: "Eventos", cor: "#0b8fa3", icone: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" },
  { href: "/musicos", nome: "Músicas", cor: "#f5a400", icone: "M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" },
  { href: "/conexaosaopaulo", nome: "Notícias", cor: "#1b5fd1", icone: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5" },
];

/**
 * Central do celular, logo depois do topo: saudação pela hora do dia com uma sugestão de oração,
 * o botão grande da rádio ao vivo e os atalhos do portal. Só aparece no celular (o CSS esconde no computador).
 */
export function AtalhosCelular() {
  const [sugestao, setSugestao] = useState<Sugestao | null>(null);
  const { toggle, isPlaying, live } = usePlayer();
  const tocando = isPlaying(live);

  useEffect(() => {
    const ler = () => {
      const sp = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
      setSugestao(sugestaoDaHora(sp.getHours(), sp.getDay()));
    };
    const id = requestAnimationFrame(ler);
    const t = setInterval(ler, 5 * 60_000);
    return () => {
      cancelAnimationFrame(id);
      clearInterval(t);
    };
  }, []);

  return (
    <section className="cel-central" aria-label="Atalhos do portal">
      {sugestao && (
        <div className="cel-sugestao">
          <div>
            <b>{sugestao.saudacao}</b>
            <p>{sugestao.texto}</p>
          </div>
          {sugestao.href === "#" ? (
            <button type="button" className="cel-sug-btn" onClick={() => toggle(live)}>
              {tocando ? "Pausar" : sugestao.acao}
            </button>
          ) : (
            <Link href={sugestao.href} className="cel-sug-btn">
              {sugestao.acao}
            </Link>
          )}
        </div>
      )}
      <ul className="cel-atalhos">
        <li>
          <button type="button" className={`cel-atalho cel-atalho-vivo${tocando ? " tocando" : ""}`} onClick={() => toggle(live)} aria-pressed={tocando}>
            <span className="cel-ic" style={{ background: "#c42f26" }} aria-hidden="true">
              {tocando ? (
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </span>
            {tocando ? "No ar" : "Ao vivo"}
          </button>
        </li>
        {ATALHOS.map((a) => (
          <li key={a.href}>
            <Link href={a.href} className="cel-atalho">
              <span className="cel-ic" style={{ background: a.cor }} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={a.icone} />
                </svg>
              </span>
              {a.nome}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
