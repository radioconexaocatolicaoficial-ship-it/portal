"use client";

import { programacaoDeHoje } from "@/lib/programacao";
import { SITE } from "@/lib/site";
import { useRelogio } from "./useRelogio";

const ROTULO = { now: "No ar", past: "Encerrado", "": "Hoje" } as const;

/** Programação do dia (modelo): o programa no ar em destaque, os que já passaram esmaecidos. */
export function ProgramacaoHoje() {
  const agora = useRelogio(30_000);
  const lista = agora ? programacaoDeHoje(agora) : [];

  return (
    <section className="sec sec-alt" id="programacao" aria-labelledby="prog-titulo">
      <div className="max-w-site prog-grid">
        <div>
          <span className="eyebrow">Programação</span>
          <h2 id="prog-titulo">Hoje na Conexão</h2>
          <p className="lead">
            Nos demais horários, <strong>Conexão Musical</strong> com música católica 24 horas. Horário de Brasília.
          </p>
          <div className="participe">
            <h3>Participe da programação</h3>
            <p>Mande seu pedido de oração, sua intenção para o terço ou peça sua música.</p>
            <div className="participe-historia">
              <h4>Como tudo começou</h4>
              <p>
                Em 2000, Aurélio Batista criou um programa de evangelização que foi ao ar aos domingos pela Rádio Conexão FM 98.4.
                Em 2010, a Caminhada da Ressurreição passou a ser transmitida pela internet, e na Caminhada de 2013 ele fez uma
                transmissão experimental com a mesma equipe. Deu certo: em <strong>5 de dezembro de 2013</strong> o sinal entrou no
                ar de vez e nasceu a Rádio Conexão Católica. Meses depois chegaram Gabriela Del Vagem e Roberto Pires para
                fortalecer a equipe. Em 2019, virou empresa jornalística e radiodifusora.
              </p>
            </div>
            <a className="btn btn-gold" href={`${SITE.whatsapp}?text=${encodeURIComponent("Olá, Rádio Conexão Católica! ")}`} target="_blank" rel="noopener">
              Falar no WhatsApp
            </a>
          </div>
        </div>
        <ol className="sched" aria-label="Programas de hoje">
          {lista.map((p) => (
            <li key={p.hora} className={p.estado} aria-current={p.estado === "now" ? "time" : undefined}>
              <time>{p.hora}</time>
              <div>
                <b>{p.nome}</b>
                <small>{p.desc}</small>
              </div>
              <span className="tag">{ROTULO[p.estado]}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
