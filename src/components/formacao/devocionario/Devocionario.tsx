"use client";

import { useState } from "react";
import { TercoDigital } from "@/components/terco/TercoDigital";
import { CRIANCAS, PRINCIPAIS, type Oracao } from "./oracoes";

const PARTES = [
  { id: "terco", rotulo: "Santo Terço", texto: "Com os mistérios do dia" },
  { id: "misericordia", rotulo: "Terço da Misericórdia", texto: "Às 15h, a Hora da Misericórdia" },
  { id: "oracoes", rotulo: "Orações do católico", texto: "As principais, para todo dia" },
  { id: "criancas", rotulo: "Para rezar com crianças", texto: "Simples, para aprender em família" },
] as const;
type Parte = (typeof PARTES)[number]["id"];


/** Devocionário: o terço virtual, o Terço da Misericórdia, as orações principais e as orações com crianças. */
export function Devocionario() {
  const [parte, setParte] = useState<Parte>("terco");

  return (
    <section className="sec dv" id="devocionario" aria-labelledby="devocionario-titulo">
      <div className="max-w-site">
        <div className="mp-cab dv-cab">
          <span className="eyebrow">Devocionário</span>
          <h2 id="devocionario-titulo">Para rezar todos os dias</h2>
          <p className="lead">Reze o terço conta por conta, com os mistérios do dia, o Terço da Misericórdia, as orações que todo católico sabe de cor e orações para rezar com as crianças.</p>
        </div>

        <div className="dv-partes" role="tablist" aria-label="Partes do devocionário">
          {PARTES.map((pt) => (
            <button key={pt.id} type="button" role="tab" id={`dv-aba-${pt.id}`} aria-selected={parte === pt.id} aria-controls={`dv-painel-${pt.id}`} className="dv-parte" onClick={() => setParte(pt.id)}>
              <b>{pt.rotulo}</b>
              <span>{pt.texto}</span>
            </button>
          ))}
        </div>

        <div id="dv-painel-terco" role="tabpanel" aria-labelledby="dv-aba-terco" hidden={parte !== "terco"} className="dv-painel">
          <TercoDigital id="terco-devocionario" />
        </div>
        <div id="dv-painel-misericordia" role="tabpanel" aria-labelledby="dv-aba-misericordia" hidden={parte !== "misericordia"} className="dv-painel">
          <TercoDigital id="terco-misericordia" tipoInicial="misericordia" />
        </div>
        <div id="dv-painel-oracoes" role="tabpanel" aria-labelledby="dv-aba-oracoes" hidden={parte !== "oracoes"} className="dv-painel">
          <ListaOracoes oracoes={PRINCIPAIS} />
        </div>
        <div id="dv-painel-criancas" role="tabpanel" aria-labelledby="dv-aba-criancas" hidden={parte !== "criancas"} className="dv-painel">
          <p className="dv-dica">
            <b>Dica para os pais:</b> rezem juntos sempre na mesma hora (ao acordar, à mesa, antes de dormir). Leia devagar, uma frase de cada vez, e deixe a criança repetir. Aos poucos ela aprende de cor e pode
            completar com os próprios pedidos e agradecimentos.
          </p>
          <ListaOracoes oracoes={CRIANCAS} criancas />
        </div>
      </div>
    </section>
  );
}

function ListaOracoes({ oracoes, criancas = false }: { oracoes: Oracao[]; criancas?: boolean }) {
  return (
    <ul className={criancas ? "dv-oracoes dv-criancas" : "dv-oracoes"}>
      {oracoes.map((o) => (
        <li key={o.id}>
          <details className="dv-oracao">
            <summary>
              <b>{o.nome}</b>
              {o.quando && <span>{o.quando}</span>}
            </summary>
            <p className="dv-texto">{o.texto}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}
