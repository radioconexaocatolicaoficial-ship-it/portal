"use client";

import { useEffect } from "react";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { estrofesDoSalmo, type Leitura, type LiturgiaDia, tempoDeLeitura, versiculos } from "./dados";
import { useMateriais } from "./Paroquia";

/** As leituras de um dia para o leitor: antífonas, 1ª leitura, salmo, 2ª leitura, Evangelho e comentários da paróquia. */
export function Leituras({ iso, lit, parte }: { iso: string | null; lit: LiturgiaDia | "carregando" | "erro" | null; parte: string | null }) {
  const materiais = useMateriais();
  const comentarios = materiais.itens.filter((m) => m.tipo === "comentario" && m.data === iso);
  const dados = lit && typeof lit === "object" ? lit : null;

  // Atalho da capa (#primeira, #salmo…): rola até a parte certa quando as leituras chegam
  useEffect(() => {
    if (!dados || !parte) return;
    document.getElementById(parte)?.scrollIntoView({ block: "start" });
  }, [dados, parte]);

  if (!iso || lit === "carregando" || lit === null) {
    return (
      <p className="text-[var(--tinta-2)]" role="status">
        Carregando as leituras…
      </p>
    );
  }
  if (!dados) return <p className="text-[var(--tinta-2)]">Não foi possível carregar as leituras deste dia. Tente de novo em instantes ou escolha outra data.</p>;

  const ant = dados.antifonas;

  return (
    <div className="el-leituras">
      {comentarios.length > 0 && (
        <section id="comentarios" className="el-bloco el-comentarios" aria-labelledby="t-coment">
          <div className="el-bloco-cab">
            <h2 id="t-coment">Comentários da missa</h2>
            <OuvirSecao />
          </div>
          <p className="el-nota">Preparados pela equipe de liturgia da paróquia, para o comentarista.</p>
          {comentarios.map((c) => (
            <article key={c.id} className="mt-3">
              <h3 className="font-bold">{c.titulo}</h3>
              <p className="mt-1 whitespace-pre-line">{c.texto}</p>
            </article>
          ))}
        </section>
      )}

      {ant?.entrada && (
        <section id="antifonas" className="el-bloco" aria-labelledby="t-ant-ent">
          <div className="el-bloco-cab">
            <h2 id="t-ant-ent">Antífona de entrada</h2>
            <OuvirSecao />
          </div>
          <p className="el-nota">Quando não há canto de entrada, é rezada por todos, por alguns fiéis ou por um leitor.</p>
          <p className="el-antifona">{ant.entrada}</p>
        </section>
      )}

      {dados.primeira && <BlocoLeitura id="primeira" rotulo="Primeira leitura" leitura={dados.primeira} quem="Leitor" />}

      {dados.salmo && (
        <section id="salmo" className="el-bloco" aria-labelledby="t-salmo">
          <div className="el-bloco-cab">
            <h2 id="t-salmo">Salmo responsorial</h2>
            <span className="el-quem">Salmista</span>
            <OuvirSecao />
          </div>
          <p className="el-ref">{dados.salmo.referencia}</p>
          {dados.salmo.refrao && (
            <p className="sl-refrao">
              <span className="sl-r">R.</span> {dados.salmo.refrao}
            </p>
          )}
          {estrofesDoSalmo(dados.salmo.texto).map((e, k) => (
            <div key={k} className="sl-estrofe">
              <p>{e}</p>
              {dados.salmo?.refrao && <p className="sl-volta">R.</p>}
            </div>
          ))}
        </section>
      )}

      {dados.segunda ? (
        <BlocoLeitura id="segunda" rotulo="Segunda leitura" leitura={dados.segunda} quem="Leitor" />
      ) : (
        <section id="segunda" className="el-bloco el-bloco-vazio" aria-label="Segunda leitura">
          <p>
            <strong>Sem segunda leitura neste dia.</strong> Ela existe nos domingos e nas solenidades; nos dias de semana há uma leitura antes do Evangelho.
          </p>
        </section>
      )}

      {dados.evangelho && (
        <section id="evangelho" className="el-bloco" aria-labelledby="t-ev">
          <details>
            <summary className="el-bloco-cab">
              <h2 id="t-ev">Evangelho</h2>
              <span className="el-quem">Diácono ou padre</span>
            </summary>
            <p className="el-nota">O Evangelho é proclamado pelo diácono ou pelo sacerdote. Aqui, para o leitor rezar e conhecer o contexto do dia.</p>
            <p className="el-ref">{dados.evangelho.referencia}</p>
            {dados.evangelho.titulo && <p className="el-anuncio">{dados.evangelho.titulo}</p>}
            <Texto texto={dados.evangelho.texto} />
          </details>
        </section>
      )}

      {ant?.comunhao && (
        <section className="el-bloco" aria-labelledby="t-ant-com">
          <div className="el-bloco-cab">
            <h2 id="t-ant-com">Antífona da comunhão</h2>
            <OuvirSecao />
          </div>
          <p className="el-antifona">{ant.comunhao}</p>
        </section>
      )}

      <p className="mt-6 text-xs text-[var(--tinta-2)]">Textos litúrgicos: Liturgia Diária (tradução oficial da CNBB). Confira sempre no Lecionário da sua igreja.</p>
    </div>
  );
}

function BlocoLeitura({ id, rotulo, leitura, quem }: { id: string; rotulo: string; leitura: Leitura; quem: string }) {
  const tempo = tempoDeLeitura(leitura.texto);
  return (
    <section id={id} className="el-bloco" aria-labelledby={`t-${id}`}>
      <div className="el-bloco-cab">
        <h2 id={`t-${id}`}>{rotulo}</h2>
        <span className="el-quem">{quem}</span>
        <OuvirSecao />
      </div>
      <p className="el-ref">
        {leitura.referencia}
        <span className="el-tempo">
          cerca de {tempo.rotulo} em voz alta, {tempo.palavras} palavras
        </span>
      </p>
      {leitura.titulo && <p className="el-anuncio">{leitura.titulo}</p>}
      <Texto texto={leitura.texto} />
      <p className="el-conclusao">
        Palavra do Senhor. <span>— Graças a Deus.</span>
      </p>
    </section>
  );
}

function Texto({ texto }: { texto: string }) {
  return (
    <p className="el-texto">
      {versiculos(texto).map((x, k) => (
        <span key={k}>
          {x.v && (
            <sup className="el-v" aria-hidden="true">
              {x.v}
            </sup>
          )}
          {x.t}
        </span>
      ))}
    </p>
  );
}
