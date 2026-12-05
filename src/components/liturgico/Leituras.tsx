"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { BibliaModal } from "@/components/biblia/BibliaModal";
import LIVROS from "@/lib/biblia-livros.json";
import {
  estrofesDoSalmo,
  type Leitura,
  type LiturgiaDia,
  tempoDeLeitura,
  versiculos,
} from "./dados";
import { type Bloco, DuasColunas } from "./DuasColunas";
import { useMateriais } from "./Paroquia";

type LivroBiblia = { slug: string; abrev: string };
const POR_ABREV = new Map(
  (LIVROS as LivroBiblia[]).map((l) => [l.abrev.toLowerCase(), l.slug]),
);
// Abreviações que a liturgia escreve de outro jeito
const OUTRAS: Record<string, string> = {
  fp: "fl",
  "1pe": "1pd",
  "2pe": "2pd",
  sir: "eclo",
  ecle: "ecl",
  jo: "jo",
};

/** "Ap 14,14-19" -> livro e capítulo na Bíblia Ave-Maria do portal (que usa a mesma numeração dos salmos da liturgia). */
export function naBiblia(
  referencia: string,
): { slug: string; cap: number } | null {
  const m = referencia.trim().match(/^(\d?\s?[A-Za-zÀ-ÿ]+)\.?\s*(\d+)/);
  if (!m) return null;
  const ab = m[1].replace(/\s+/g, "").toLowerCase();
  const slug = POR_ABREV.get(ab) ?? POR_ABREV.get(OUTRAS[ab] ?? "");
  return slug ? { slug, cap: Number(m[2]) } : null;
}

type Abrir = (referencia: string) => void;
const LerNaBiblia = createContext<Abrir>(() => {});

function BotaoBiblia({ referencia }: { referencia: string }) {
  const abrir = useContext(LerNaBiblia);
  if (!naBiblia(referencia)) return null;
  return (
    <button
      type="button"
      className="el-biblia"
      onClick={() => abrir(referencia)}
    >
      Ler na Bíblia
    </button>
  );
}

/**
 * As partes da missa na ordem em que acontecem, em pares lado a lado (antífona de entrada e oração do dia,
 * 1ª leitura e salmo, 2ª leitura e Evangelho...): lê-se da esquerda para a direita, de cima para baixo.
 * Os dois cards de cada linha têm a mesma altura; o que fica sozinho na linha (ou o aviso de "sem 2ª leitura") ocupa a largura toda.
 */
function MissaEmOrdem({ antes, blocos }: { antes: Bloco[]; blocos: Bloco[] }) {
  const largos = new Set<string>();
  let lado = 0;
  let anterior: string | null = null;
  for (const b of blocos) {
    if (b.chave === "segunda-vazia") {
      if (lado === 1 && anterior) largos.add(anterior);
      largos.add(b.chave);
      lado = 0;
    } else lado ^= 1;
    anterior = b.chave;
  }
  if (lado === 1 && anterior) largos.add(anterior);
  return (
    <div className="el-org">
      <div className="el-org-topo">
        {antes.map((b) => (
          <div key={b.chave} className="el-org-item">
            {b.conteudo}
          </div>
        ))}
      </div>
      <div className="el-org-pares">
        {blocos.map((b) => (
          <div key={b.chave} className={`el-org-item${largos.has(b.chave) ? " largo" : ""}`}>
            {b.conteudo}
          </div>
        ))}
      </div>
    </div>
  );
}

/** As leituras de um dia para o leitor: antífonas, 1ª leitura, salmo, 2ª leitura, Evangelho e comentários da paróquia. */
export function Leituras({
  iso,
  lit,
  parte,
  antes = [],
}: {
  iso: string | null;
  lit: LiturgiaDia | "carregando" | "erro" | null;
  parte: string | null;
  antes?: Bloco[];
}) {
  const materiais = useMateriais();
  const [biblia, setBiblia] = useState<{ slug: string; cap: number } | null>(
    null,
  );
  const comentarios = materiais.itens.filter(
    (m) => m.tipo === "comentario" && m.data === iso,
  );
  const dados = lit && typeof lit === "object" ? lit : null;

  // Atalho da capa (#primeira, #salmo…): rola até a parte certa quando as leituras chegam
  useEffect(() => {
    if (!dados || !parte) return;
    document.getElementById(parte)?.scrollIntoView({ block: "start" });
  }, [dados, parte]);

  if (!dados) {
    const aviso =
      !iso || lit === "carregando" || lit === null ? (
        <p className="el-bloco text-[var(--tinta-2)]" role="status">
          Carregando as leituras…
        </p>
      ) : (
        <p className="el-bloco text-[var(--tinta-2)]">
          Não foi possível carregar as leituras deste dia. Tente de novo em
          instantes ou escolha outra data.
        </p>
      );
    return (
      <DuasColunas blocos={[...antes, { chave: "aviso", conteudo: aviso }]} />
    );
  }

  const ant = dados.antifonas;

  const blocos: Bloco[] = [];
  const fim: Bloco[] = [];
  if (comentarios.length > 0)
    fim.push({
      chave: "comentarios",
      conteudo: (
        <section
          id="comentarios"
          className="el-bloco el-comentarios"
          aria-labelledby="t-coment"
        >
          <div className="el-bloco-cab">
            <h2 id="t-coment">Comentários da missa</h2>
            <OuvirSecao />
          </div>
          <p className="el-nota">
            Preparados pela equipe de liturgia da paróquia, para o comentarista.
          </p>
          {comentarios.map((c) => (
            <article key={c.id} className="mt-3">
              <h3 className="font-bold">{c.titulo}</h3>
              <p className="mt-1 whitespace-pre-line">{c.texto}</p>
            </article>
          ))}
        </section>
      ),
    });
  if (ant?.entrada)
    blocos.push({
      chave: "antifona-entrada",
      conteudo: (
        <section
          id="antifonas"
          className="el-bloco"
          aria-labelledby="t-ant-ent"
        >
          <div className="el-bloco-cab">
            <h2 id="t-ant-ent">Antífona de entrada</h2>
            <OuvirSecao />
          </div>
          <p className="el-nota">
            Quando não há canto de entrada, é rezada por todos, por alguns fiéis
            ou por um leitor.
          </p>
          <p className="el-antifona">{ant.entrada}</p>
        </section>
      ),
    });
  // Oração do dia (coleta): vinha da antiga página /liturgia, que agora é o Espaço Litúrgico
  if (dados.oracoes?.coleta)
    blocos.push({
      chave: "oracao-dia",
      conteudo: (
        <section id="oracao-do-dia" className="el-bloco" aria-labelledby="t-oracao-dia">
          <div className="el-bloco-cab">
            <h2 id="t-oracao-dia">Oração do dia</h2>
            <span className="el-quem">Sacerdote</span>
            <OuvirSecao />
          </div>
          <p className="el-nota">A coleta, rezada pelo sacerdote antes da Liturgia da Palavra.</p>
          <p className="el-antifona">{dados.oracoes.coleta}</p>
        </section>
      ),
    });
  if (dados.primeira)
    blocos.push({
      chave: "primeira",
      conteudo: (
        <BlocoLeitura
          id="primeira"
          rotulo="Primeira leitura"
          leitura={dados.primeira}
          quem="Leitor"
        />
      ),
    });
  if (dados.salmo) {
    const salmo = dados.salmo;
    blocos.push({
      chave: "salmo",
      conteudo: (
        <section id="salmo" className="el-bloco" aria-labelledby="t-salmo">
          <div className="el-bloco-cab">
            <h2 id="t-salmo">Salmo responsorial</h2>
            <span className="el-quem">Salmista</span>
            <OuvirSecao />
          </div>
          <p className="el-ref">
            {salmo.referencia}
            <BotaoBiblia referencia={salmo.referencia} />
          </p>
          {salmo.refrao && (
            <p className="sl-refrao">
              <span className="sl-r">R.</span> {salmo.refrao}
            </p>
          )}
          {estrofesDoSalmo(salmo.texto).map((e, k) => (
            <div key={k} className="sl-estrofe">
              <p>{e}</p>
              {salmo.refrao && <p className="sl-volta">R.</p>}
            </div>
          ))}
        </section>
      ),
    });
  }
  blocos.push({
    chave: dados.segunda ? "segunda" : "segunda-vazia",
    conteudo: dados.segunda ? (
      <BlocoLeitura
        id="segunda"
        rotulo="Segunda leitura"
        leitura={dados.segunda}
        quem="Leitor"
      />
    ) : (
      <section
        id="segunda"
        className="el-bloco el-bloco-vazio"
        aria-label="Segunda leitura"
      >
        <p>
          <strong>Sem segunda leitura neste dia.</strong> Ela existe nos
          domingos e nas solenidades; nos dias de semana há uma leitura antes do
          Evangelho.
        </p>
      </section>
    ),
  });
  if (dados.evangelho) {
    const ev = dados.evangelho;
    blocos.push({
      chave: "evangelho",
      conteudo: (
        <section id="evangelho" className="el-bloco" aria-labelledby="t-ev">
          <div className="el-bloco-cab">
            <h2 id="t-ev">Evangelho</h2>
            <span className="el-quem">Diácono ou padre</span>
          </div>
          <p className="el-nota">
            O Evangelho é proclamado pelo diácono ou pelo sacerdote. Aqui, para
            o leitor rezar e conhecer o contexto do dia.
          </p>
          <p className="el-ref">
            {ev.referencia}
            <BotaoBiblia referencia={ev.referencia} />
          </p>
          {ev.titulo && <p className="el-anuncio">{ev.titulo}</p>}
          <Texto texto={ev.texto} />
        </section>
      ),
    });
  }
  if (ant?.comunhao)
    blocos.push({
      chave: "antifona-comunhao",
      conteudo: (
        <section className="el-bloco" aria-labelledby="t-ant-com">
          <div className="el-bloco-cab">
            <h2 id="t-ant-com">Antífona da comunhão</h2>
            <OuvirSecao />
          </div>
          <p className="el-antifona">{ant.comunhao}</p>
          <p className="el-fonte-leituras">
            Textos litúrgicos: Liturgia Diária (tradução oficial da CNBB).
            Confira sempre no Lecionário da sua igreja. “Ler na Bíblia” abre o
            capítulo inteiro na Bíblia Ave-Maria.
          </p>
        </section>
      ),
    });

  blocos.push(...fim);

  return (
    <LerNaBiblia.Provider value={(ref) => setBiblia(naBiblia(ref))}>
      <MissaEmOrdem antes={antes} blocos={blocos} />
      {biblia && (
        <BibliaModal
          livroInicial={biblia.slug}
          capInicial={biblia.cap}
          modoInicial="texto"
          onClose={() => setBiblia(null)}
        />
      )}
    </LerNaBiblia.Provider>
  );
}

function BlocoLeitura({
  id,
  rotulo,
  leitura,
  quem,
}: {
  id: string;
  rotulo: string;
  leitura: Leitura;
  quem: string;
}) {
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
        <BotaoBiblia referencia={leitura.referencia} />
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
