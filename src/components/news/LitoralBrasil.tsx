"use client";

import { useEffect, useState } from "react";
import type { LitoralDados } from "@/lib/conexao-litoral";
import type { CartaoLocal } from "@/lib/sua-diocese";
import { Cartao, type Local, lerSalvo } from "./SuaDiocese";
import "./sua-diocese.css";

const REGIOES = [
  { id: "perto", nome: "Perto de você" },
  { id: "sp", nome: "Litoral paulista" },
  { id: "sul", nome: "Sul" },
  { id: "sudeste", nome: "Rio e Espírito Santo" },
  { id: "nordeste", nome: "Nordeste" },
  { id: "norte", nome: "Norte" },
] as const;
type Regiao = (typeof REGIOES)[number]["id"];

/** 6 cards da direita sorteados a cada visita entre as notícias da região (a manchete fica fixa à esquerda). */
function sortear(lista: CartaoLocal[], n = 6) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia.slice(0, n);
}

/**
 * Conexão Litoral, além de Santos: notícias e eventos das dioceses do litoral brasileiro.
 * Abre com as mais perto de quem acessa (pela localização do aparelho) e troca de região pelos botões.
 */
export function LitoralBrasil() {
  const [local, setLocal] = useState<Local | null>(null);
  const [regiao, setRegiao] = useState<Regiao>("perto");
  const [dados, setDados] = useState<LitoralDados | null>(null);
  const [estado, setEstado] = useState<"carregando" | "pronto" | "vazio">("carregando");

  useEffect(() => {
    const salvo = lerSalvo();
    if (salvo) return setLocal(salvo);
    fetch("/api/local")
      .then((r) => r.json())
      .then((l: Local) => setLocal(l))
      .catch(() => setLocal({ cidade: "São Paulo", uf: "SP", lat: -23.55, lon: -46.63, origem: "padrao" }));
  }, []);

  useEffect(() => {
    if (!local) return;
    let vivo = true;
    setEstado("carregando");
    const q = new URLSearchParams({ regiao, lat: String(local.lat), lon: String(local.lon) });
    fetch(`/api/litoral?${q}`)
      .then((r) => r.json())
      .then((d: LitoralDados) => {
        if (!vivo) return;
        setDados({ ...d, cartoes: sortear(d.cartoes) });
        setEstado(d.destaque || d.cartoes.length ? "pronto" : "vazio");
      })
      .catch(() => vivo && setEstado("vazio"));
    return () => {
      vivo = false;
    };
  }, [local, regiao]);

  const nomes = dados?.dioceses.map((d) => d.nome.replace(/^(Arquidiocese|Diocese) (de |da |do )?/, "") + (d.uf ? ` (${d.uf})` : "")) ?? [];
  return (
    <div className="lit sec-mundo" aria-busy={estado === "carregando"}>
      <div className="lit-topo">
        <div>
          <h3 id="lit-titulo">Dioceses do litoral brasileiro</h3>
          <p className="sd-onde">{estado === "carregando" ? "Procurando as dioceses do litoral…" : nomes.length ? nomes.join(" · ") : " "}</p>
        </div>
        <div className="lit-regioes" role="group" aria-labelledby="lit-titulo">
          {REGIOES.map((r) => (
            <button key={r.id} type="button" aria-pressed={regiao === r.id} onClick={() => setRegiao(r.id)}>
              {r.nome}
            </button>
          ))}
        </div>
      </div>

      {estado === "carregando" ? (
        <div className="news-mundo" aria-hidden="true">
          <div className="mundo-destaque">
            <span className="sd-esq grande" />
          </div>
          <ul className="mundo-lado">
            {Array.from({ length: 6 }, (_, i) => (
              <li key={i}>
                <span className="sd-esq" />
              </li>
            ))}
          </ul>
        </div>
      ) : estado === "vazio" || !dados ? (
        <p className="sd-aviso">As dioceses desta região não publicaram notícias recentes. Escolha outra região acima.</p>
      ) : (
        <div className="news-mundo">
          <div className="mundo-destaque">{dados.destaque && <Cartao c={dados.destaque} grande />}</div>
          <ul className="mundo-lado">
            {dados.cartoes.map((c) => (
              <li key={c.id}>
                <Cartao c={c} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
