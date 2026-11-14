import type { Filme } from "./filmes";

/**
 * The Chosen (Os Escolhidos): as temporadas disponíveis no site oficial e gratuito da série
 * (watch.thechosen.tv), com os títulos em português. Levantado em 13/11/2026.
 * Os episódios são assistidos no próprio site oficial (que se mantém com doações); só os que o canal
 * oficial The Chosen Brasil publicou no YouTube passam dentro do portal.
 */
const SITE = "https://watch.thechosen.tv";

type Ep = [titulo: string, duracao: string, video: string];
const temporada = (n: number, eps: Ep[], extra: Partial<Record<number, string>> = {}, aviso?: string) => ({
  n,
  aviso,
  episodios: eps.map(([titulo, duracao, video], i) => ({ n: i + 1, titulo, duracao, link: `${SITE}/video/${video}`, yt: extra[i + 1] })),
});

export const THE_CHOSEN: Filme = {
  id: "the-chosen",
  titulo: "The Chosen: Os Escolhidos",
  ano: "2019",
  direcao: "Dallas Jenkins",
  formato: "Série",
  tema: "Apóstolos",
  sinopse:
    "A vida pública de Jesus vista por quem caminhou com Ele: Pedro, André, Mateus, Maria Madalena e os outros discípulos. Cinco temporadas completas, de graça, no site oficial da série.",
  yt: "2Y9Wc_waDNs",
  max: true,
  site: SITE,
  completo: [{ yt: "IeYSxHrUv9E", rotulo: "1ª temporada, episódios 1 e 2, dublados", canal: "The Chosen Brasil (canal oficial)" }],
  temporadas: [
    temporada(
      1,
      [
        ["Eu Te Chamei Pelo Nome", "55 min", "184683594334"],
        ["Shabbat", "39 min", "184683594335"],
        ["Jesus Ama As Criancinhas", "31 min", "184683594336"],
        ["A Rocha Sobre A Qual Foi Construída", "49 min", "184683594337"],
        ["Presente de Casamento", "55 min", "184683594338"],
        ["Compaixão Indescritível", "52 min", "184683594339"],
        ["Convites", "37 min", "184683594340"],
        ["Eu Sou Ele", "60 min", "184683594341"],
      ],
      // Episódios publicados dublados pelo canal oficial The Chosen Brasil no YouTube (dois por vídeo)
      { 1: "IeYSxHrUv9E", 2: "IeYSxHrUv9E", 3: "oIYw5_06kTU", 4: "oIYw5_06kTU" },
    ),
    temporada(2, [
      ["Trovão", "1h 05", "184683594353"],
      ["Eu Vi Você", "53 min", "184683594354"],
      ["Mateus 4:24", "37 min", "184683594355"],
      ["A Oportunidade Perfeita", "59 min", "184683594356"],
      ["Espírito", "48 min", "184683594357"],
      ["Ilegal", "45 min", "184683594358"],
      ["Acerto de Contas", "43 min", "184683594359"],
      ["Além das Montanhas", "57 min", "184683594360"],
    ]),
    temporada(3, [
      ["De Volta ao Lar", "1h 01", "184683594324"],
      ["De Dois Em Dois", "1h 10", "184683594325"],
      ["Médico, Cura a Ti Mesmo", "53 min", "184683594326"],
      ["Limpa, Parte 1", "59 min", "184683594327"],
      ["Limpa, Parte 2", "56 min", "184683594328"],
      ["Intensidade na Cidade das Tendas", "1h 12", "184683594331"],
      ["Ouvidos Para Ouvir", "1h 05", "184683594333"],
      ["Sustento", "1h 40", "184683594332"],
    ]),
    temporada(4, [
      ["Promessas", "56 min", "184683596182"],
      ["Confissões", "1h 21", "184683596183"],
      ["Lua em Sangue", "58 min", "184683596185"],
      ["Calmaria Antes", "1h 06", "184683596186"],
      ["Sentando, Servindo, Planejando", "1h 08", "184683596187"],
      ["Dedicação", "1h 04", "184683596188"],
      ["O Último Sinal", "1h 14", "184683596184"],
      ["Humilde", "1h 25", "184683596189"],
    ]),
    temporada(
      5,
      [
        ["Chegada", "1h 03", "184683621777"],
        ["Castelo de Cartas", "51 min", "184683621748"],
        ["Lamentos", "59 min", "184683621750"],
        ["A Mesma Moeda", "55 min", "184683621752"],
        ["Por Minha Causa", "47 min", "184683621754"],
        ["Reencontros", "1h 00", "184683621761"],
        ["O Cenáculo, Parte I", "1h 02", "184683621763"],
        ["O Cenáculo, Parte II", "1h 02", "184683621765"],
      ],
      {},
      "No site oficial, a 5ª temporada pede uma conta gratuita para assistir.",
    ),
  ],
};
