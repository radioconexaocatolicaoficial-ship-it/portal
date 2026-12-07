"use client";

import { useSyncExternalStore } from "react";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";

/** Mistérios de cada dia da semana (domingo = 0). */
const MISTERIOS = ["Gloriosos", "Gozosos", "Dolorosos", "Gloriosos", "Luminosos", "Dolorosos", "Gozosos"];
const TERCOS = [
  { nome: "Santo Terço", texto: "Guiado, com voz", href: "/terco", d: "M12 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM12 9v12M8 15h8" },
  { nome: "Misericórdia", texto: "Às 15h", href: "/terco#rezar", d: "M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z" },
];

const nada = () => () => {};
const diaHoje = () => new Date(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date()) + "T12:00:00Z").getUTCDay();

/** Card do Terço no estilo do card da Bíblia: os mistérios de hoje e o atalho para o terço guiado. */
export function CardTerco() {
  // O dia vem do aparelho (no servidor a página é montada uma vez só)
  const dia = useSyncExternalStore(nada, diaHoje, () => -1);
  return (
    <div className="conexao-biblia">
      <section className="biblia-home" aria-label="Terço">
        <div className="biblia-home-topo">
          <span className="eyebrow light">Terço</span>
          <h2>Reze o terço</h2>
          <p>{dia < 0 ? "Mistérios do dia" : `Hoje: mistérios ${MISTERIOS[dia].toLowerCase()}`}</p>
          <OuvirSecao />
        </div>
        <div className="biblia-home-corpo">
          <a href="/terco" className="bh-app">
            <span className="bh-app-icone" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM12 9v12M8 15h8" />
              </svg>
            </span>
            <span className="bh-app-txt">
              <b>Rezar o terço agora</b>
              <small>A voz reza e avança sozinha</small>
            </span>
            <svg className="bh-app-seta" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </a>
          <ul className="bh-atalhos">
            {TERCOS.map((t) => (
              <li key={t.nome}>
                <a href={t.href}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={t.d} />
                  </svg>
                  <b>{t.nome}</b>
                  <small>{t.texto}</small>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
