"use client";

import { useState } from "react";
import { Janela } from "@/components/InfoModais";
import { PlayButton } from "@/components/player/PlayButton";

export type EpisodioFe = { id: string; titulo: string; resumo: string; audio: string; data: string; duracao: string | null; capa: string };

export type ProgramaFe = {
  slug: string;
  nome: string;
  autor: string;
  tema: string;
  porque: string;
  descricao: string;
  capa: string;
  episodios: EpisodioFe[];
};

const faixa = (p: ProgramaFe, e: EpisodioFe) => ({
  kind: "episode" as const,
  id: e.id,
  src: e.audio,
  title: e.titulo,
  show: p.nome,
  artwork: e.capa || p.capa,
  href: "/formacao#entender-a-fe",
});

/** Podcasts católicos de formação, abaixo do banner da aba Podcasts. O episódio toca na própria página. */
export function EntenderAFe({ programas }: { programas: ProgramaFe[] }) {
  const [aberto, setAberto] = useState<ProgramaFe | null>(null);
  const comEpisodio = programas.filter((p) => p.episodios.length > 0);
  if (comEpisodio.length === 0) return null;

  return (
    <section className="sec pc-sec scroll-mt-28" id="entender-a-fe" aria-labelledby="entender-a-fe-t">
      <div className="max-w-site">
        <div className="pc-cab">
          <div>
            <span className="eyebrow">Para entender a fé</span>
            <h2 id="entender-a-fe-t">Podcasts para conhecer o catolicismo</h2>
            <p className="lead">Quatro programas católicos para quem quer entender a fé com calma: o Catecismo, a Bíblia, a vida dos santos e o Evangelho do dia. Aperte o play e continue na página.</p>
          </div>
        </div>

        <ul className="pc-grade">
          {comEpisodio.map((p) => {
            const primeiro = p.episodios[0];
            return (
              <li key={p.slug}>
                <article className={`pc-card pc-${p.slug}`}>
                  <img src={p.capa} alt="" className="pc-capa" />
                  <div className="pc-corpo">
                    <span className="pc-tema">{p.tema}</span>
                    <h3>{p.nome}</h3>
                    <p className="pc-autor">{p.autor}</p>
                    <p className="pc-porque">{p.porque}</p>
                    <div className="pc-acoes">
                      <PlayButton track={faixa(p, primeiro)} variant="pill" label={p.slug === "o-catecismo-em-1-ano" ? "Ouvir o dia 1" : "Ouvir o episódio"} />
                      <button type="button" className="btn btn-soft" onClick={() => setAberto(p)}>
                        {p.episodios.length} episódios
                      </button>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>

      <Janela aberta={aberto !== null} onFechar={() => setAberto(null)} titulo={aberto?.nome ?? "Podcast"} subtitulo={aberto && `${aberto.tema} · ${aberto.autor}`} className="ct-janela pc-janela">
        {aberto && (
          <div className="ct-janela-corpo">
            <p className="ct-resumo">{aberto.descricao || aberto.porque}</p>
            <ul className="pc-episodios">
              {aberto.episodios.map((e) => (
                <li key={e.id}>
                  <PlayButton track={faixa(aberto, e)} size="sm" />
                  <div>
                    <small>
                      {e.data}
                      {e.duracao ? ` · ${e.duracao}` : ""}
                    </small>
                    <b>{e.titulo}</b>
                    {e.resumo && <span>{e.resumo}</span>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Janela>
    </section>
  );
}
