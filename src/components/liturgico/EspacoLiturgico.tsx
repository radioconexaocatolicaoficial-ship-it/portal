"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { hojeEmSaoPaulo } from "@/components/musicas/festas";
import { anoLiturgico, somarDias, useLiturgia } from "./dados";
import { Formacao } from "./Formacao";
import { Lecionario } from "./Lecionario";
import { Leituras } from "./Leituras";
import { Paroquia } from "./Paroquia";

/**
 * Espaço Litúrgico: o app do leitor e do comentarista.
 * Abas: as leituras de cada dia, a página como no Lecionário, a formação do leitor e os materiais da paróquia.
 * A aba aberta fica no endereço (#leituras, #lecionario, #formacao, #paroquia), para os atalhos da capa.
 */
type Aba = "leituras" | "lecionario" | "formacao" | "paroquia";
const ABAS: { v: Aba; nome: string }[] = [
  { v: "leituras", nome: "Leituras do dia" },
  { v: "lecionario", nome: "Como no Lecionário" },
  { v: "formacao", nome: "Formação do leitor" },
  { v: "paroquia", nome: "Da paróquia" },
];
/** Atalhos que abrem a aba de leituras já na parte certa */
const PARTES = ["antifonas", "primeira", "salmo", "segunda", "evangelho", "comentarios"];

const useHoje = () =>
  useSyncExternalStore(
    () => () => {},
    hojeEmSaoPaulo,
    () => null,
  );

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const porExtenso = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`);
  return `${SEMANA[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
};

function abaDoEndereco(): { aba: Aba; parte: string | null } {
  const h = window.location.hash.slice(1);
  if (PARTES.includes(h)) return { aba: "leituras", parte: h };
  if (ABAS.some((a) => a.v === h)) return { aba: h as Aba, parte: null };
  return { aba: "leituras", parte: null };
}

export function EspacoLiturgico() {
  const hoje = useHoje();
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const iso = escolhido ?? hoje;
  const [aba, setAba] = useState<Aba>("leituras");
  const [parte, setParte] = useState<string | null>(null);
  const lit = useLiturgia(iso);

  // A aba vem do endereço (atalhos da capa) e acompanha o voltar do navegador
  useEffect(() => {
    const ler = () => {
      const { aba: a, parte: p } = abaDoEndereco();
      setAba(a);
      setParte(p);
      // Dia escolhido no calendário da capa: /espaco-liturgico?dia=aaaa-mm-dd
      const dia = new URLSearchParams(window.location.search).get("dia");
      if (dia && /^\d{4}-\d{2}-\d{2}$/.test(dia)) setEscolhido(dia);
    };
    ler();
    window.addEventListener("hashchange", ler);
    return () => window.removeEventListener("hashchange", ler);
  }, []);

  const trocarAba = (v: Aba) => {
    setAba(v);
    setParte(null);
    history.replaceState(null, "", `#${v}`);
  };

  const ano = iso ? anoLiturgico(iso) : null;
  const domingo = iso ? new Date(`${iso}T12:00:00`).getDay() === 0 : false;
  const dados = lit && typeof lit === "object" ? lit : null;

  return (
    <div className="el-app">
      <div className="el-abas" role="tablist" aria-label="Partes do Espaço Litúrgico">
        {ABAS.map((a) => (
          <button
            key={a.v}
            type="button"
            role="tab"
            id={`aba-${a.v}`}
            aria-selected={aba === a.v}
            aria-controls={`painel-${a.v}`}
            className="el-aba"
            onClick={() => trocarAba(a.v)}
          >
            {a.nome}
          </button>
        ))}
      </div>

      {/* Dia da missa (leituras e lecionário) */}
      {(aba === "leituras" || aba === "lecionario") && (
        <div className="el-dia" style={dados ? ({ "--el-cor": dados.cor.hex } as React.CSSProperties) : undefined}>
          <button type="button" className="carrossel-seta-cal" onClick={() => iso && setEscolhido(somarDias(iso, -1))} disabled={!iso} aria-label="Dia anterior">
            ‹
          </button>
          <div className="min-w-0 flex-1">
            <p className="el-dia-data first-letter:uppercase">{iso ? (iso === hoje ? `Hoje, ${porExtenso(iso)}` : porExtenso(iso)) : " "}</p>
            <p className="el-dia-cel">
              {dados ? (
                <>
                  <span className="el-cor" aria-hidden="true" />
                  {dados.celebracao}
                  <span className="sr-only">, cor litúrgica {dados.cor.nome}</span>
                </>
              ) : lit === "erro" ? (
                "Não foi possível carregar a liturgia deste dia."
              ) : (
                "Carregando…"
              )}
            </p>
            {ano && (
              <p className="el-dia-ano">
                {domingo ? `Lecionário Dominical, Ano ${ano.ciclo}` : `Lecionário Semanal, Ano ${ano.semana} (e Ano ${ano.ciclo} aos domingos)`}
              </p>
            )}
          </div>
          <label className="el-escolher">
            <span className="sr-only">Escolher a data</span>
            <input type="date" value={iso ?? ""} onChange={(e) => e.target.value && setEscolhido(e.target.value)} />
          </label>
          {iso !== hoje && hoje && (
            <button type="button" className="el-hoje" onClick={() => setEscolhido(null)}>
              Hoje
            </button>
          )}
          <button type="button" className="carrossel-seta-cal" onClick={() => iso && setEscolhido(somarDias(iso, 1))} disabled={!iso} aria-label="Próximo dia">
            ›
          </button>
        </div>
      )}

      <div role="tabpanel" id={`painel-${aba}`} aria-labelledby={`aba-${aba}`} className="mt-6">
        {aba === "leituras" && <Leituras iso={iso} lit={lit} parte={parte} />}
        {aba === "lecionario" && <Lecionario iso={iso} lit={lit} />}
        {aba === "formacao" && <Formacao />}
        {aba === "paroquia" && <Paroquia />}
      </div>
    </div>
  );
}
