"use client";

import Link from "next/link";
import { useState } from "react";
import { FORMACAO, type ItemFormacao } from "@/lib/formacao";
import type { Episode } from "@/lib/podcasts";
import { ConteudoLiturgia, Janela } from "../InfoModais";
import { EpisodeRow } from "../podcasts/EpisodeCard";

type Programa = { slug: string; name: string; author: string; artwork: string };
type Aberta = "liturgia" | "podcasts" | null;

const item = (u: string) => FORMACAO.find((f) => f.u === u) as ItemFormacao;

function Conteudo({ f }: { f: ItemFormacao }) {
  return (
    <>
      <span className="nd-f-ic" style={{ background: f.c }} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d={f.ic} />
        </svg>
      </span>
      <span>
        <h3>{f.t}</h3>
        <p>{f.d}</p>
      </span>
    </>
  );
}

/** "Para crescer na fé" na página inicial: liturgia e podcasts abrem uma janela; músico e litúrgico levam às páginas. */
export function FormacaoCapa({ episodios, programas }: { episodios: Episode[]; programas: Programa[] }) {
  const [aberta, setAberta] = useState<Aberta>(null);
  const fechar = () => setAberta(null);

  return (
    <>
      <ul className="nd-form-grid">
        <li>
          <button type="button" className="nd-f-card nd-f-botao" onClick={() => setAberta("liturgia")} aria-haspopup="dialog">
            <Conteudo f={item("/liturgia")} />
          </button>
        </li>
        <li>
          <button type="button" className="nd-f-card nd-f-botao" onClick={() => setAberta("podcasts")} aria-haspopup="dialog">
            <Conteudo f={item("/podcasts")} />
          </button>
        </li>
        <li>
          <Link href="/musicas" className="nd-f-card">
            <Conteudo f={item("/musicas")} />
          </Link>
        </li>
        <li>
          <Link href="/espaco-liturgico" className="nd-f-card">
            <Conteudo f={item("/espaco-liturgico")} />
          </Link>
        </li>
      </ul>

      <Janela aberta={aberta === "liturgia"} onFechar={fechar} titulo="Liturgia diária" subtitulo="Leituras, salmo e Evangelho de hoje">
        <ConteudoLiturgia />
      </Janela>

      <Janela aberta={aberta === "podcasts"} onFechar={fechar} titulo="Podcasts" subtitulo="Aperte o play e continue navegando: o episódio não para.">
        <ul className="pod-janela-programas">
          {programas.map((p) => (
            <li key={p.slug}>
              <Link href={`/podcasts/${p.slug}`} onClick={fechar}>
                <img src={p.artwork} alt="" loading="lazy" />
                <span>{p.name}</span>
              </Link>
            </li>
          ))}
        </ul>
        <h3 className="jn-subtitulo">Episódios novos</h3>
        {episodios.length > 0 ? (
          <ul>
            {episodios.map((e) => (
              <EpisodeRow key={e.id} episode={e} />
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-[var(--tinta-2)]">Os episódios não carregaram agora. Tente de novo em alguns minutos.</p>
        )}
        <Link href="/podcasts" className="pill-btn mt-5 w-full justify-center" onClick={fechar}>
          Ver todos os podcasts
        </Link>
      </Janela>
    </>
  );
}
