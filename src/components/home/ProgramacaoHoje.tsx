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
