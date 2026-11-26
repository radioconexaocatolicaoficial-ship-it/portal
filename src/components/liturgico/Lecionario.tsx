"use client";

import { useEffect, useState } from "react";
import { type Bloco, DuasColunas } from "./DuasColunas";
import {
  buscarCalendario,
  linhasDe,
  type LiturgiaDia,
  useCelebracao,
  versiculos,
} from "./dados";

/**
 * "Como no Lecionário": a leitura do dia montada como uma página do livro que fica no ambão,
 * com cada parte numerada e explicada (o que se lê e o que não se lê).
 * Quando o Músicas para Missa tem a leitura em linhas de sentido, usamos essas linhas; senão, quebramos nas pausas.
 */
type Pagina = {
  rubrica: string;
  referencia: string;
  frase?: string;
  anuncio: string;
  linhas: { v?: string; t: string }[];
};

const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

/** Leitura do Músicas para Missa: "Leitura do Livro dos Provérbios:\n\n10. Uma mulher forte..." */
function paginaDoSite(
  nomeSecao: string,
  texto: string,
  rubrica: string,
): Pagina | null {
  const ref = nomeSecao.match(/\(([^)]+)\)/)?.[1];
  const frase = nomeSecao
    .split(/\)\s*[-–]\s*/)[1]
    ?.replace(/^["“]|["”]\.?$|\.$/g, "")
    .replace(/["“”]/g, "")
    .trim();
  const brutas = texto.split("\n").map((l) => l.trim());
  const i = brutas.findIndex(Boolean);
  if (i < 0 || !ref) return null;
  const anuncio = brutas[i].replace(/:$/, "");
  const linhas = brutas
    .slice(i + 1)
    .filter((l) => l && !/^[-–—]?\s*(palavra do senhor|graças a deus)/i.test(l))
    .map((l) => {
      const m = l.match(/^(\d{1,3})\.\s*(.*)$/);
      return m ? { v: m[1], t: m[2] } : { t: l };
    });
  return linhas.length
    ? { rubrica, referencia: ref, frase, anuncio, linhas }
    : null;
}

/** Leitura da Liturgia Diária: quebra o texto nas pausas, mantendo os versículos. */
function paginaDaLiturgia(
  l: { referencia: string; titulo?: string; texto: string },
  rubrica: string,
): Pagina {
  const linhas: { v?: string; t: string }[] = [];
  for (const { v, t } of versiculos(l.texto)) {
    linhasDe(t).forEach((frase, k) =>
      linhas.push(k === 0 && v ? { v, t: frase } : { t: frase }),
    );
  }
  return { rubrica, referencia: l.referencia, anuncio: l.titulo ?? "", linhas };
}

export function Lecionario({
  iso,
  lit,
  antes = [],
}: {
  iso: string | null;
  lit: LiturgiaDia | "carregando" | "erro" | null;
  antes?: Bloco[];
}) {
  const [qual, setQual] = useState<"primeira" | "segunda">("primeira");
  const [slug, setSlug] = useState<string | null>(null);
  const cel = useCelebracao(slug);
  const dados = lit && typeof lit === "object" ? lit : null;

  useEffect(() => {
    if (!iso) return;
    let vivo = true;
    const [a, m, d] = iso.split("-");
    buscarCalendario().then(
      (c) => vivo && setSlug(c?.[`${d}/${m}/${a}`]?.s ?? null),
    );
    return () => {
      vivo = false;
    };
  }, [iso]);

  const temSegunda = Boolean(dados?.segunda);
  const escolha = qual === "segunda" && !temSegunda ? "primeira" : qual;
  const rubrica =
    escolha === "primeira" ? "Primeira leitura" : "Segunda leitura";
  const secao =
    cel && typeof cel === "object"
      ? cel.secoes.find(
          (s) =>
            new RegExp(
              `^${escolha === "primeira" ? "primeira" : "segunda"} leitura`,
              "i",
            ).test(s.n) && s.texto,
        )
      : null;
  const leitura = escolha === "primeira" ? dados?.primeira : dados?.segunda;
  const pagina =
    (secao?.texto && paginaDoSite(secao.n, secao.texto, rubrica)) ||
    (leitura ? paginaDaLiturgia(leitura, rubrica) : null);
  const dia = iso ? new Date(`${iso}T12:00:00`) : null;
  const primeiroV = pagina ? pagina.linhas.findIndex((l) => l.v) : -1;

  const intro = (
    <div className="lc-intro el-bloco">
      <h2 className="headline text-[1.5rem] font-extrabold">
        Missal ou Lecionário?
      </h2>
      <p>
        No ambão, o leitor usa o <strong>Lecionário</strong>, o livro das
        leituras da missa. O <strong>Missal Romano</strong> fica no altar e traz
        as orações que o padre reza. Os dois seguem o mesmo jeito de diagramar:
        o que está <span className="lc-vermelho">em vermelho</span> orienta, e o
        que está em preto se lê.
      </p>

      {temSegunda && (
        <div
          className="mp-grupo mt-4"
          role="radiogroup"
          aria-label="Qual leitura mostrar"
        >
          <button
            type="button"
            role="radio"
            aria-checked={escolha === "primeira"}
            className="mp-opcao"
            onClick={() => setQual("primeira")}
          >
            1ª leitura
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={escolha === "segunda"}
            className="mp-opcao"
            onClick={() => setQual("segunda")}
          >
            2ª leitura
          </button>
        </div>
      )}
    </div>
  );

  const livro = (
    <figure
      className="lc-livro"
      aria-label="Exemplo de página do Lecionário com a leitura do dia"
    >
      {!pagina ? (
        <p className="text-[var(--tinta-2)]" role="status">
          {lit === "erro"
            ? "Não foi possível carregar a leitura deste dia."
            : "Carregando a leitura…"}
        </p>
      ) : (
        <div className="lc-pagina">
          <p className="lc-cabeca">
            <span>{dados?.celebracao}</span>
            {dia && (
              <span>
                {dia.getDate()} de {MESES[dia.getMonth()]}
              </span>
            )}
          </p>
          <div className="lc-rubrica-linha">
            <p className="lc-rubrica">
              <Marca n={1} />
              {pagina.rubrica}
            </p>
            <p className="lc-ref">{pagina.referencia}</p>
          </div>
          {pagina.frase && (
            <p className="lc-frase">
              <Marca n={2} />
              {pagina.frase}
            </p>
          )}
          <p className="lc-anuncio">
            <Marca n={3} />
            {pagina.anuncio}
          </p>
          <div className="lc-texto">
            {pagina.linhas.map((l, k) => (
              <p key={k}>
                {k === 1 && <Marca n={5} />}
                {l.v && (
                  <span className="lc-v">
                    {k === primeiroV && <Marca n={4} />}
                    {l.v}
                  </span>
                )}
                {l.t}
              </p>
            ))}
          </div>
          <p className="lc-palavra">
            <Marca n={6} />
            Palavra do Senhor.
          </p>
          <p className="lc-resposta">R. Graças a Deus.</p>
        </div>
      )}
      <figcaption className="lc-legenda-fig">
        Exemplo ilustrativo montado com a leitura do dia. A diagramação muda um
        pouco de uma edição para outra.
      </figcaption>
    </figure>
  );

  // Cada parte e cada livro é um bloco: com blocos menores, as duas colunas se equilibram melhor.
  const PARTES_DA_PAGINA: React.ReactNode[] = [
    <>
      <strong>Rubrica e referência, em vermelho.</strong> Dizem qual leitura é e
      de onde ela vem na Bíblia. <em>Não se leem.</em> Não diga “Primeira
      leitura”.
    </>,
    <>
      <strong>Frase-tema, em itálico.</strong> Resume a leitura para quem
      prepara a missa. <em>Não se lê.</em>
    </>,
    <>
      <strong>Anúncio.</strong> “Leitura do Livro…”, “Leitura da Carta de São
      Paulo…”. <em>Lê-se</em>, olhando para a assembleia, e depois faça uma
      pequena pausa.
    </>,
    <>
      <strong>Números dos versículos.</strong> Os números pequenos ajudam a
      achar o texto. <em>Não se leem.</em>
    </>,
    <>
      <strong>Linhas de sentido.</strong> O texto vem quebrado em linhas curtas:
      cada uma é uma ideia. Respire e faça uma pausa breve no fim de cada linha.
    </>,
    <>
      <strong>Conclusão.</strong> Depois de uma pausa, diga “Palavra do Senhor.”
      e espere a assembleia responder “Graças a Deus.” A resposta é do povo, não
      do leitor.
    </>,
  ];
  const LIVROS: [string, string][] = [
    [
      "Lecionário Dominical",
      "Leituras dos domingos e solenidades, em três anos que se alternam: A (Mateus), B (Marcos) e C (Lucas).",
    ],
    [
      "Lecionário Semanal",
      "Leituras dos dias de semana. A primeira leitura muda entre o Ano I (anos ímpares) e o Ano II (anos pares); o Evangelho é o mesmo.",
    ],
    [
      "Lecionário Santoral",
      "Leituras das festas e memórias dos santos, e das missas para diversas necessidades.",
    ],
    [
      "Evangeliário",
      "Só os Evangelhos. Pode ser levado na procissão de entrada e é colocado sobre o altar.",
    ],
    [
      "Missal Romano",
      "Fica no altar: orações da missa que o padre reza, como a oração do dia e a Oração Eucarística.",
    ],
  ];
  const partes: Bloco[] = PARTES_DA_PAGINA.map((t, i) => ({
    chave: `parte-${i}`,
    conteudo: (
      <ol
        className="lc-partes"
        style={{ counterReset: `lc ${i}` }}
        aria-label={i === 0 ? "Partes da página" : undefined}
      >
        <li>{t}</li>
      </ol>
    ),
  }));
  const livros: Bloco[] = LIVROS.map(([nome, desc], i) => ({
    chave: `livro-${i}`,
    conteudo: (
      <section
        className="lc-livros el-bloco"
        aria-labelledby={i === 0 ? "t-livros" : undefined}
      >
        {i === 0 && (
          <h2 id="t-livros" className="headline text-[1.35rem] font-extrabold">
            Os livros da celebração
          </h2>
        )}
        <dl>
          <div>
            <dt>{nome}</dt>
            <dd>{desc}</dd>
          </div>
        </dl>
      </section>
    ),
  }));

  return (
    <div className="lc">
      <DuasColunas
        blocos={[
          ...antes,
          { chave: "intro", conteudo: intro },
          { chave: "livro", conteudo: livro },
          ...partes,
          ...livros,
        ]}
      />
    </div>
  );
}

/** Número que liga a parte da página à explicação ao lado */
function Marca({ n }: { n: number }) {
  return (
    <span className="lc-num" aria-hidden="true">
      {n}
    </span>
  );
}
