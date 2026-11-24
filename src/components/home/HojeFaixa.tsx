"use client";

import Image from "next/image";
import Link from "next/link";
import { CAMINHADA_INICIO } from "@/lib/caminhada";
import { useRelogio } from "./useRelogio";

type Props = { liturgia: string | null; cor: string; hex: string };

const DATA = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Sao_Paulo" });

/** Faixa abaixo do banner: 1º a Caminhada da Ressurreição, 2º a programação e 3º o "Hoje" (liturgia do dia). */
export function HojeFaixa({ liturgia, cor, hex }: Props) {
  const agora = useRelogio(60_000);
  const dias = agora ? Math.max(0, Math.ceil((CAMINHADA_INICIO - agora.getTime()) / 864e5)) : null;

  return (
    <section className="today today-ordem max-w-site" aria-label="Hoje">
      <a className="t-card cami" href="#eventos">
        <Image src="/modelo/caminhada.webp" alt="" width={64} height={64} />
        <div>
          <small>Caminhada da Ressurreição 2027</small>
          <h3>{dias === null ? "—" : dias === 0 ? "É hoje!" : `${dias} ${dias === 1 ? "dia" : "dias"}`}</h3>
          <p>27 de março · 43ª edição</p>
        </div>
      </a>
      <a className="t-card prog-link" href="#programacao">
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
