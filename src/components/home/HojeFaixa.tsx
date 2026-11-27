"use client";

import Image from "next/image";
import Link from "next/link";
import { CAMINHADA_INICIO, CAMINHADA_SITE } from "@/lib/caminhada";
import { useRelogio } from "./useRelogio";

type Props = { liturgia: string | null; cor: string; hex: string };

const DATA = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Sao_Paulo" });

/** Faixa abaixo do banner: 1º a Caminhada da Ressurreição, 2º a programação e 3º o "Hoje" (liturgia do dia). */
const doisDigitos = (n: number) => String(n).padStart(2, "0");

export function HojeFaixa({ liturgia, cor, hex }: Props) {
  const agora = useRelogio(1000);
  const falta = agora ? Math.max(0, CAMINHADA_INICIO - agora.getTime()) : null;
  const seg = falta === null ? null : Math.floor(falta / 1000);
  const partes =
    seg === null
      ? null
      : ([
          [Math.floor(seg / 86400), "dias"],
          [Math.floor(seg / 3600) % 24, "horas"],
          [Math.floor(seg / 60) % 60, "min"],
          [seg % 60, "seg"],
        ] as const);
  const dias = partes?.[0][0] ?? null;

  return (
    <section className="today today-ordem max-w-site" aria-label="Hoje">
      <a className="t-card cami cami-contagem" href={CAMINHADA_SITE} target="_blank" rel="noopener">
        <span className="cami-halo" aria-hidden="true">
          <Image src="/modelo/caminhada.webp" alt="" width={64} height={64} />
        </span>
        <div className="cami-txt">
          <small>Caminhada da Ressurreição 2027</small>
          {seg === 0 ? (
            <h3>É hoje!</h3>
          ) : (
            <>
              <span className="sr-only">{dias === null ? "" : `Faltam ${dias} ${dias === 1 ? "dia" : "dias"}`}</span>
              <span className="cami-relogio" aria-hidden="true">
                {(partes ?? (["dias", "horas", "min", "seg"] as const).map((u) => [null, u] as const)).map(([v, u]) => (
                  <span className="cami-seg" key={u}>
                    <b key={v ?? "x"}>{v === null ? "--" : u === "dias" ? v : doisDigitos(v)}</b>
                    <i>{u}</i>
                  </span>
                ))}
              </span>
            </>
          )}
          <p>27 de março · 43ª edição</p>
        </div>
      </a>
      <a className="t-card prog-link" href="/#programacao">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
        <div>
          <small>Programação</small>
          <h3>Hoje na rádio</h3>
          <p>Missa, terços, Ângelus e louvor</p>
        </div>
      </a>
      <article className="t-card litur" id="liturgia">
        <span className="lit-color" style={{ background: hex }} aria-hidden="true" />
        <div>
          <small>{agora ? `Hoje, ${DATA.format(agora)}` : "Hoje"}</small>
          <h3>{liturgia ?? "Liturgia do dia"}</h3>
          <p>
            cor litúrgica <b>{cor}</b>
          </p>
        </div>
        <Link className="btn btn-soft" href="/liturgia">
          Leituras de hoje
        </Link>
      </article>
    </section>
  );
}
