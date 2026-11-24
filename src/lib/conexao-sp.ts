/**
 * Notícias e eventos da Conexão São Paulo tirados das publicações do Instagram
 * da Diocese de São Miguel Paulista (@diocesesaomiguel), lidas em 24/11/2026.
 * O site da diocese não tem agenda e o RSS dele só vai até 31/10; o Instagram traz o que é mais novo.
 * Para atualizar: acrescente/retire itens aqui (os eventos que já passaram somem sozinhos da página).
 */

export type EventoSP = { d: string; hora: string; titulo: string; local: string; u: string };

/** Próximos eventos anunciados pela diocese (data no formato AAAA-MM-DD). */
export const EVENTOS_SMP: EventoSP[] = [
  {
    d: "2026-12-05",
    hora: "19h",
    titulo: "Missa com o Núncio Apostólico no Brasil, Dom Giambattista Diquattro",
    local: "Catedral de São Miguel Arcanjo, Pç. Pe. Aleixo Monteiro Mafra, 11",
    u: "https://www.instagram.com/p/Dfrvtl7pr18/",
  },
  {
    d: "2026-12-10",
    hora: "19h30",
    titulo: "2ª Cantata Diocesana de Natal",
    local: "Catedral de São Miguel. Leve 1 kg de alimento não perecível",
    u: "https://www.instagram.com/p/DgAR9yhBbMK/",
  },
  {
    d: "2026-12-12",
    hora: "10h",
    titulo: "Ordenação presbiteral do diácono Adamo Fernando Valeque",
    local: "Catedral de São Miguel Arcanjo",
    u: "https://www.instagram.com/p/Df2D45JMmK_/",
  },
];

export type NoticiaInstagram = { id: string; date: string; title: string; summary: string; u: string };

/**
 * Foto de cada notícia do Instagram: salve a imagem do post em public/conexao-sp/<código do post>.jpg
 * (ex.: public/conexao-sp/DfUh2ZFMa19.jpg). Sem o arquivo, o cartão usa a capa ilustrada.
 */
export const codigoDoPost = (u: string) => u.match(/\/(?:p|reel)\/([^/]+)/)?.[1] ?? null;

/** Notícias recentes publicadas só no Instagram da diocese (mais novas que as do site). */
export const NOTICIAS_INSTAGRAM_SMP: NoticiaInstagram[] = [
  {
    id: "ig-DgAR9yhBbMK",
    date: "2026-11-21T12:00:00-03:00",
    title: "Diocese convida para a 2ª Cantata Diocesana de Natal",
    summary: "Organizada pela Pastoral da Música Litúrgica, no dia 10 de dezembro, às 19h30, na Catedral de São Miguel Arcanjo. Entrada mediante 1 kg de alimento não perecível.",
    u: "https://www.instagram.com/p/DgAR9yhBbMK/",
  },
  {
    id: "ig-Df2D45JMmK_",
    date: "2026-11-17T12:00:00-03:00",
    title: "Diácono Adamo Fernando Valeque será ordenado presbítero",
    summary: "A ordenação, por Dom Algacir Munhak, será no sábado, 12 de dezembro, às 10h, na Catedral de São Miguel Arcanjo.",
    u: "https://www.instagram.com/p/Df2D45JMmK_/",
  },
  {
    id: "ig-Dfrvtl7pr18",
    date: "2026-11-13T12:00:00-03:00",
    title: "Núncio Apostólico Dom Giambattista Diquattro visita a diocese",
    summary: "O representante do Papa no Brasil celebra a Santa Missa no dia 5 de dezembro, às 19h, na Catedral de São Miguel Arcanjo.",
    u: "https://www.instagram.com/p/Dfrvtl7pr18/",
  },
  {
    id: "ig-DfUh2ZFMa19",
    date: "2026-11-04T12:00:00-03:00",
    title: "Dom Algacir Munhak celebra 31 anos de Profissão Religiosa",
    summary: "A diocese convida a rezar pelo bispo diocesano no aniversário de sua profissão religiosa.",
    u: "https://www.instagram.com/p/DfUh2ZFMa19/",
  },
  {
    id: "ig-Deo99KjutNH",
    date: "2026-10-18T12:00:00-03:00",
    title: "Mês das Missões: oração pela Pontifícia Obra Missionária",
    summary: "Mensagem da diocese sobre o Mês das Missões, com a mensagem do Papa Leão XIV.",
    u: "https://www.instagram.com/reel/Deo99KjutNH/",
  },
  {
    id: "ig-DenHCj3D-D9",
    date: "2026-10-17T12:00:00-03:00",
    title: "Diocese faz sua romaria anual à Basílica de Nossa Senhora Aparecida",
    summary: "Com Dom Algacir Munhak e padres do clero; a diocese agradece a todos os participantes.",
    u: "https://www.instagram.com/p/DenHCj3D-D9/",
  },
];
