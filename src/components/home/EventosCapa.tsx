"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { baixarIcs, CAMINHADA_INICIO, CAMINHADA_SITE, icsCaminhada } from "@/lib/caminhada";
import { useRelogio } from "./useRelogio";

export type EventoItem = { key: string; href: string; externo: boolean; d: string; who: string; title: string; when: string };

const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const pad = (n: number) => String(n).padStart(2, "0");
const hojeIso = (agora: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(agora);

/** Eventos (modelo): a Caminhada com contagem regressiva e a agenda, sem os eventos que já passaram. */
export function EventosCapa({ eventos }: { eventos: EventoItem[] }) {
  const agora = useRelogio(1000);
  const [salvo, setSalvo] = useState(false);
  let s = agora ? Math.max(0, Math.floor((CAMINHADA_INICIO - agora.getTime()) / 1000)) : null;
  const cd = { d: "—", h: "—", m: "—", s: "—" };
  if (s !== null) {
    cd.d = String(Math.floor(s / 86400));
    s %= 86400;
    cd.h = pad(Math.floor(s / 3600));
    s %= 3600;
    cd.m = pad(Math.floor(s / 60));
    cd.s = pad(s % 60);
  }
  const hoje = agora ? hojeIso(agora) : "";
  const proximos = eventos.filter((e) => !hoje || e.d >= hoje).slice(0, 5);
  const ano = agora?.getFullYear();

  return (
    <section className="sec" id="eventos" aria-labelledby="eventos-titulo">
      <div className="max-w-site">
        <div className="sec-head">
          <div>
            <span className="eyebrow">Eventos</span>
            <h2 id="eventos-titulo">Agenda da rádio e das dioceses</h2>
          </div>
          <Link className="more" href="/eventos">
            Agenda completa
          </Link>
        </div>
        <div className="ev-grid">
          <article className="cami-feature">
            <div className="cf-art">
              <Image src="/modelo/caminhada.webp" alt="Logo da Caminhada da Ressurreição: Cristo ressuscitado de braços abertos" width={400} height={400} />
            </div>
            <div className="cf-body">
              <span className="eyebrow light">Diocese de São Miguel Paulista · desde 1984</span>
              <h3>Caminhada da Ressurreição 2027</h3>
              <p>
                Na madrugada do Sábado de Aleluia, milhares de fiéis caminham 13 km da Basílica da Penha até São Miguel Paulista para celebrar Cristo ressuscitado. A
                Rádio Conexão Católica nasceu da transmissão deste evento, em 2013.
              </p>
              <div className="countdown" role="timer" aria-label="Contagem regressiva para a Caminhada">
                <div>
                  <b>{cd.d}</b>
                  <small>dias</small>
                </div>
                <div>
                  <b>{cd.h}</b>
                  <small>horas</small>
                </div>
                <div>
                  <b>{cd.m}</b>
                  <small>min</small>
                </div>
                <div>
                  <b>{cd.s}</b>
                  <small>seg</small>
                </div>
              </div>
              <div className="cf-ctas">
                <a className="btn btn-gold" href={CAMINHADA_SITE} target="_blank" rel="noopener">
                  Site oficial
                </a>
                <button
                  type="button"
                  className="btn btn-glass"
                  onClick={() => {
                    baixarIcs("caminhada-da-ressurreicao-2027.ics", icsCaminhada());
                    setSalvo(true);
                  }}
                >
                  {salvo ? "Evento salvo: abra o arquivo" : "Lembrar na agenda"}
                </button>
              </div>
            </div>
          </article>
          <ol className="ev-list">
            {proximos.length === 0 && <li className="muted">Novos eventos em breve.</li>}
            {proximos.map((e) => {
              const [y, m, d] = e.d.split("-");
              const conteudo = (
                <>
                  <span className="ev-date" aria-hidden="true">
                    <b>{Number(d)}</b>
                    <small>
                      {MES[Number(m) - 1]}
                      {ano && Number(y) !== ano ? ` ${y.slice(2)}` : ""}
                    </small>
                  </span>
                  <span>
                    <span className="who">{e.who}</span>
                    <strong>{e.title}</strong>
                    <span className="when">{e.when}</span>
                  </span>
                </>
              );
              return (
                <li key={e.key}>
                  {e.externo ? (
                    <a href={e.href} target="_blank" rel="noopener">
                      {conteudo}
                    </a>
                  ) : (
                    <Link href={e.href}>{conteudo}</Link>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
