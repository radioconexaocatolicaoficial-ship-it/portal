"use client";

import { useState } from "react";
import { type Bloco, DuasColunas } from "./DuasColunas";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";

/**
 * Formação do leitor, do salmista e do comentarista, conforme a Instrução Geral do Missal Romano (IGMR),
 * a Introdução ao Lecionário e a Constituição Sacrosanctum Concilium (SC). Com vídeos de formação.
 */
type Video = { id: string; titulo: string; canal: string };

const VIDEOS: { grupo: string; itens: Video[] }[] = [
  {
    grupo: "Técnica de leitura",
    itens: [
      {
        id: "ly7hplMijKc",
        titulo: "Quatro passos para fazer uma excelente leitura na Missa",
        canal: "Padre José Carlos Pereira",
      },
      {
        id: "Woc2ptj3K3s",
        titulo: "Seis dicas básicas para leitores na Missa",
        canal: "Padre José Carlos Pereira",
      },
      {
        id: "6DYii67Qtyo",
        titulo: "Dicas para ler melhor na Missa",
        canal: "Padre José Carlos Pereira",
      },
    ],
  },
  {
    grupo: "No ambão: postura e dúvidas",
    itens: [
      {
        id: "ailzr9Lr1zw",
        titulo: "Como fazer leituras na Missa (o itálico e o vermelho)",
        canal: "Por dentro da Sacristia",
      },
      {
        id: "IRM6vxXddX8",
        titulo: "7 dicas para leitores da Palavra",
        canal: "Por dentro da Sacristia",
      },
      {
        id: "zSK7yRTVeVg",
        titulo: "Onde fazer as preces",
        canal: "Por dentro da Sacristia",
      },
    ],
  },
  {
    grupo: "Formação litúrgica",
    itens: [
      {
        id: "w4_3uaJfsZo",
        titulo: "Ler ou proclamar a Palavra?",
        canal: "Antônio César Amorim",
      },
      {
        id: "EJsPOUBZsuQ",
        titulo: "A Liturgia da Palavra e o seu contexto eucarístico",
        canal: "Diocese de Caxias do Sul",
      },
      {
        id: "2j6uXsNqbHo",
        titulo: "Ministério de leitores: dicas e sugestões",
        canal: "Padre José Carlos Pereira",
      },
    ],
  },
  {
    grupo: "Para o salmista",
    itens: [
      {
        id: "aJipYoytTwQ",
        titulo: "Como cantar bem o salmo?",
        canal: "Fabricio Arêdes",
      },
      {
        id: "VyR6GiQCqiE",
        titulo: "Formação Salmos 02: como devo cantar",
        canal: "Suely Façanha",
      },
      {
        id: "rC6PCnm7GKk",
        titulo: "Como cantar o salmo com beleza e simplicidade",
        canal: "Lucas Siduoski",
      },
    ],
  },
];

export function Formacao({ antes = [] }: { antes?: Bloco[] }) {
  const blocos: Bloco[] = [
    {
      chave: "intro",
      conteudo: (
        <p className="el-formacao-intro el-bloco">
          “Cristo está presente na sua palavra, pois é Ele mesmo que fala quando
          se leem as Sagradas Escrituras na Igreja” (SC 7). O leitor empresta a
          voz para que Deus fale ao seu povo: por isso se prepara com oração e
          com técnica.
        </p>
      ),
    },

    {
      chave: "t1",
      conteudo: (
        <Topico titulo="1. O ministério do leitor" aberto>
          <ul>
            <li>
              O leitor proclama as leituras da Sagrada Escritura, menos o
              Evangelho, que é proclamado pelo diácono ou pelo sacerdote (IGMR
              59 e 99).
            </li>
            <li>
              Na falta de leitor instituído, outros leigos podem proclamar as
              leituras, desde que sejam realmente aptos e cuidadosamente
              preparados (IGMR 101).
            </li>
            <li>
              Convém que as leituras sejam distribuídas entre vários leitores:
              um para cada leitura (IGMR 109).
            </li>
            <li>
              O leitor também pode propor as intenções da oração dos fiéis,
              quando não há diácono (IGMR 197).
            </li>
          </ul>
        </Topico>
      ),
    },

    {
      chave: "t2",
      conteudo: (
        <Topico titulo="2. Preparação durante a semana">
          <ol>
            <li>
              <strong>Reze o texto.</strong> Leia devagar, medite e converse com
              Deus sobre o que leu (a leitura orante, ou <em>lectio divina</em>
              ). Só proclama bem quem antes acolheu a Palavra.
            </li>
            <li>
              <strong>Entenda o contexto.</strong> Quem fala? Para quem? É uma
              narrativa, uma profecia, uma carta, um poema? Leia também o
              Evangelho do dia: em geral a primeira leitura combina com ele.
            </li>
            <li>
              <strong>Marque as pausas e as palavras importantes.</strong> Veja
              onde respirar e qual palavra carrega o sentido de cada frase.
            </li>
            <li>
              <strong>Leia em voz alta várias vezes</strong>, de pé, como vai
              ser na missa. Grave no celular e ouça.
            </li>
            <li>
              <strong>Confira a pronúncia</strong> dos nomes de pessoas e
              lugares bíblicos. Na dúvida, pergunte ao padre ou à equipe de
              liturgia.
            </li>
          </ol>
        </Topico>
      ),
    },

    {
      chave: "t3",
      conteudo: (
        <Topico titulo="3. No dia da missa, antes de começar">
          <ul>
            <li>
              Chegue com antecedência (20 a 30 minutos) e procure a equipe de
              liturgia.
            </li>
            <li>
              Confira se o Lecionário está no ambão, aberto na página certa, com
              a fita marcando a leitura.
            </li>
            <li>
              Teste o microfone: ligado, na altura da boca, a cerca de um palmo
              de distância.
            </li>
            <li>
              Combine quem lê cada parte (1ª leitura, salmo, 2ª leitura, preces)
              e de que lado cada um sobe.
            </li>
            <li>
              Roupa simples e digna; celular no silencioso. Sente-se num lugar
              de onde chegue ao ambão sem pressa.
            </li>
          </ul>
        </Topico>
      ),
    },

    {
      chave: "t4",
      conteudo: (
        <Topico titulo="4. Postura e gestos">
          <ul>
            <li>
              Depois da oração do dia, quando a assembleia se senta, vá ao ambão
              com passos calmos.
            </li>
            <li>
              Ao passar diante do altar, faça uma inclinação profunda (IGMR
              275). Durante a celebração, não se faz genuflexão ao sacrário
              (IGMR 274).
            </li>
            <li>
              No ambão, firme os pés, apoie as mãos nas laterais do livro e
              espere o silêncio antes de começar.
            </li>
            <li>
              Olhe para a assembleia ao dizer o anúncio. Durante a leitura,
              levante o olhar nas pausas maiores, sem perder a linha.
            </li>
            <li>
              Não ajuste o microfone nem folheie o livro enquanto lê. Não leve
              folhetos para o ambão: a Palavra se proclama do Lecionário.
            </li>
            <li>
              No fim, espere a resposta “Graças a Deus”, deixe o livro aberto
              para o próximo leitor e volte com calma. Depois das leituras há um
              breve silêncio (IGMR 56).
            </li>
          </ul>
        </Topico>
      ),
    },

    {
      chave: "t5",
      conteudo: (
        <Topico titulo="5. Técnica de leitura">
          <dl className="el-tecnica">
            <div>
              <dt>Respiração</dt>
              <dd>
                Respire pelo abdômen, não pelo peito. Encha o pulmão nas pausas,
                nunca no meio de uma ideia.
              </dd>
            </div>
            <div>
              <dt>Ritmo</dt>
              <dd>
                Leia mais devagar do que numa conversa. A igreja tem eco e as
                pessoas ouvem o texto pela primeira vez.
              </dd>
            </div>
            <div>
              <dt>Pausas</dt>
              <dd>
                Breve na vírgula e no fim de cada linha de sentido; maior no
                ponto final; ainda maior antes de “Palavra do Senhor”.
              </dd>
            </div>
            <div>
              <dt>Dicção</dt>
              <dd>
                Articule o fim das palavras (os “s” e os “r”). Abra bem a boca
                nas vogais.
              </dd>
            </div>
            <div>
              <dt>Volume</dt>
              <dd>
                Fale para a última fila, com ajuda do microfone. Não grite nem
                sussurre.
              </dd>
            </div>
            <div>
              <dt>Entonação</dt>
              <dd>
                Siga o gênero do texto: narrativa se conta; profecia se anuncia
                com firmeza; sabedoria se diz com calma; carta é exortação, como
                quem fala a irmãos; poesia tem cadência. Nos diálogos, mude só a
                inflexão, sem teatro.
              </dd>
            </div>
          </dl>
        </Topico>
      ),
    },

    {
      chave: "t6",
      conteudo: (
        <Topico titulo="6. O que se lê e o que não se lê">
          <div>
            <table className="el-tabela">
              <thead>
                <tr>
                  <th scope="col">Lê-se</th>
                  <th scope="col">Não se lê</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>O anúncio: “Leitura do Livro do profeta Isaías”</td>
                  <td>“Primeira leitura”, “Segunda leitura”</td>
                </tr>
                <tr>
                  <td>Todo o texto em preto</td>
                  <td>A referência (Is 55,6-9) e a frase-tema em itálico</td>
                </tr>
                <tr>
                  <td>“Palavra do Senhor”, depois de uma pausa</td>
                  <td>
                    Os números dos versículos e tudo o que está em vermelho
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Topico>
      ),
    },

    {
      chave: "t7",
      conteudo: (
        <Topico titulo="7. A Liturgia da Palavra, passo a passo">
          <ol>
            <li>
              <strong>Primeira leitura</strong>, em geral do Antigo Testamento
              (no Tempo Pascal, dos Atos dos Apóstolos).
            </li>
            <li>
              <strong>Salmo responsorial</strong>, de preferência cantado pelo
              salmista, do ambão; o povo responde com o refrão (IGMR 61).
            </li>
            <li>
              <strong>Segunda leitura</strong>, nos domingos e solenidades, das
              cartas dos Apóstolos ou do Apocalipse.
            </li>
            <li>
              <strong>Aclamação ao Evangelho</strong>: o Aleluia (na Quaresma,
              outra aclamação), com todos de pé.
            </li>
            <li>
              <strong>Evangelho</strong>, pelo diácono ou pelo sacerdote;
              depois, a homilia.
            </li>
            <li>
              <strong>Profissão de fé</strong> (domingos e solenidades) e{" "}
              <strong>oração dos fiéis</strong>, cujas intenções podem ser lidas
              pelo leitor (IGMR 71).
            </li>
          </ol>
        </Topico>
      ),
    },

    {
      chave: "t8",
      conteudo: (
        <Topico titulo="8. O comentarista">
          <ul>
            <li>
              Faz explicações e avisos breves, que ajudam a assembleia a entrar
              na celebração. Não é uma homilia: poucas frases, bem preparadas.
            </li>
            <li>
              Fala de um lugar adequado diante dos fiéis, mas não do ambão, que
              é reservado à Palavra (IGMR 105b).
            </li>
            <li>
              Os comentários preparados pela sua paróquia aparecem na aba
              “Leituras do dia”, no dia da missa.
            </li>
          </ul>
        </Topico>
      ),
    },

    {
      chave: "t9",
      conteudo: (
        <Topico titulo="9. Erros comuns">
          <ul>
            <li>
              Começar a ler antes de a assembleia se sentar e fazer silêncio.
            </li>
            <li>Ler a frase-tema ou dizer “Primeira leitura”.</li>
            <li>
              Correr para terminar logo, ou ler com o rosto colado no livro.
            </li>
            <li>Emendar “Palavra do Senhor” no fim do texto, sem pausa.</li>
            <li>Sair do ambão antes de a assembleia responder.</li>
          </ul>
        </Topico>
      ),
    },

    ...VIDEOS.map((g, k) => ({
      chave: `videos-${k}`,
      conteudo: (
        <section
          className="el-videos el-bloco"
          aria-label={`Vídeos: ${g.grupo}`}
        >
          {k === 0 && (
            <>
              <h2 className="headline text-[1.5rem] font-extrabold">
                Vídeos de formação
              </h2>
              <p className="mt-1 text-[0.92rem] text-[var(--tinta-2)]">
                Ao tocar um vídeo, a rádio é pausada.
              </p>
            </>
          )}
          <h3 className="mt-3 font-extrabold">{g.grupo}</h3>
          <ul className="el-videos-grade">
            {g.itens.map((v) => (
              <li key={v.id}>
                <VideoYoutube video={v} />
              </li>
            ))}
          </ul>
        </section>
      ),
    })),

    {
      chave: "referencias",
      conteudo: (
        <p className="el-bloco text-xs text-[var(--tinta-2)]">
          Referências: Instrução Geral do Missal Romano (IGMR), Introdução ao
          Lecionário da Missa e Constituição Sacrosanctum Concilium (SC), do
          Concílio Vaticano II. Siga sempre as orientações da sua diocese e da
          equipe de liturgia da paróquia.
        </p>
      ),
    },
  ];
  return <DuasColunas blocos={[...antes, ...blocos]} />;
}

function Topico({
  titulo,
  children,
}: {
  titulo: string;
  aberto?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="el-topico el-bloco">
      <div className="el-bloco-cab">
        <h2>{titulo}</h2>
        <OuvirSecao />
      </div>
      <div className="el-topico-corpo">{children}</div>
    </section>
  );
}

export function VideoYoutube({ video }: { video: Video }) {
  const [tocando, setTocando] = useState(false);
  return (
    <div className="el-video">
      {tocando ? (
        <iframe
          className="aspect-video w-full rounded-xl"
          src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1`}
          title={video.titulo}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          className="mp-capa"
          onClick={() => {
            // A rádio para, para o som do vídeo não se misturar com ela.
            document
              .querySelectorAll<HTMLMediaElement>("audio, video")
              .forEach((m) => m.pause());
            setTocando(true);
          }}
          aria-label={`Tocar o vídeo: ${video.titulo}`}
        >
          <img
            src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
            alt=""
            loading="lazy"
          />
          <span className="mp-play" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="size-7" fill="currentColor">
              <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.04-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
            </svg>
          </span>
        </button>
      )}
      <p className="mt-2 font-semibold leading-snug">{video.titulo}</p>
      <p className="text-sm text-[var(--tinta-2)]">{video.canal}</p>
    </div>
  );
}
