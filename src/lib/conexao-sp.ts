/**
 * Notícias e eventos da Conexão São Paulo tirados das publicações do Instagram
 * da Diocese de São Miguel Paulista (@diocesesaomiguel), lidas em 24/11/2026.
 * O site da diocese não tem agenda e o RSS dele só vai até 31/10; o Instagram traz o que é mais novo.
 * Para atualizar: acrescente/retire itens aqui (os eventos que já passaram somem sozinhos da página).
 */

/** `texto` e `imagem` são preenchidos na página (pelo post do Instagram do evento) para a janela que abre ao tocar no card. */
export type EventoSP = { d: string; hora: string; titulo: string; local: string; u: string; fonte?: string; texto?: string; imagem?: string | null };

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
  {
    d: "2026-12-13",
    hora: "9h às 18h",
    titulo: "1ª Festa do Vinho de Santo Agostinho (Santa Missa às 9h)",
    local: "Praça Ronil Spilla, Conjunto José Bonifácio",
    u: "https://www.instagram.com/reel/DgfWuqshnOf/",
    fonte: "Rádio Conexão Católica",
  },
  {
    d: "2026-12-06",
    hora: "12h",
    titulo: "5ª Marcha com Maria",
    local: "Concentração na Paróquia Bom Jesus do Cangaíba, saída às 14h e Santa Missa às 16h na Basílica de Nossa Senhora da Penha",
    u: "https://www.instagram.com/reel/DgfRQX_gkvm/",
    fonte: "Rádio Conexão Católica",
  },
  {
    d: "2026-12-19",
    hora: "10h",
    titulo: "Ordenação Episcopal de Mons. Sílvio Pereira de Castro",
    local: "Catedral de São Miguel Arcanjo, Pç. Pe. Aleixo Monteiro Mafra, 11",
    u: "https://www.instagram.com/p/DgbP2wvBuCx/",
  },
];

/** Próximos eventos anunciados no Instagram do Padre PH (@padreph_oficial), lidos em 25/11/2026. */
export const EVENTOS_PADRE_PH: EventoSP[] = [
  {
    d: "2026-11-25",
    hora: "20h",
    titulo: "Cerco de Jericó: sete voltas com o Santíssimo Sacramento",
    local: "R. Olho d'Água do Borges, 448, Vila Sílvia",
    u: "https://www.instagram.com/reel/DgIO5MyRZLI/",
    fonte: "Padre PH",
  },
];

export type NoticiaInstagram = { id: string; date: string; title: string; summary: string; u: string };

/**
 * Foto de cada notícia do Instagram: salve a imagem do post em public/conexao-sp/<código do post>.jpg
 * (ex.: public/conexao-sp/DfUh2ZFMa19.jpg). Sem o arquivo, o cartão usa a capa ilustrada.
 */
export const codigoDoPost = (u: string) => u.match(/\/(?:p|reel)\/([^/]+)/)?.[1] ?? null;

/** Último post do Instagram da rádio (@radioconexaocatolicaoficial), usado quando a API ainda não tem chave. */
export const NOTICIAS_INSTAGRAM_RADIO: NoticiaInstagram[] = [
  {
    id: "ig-DhVPoLdK__0",
    date: "2026-12-24T12:51:10.000Z",
    title: "Uma trajetória de dedicação, entrega e serviço à Igreja",
    summary:
      "Em entrevista à Rádio Conexão Católica, o vereador Ricardo Teixeira relembrou momentos da trajetória de Dom Sílvio e destacou sua dedicação à missão evangelizadora. Presente na celebração de ordenação episcopal, compartilhou a alegria de testemunhar esse novo capítulo na vida do religioso e deixou uma mensagem especial de Natal aos nossos ouvintes. Que o nascimento de Jesus renove em todos nós a esperança e o compromisso de servir!",
    u: "https://www.instagram.com/reel/DhVPoLdK__0/",
  },
  {
    id: "ig-DhT2HkVsxOP",
    date: "2026-12-24T04:11:39.000Z",
    title: "Prefeito Ricardo Nunes fala à rádio após a ordenação de Dom Sílvio",
    summary:
      "Após a ordenação episcopal de Dom Sílvio Pereira de Castro, a Rádio Conexão Católica conversou com o prefeito de São Paulo, Ricardo Nunes. Em uma breve conversa, o prefeito destacou a humildade e a dedicação do novo bispo auxiliar de São Miguel Paulista e deixou uma mensagem especial de Natal para nossos ouvintes e suas famílias.",
    u: "https://www.instagram.com/reel/DhT2HkVsxOP/",
  },
  {
    id: "ig-DhJW8G5HW31",
    date: "2026-12-19T22:04:21.000Z",
    title: "Ordenação Episcopal de Dom Sílvio Pereira de Castro",
    summary:
      "Fotos da ordenação episcopal de Dom Sílvio Pereira de Castro, novo bispo auxiliar da Diocese de São Miguel Paulista, celebrada em 19 de dezembro na Catedral de São Miguel Arcanjo. Publicação em parceria com Gabi Del Varge.",
    u: "https://www.instagram.com/p/DhJW8G5HW31/",
  },
  {
    id: "ig-DgkQQzogZfz",
    date: "2026-12-05T12:16:49.000Z",
    title: "13 anos de uma missão que nasceu da fé",
    summary:
      "Hoje, 5 de dezembro de 2026, a Rádio Conexão Católica celebra 13 anos de história, evangelização e compromisso com a Palavra de Deus. Uma caminhada que começou como um sonho em 2000, ganhou vida na internet em 2013 e hoje alcança novos horizontes. Em 2026 a rádio também é o Portal Conexão Católica, com novo aplicativo, Bíblia Digital e Terço Digital, levando a missão de São Paulo para o Litoral Paulista, o Brasil e o mundo. Gratidão a ouvintes, comunicadores, sacerdotes, colaboradores e parceiros, e um agradecimento especial a Roberto Pires, Margarete Pires e família, à Canção Nova de São Paulo e à TV Canção Nova, parceiras há 8 anos.",
    u: "https://www.instagram.com/reel/DgkQQzogZfz/",
  },
  {
    id: "ig-DgfWuqshnOf",
    date: "2026-12-03T14:36:20.000Z",
    title: "1ª Festa do Vinho de Santo Agostinho celebra fé, tradição e solidariedade",
    summary:
      "A Paróquia Santo Agostinho, no Conjunto José Bonifácio, faz no dia 13 de dezembro a 1ª Festa do Vinho de Santo Agostinho: vinhos artesanais da própria comunidade, fogassa, comidas típicas, música e atrações. Começa às 9h com a Santa Missa e segue até as 18h, na Praça Ronil Spilla. A renda vai para a paróquia e para a Associação Filhos de Santo Agostinho e Santa Milena. A Rádio Conexão Católica, apoiadora da festa, acompanhou os preparativos.",
    u: "https://www.instagram.com/reel/DgfWuqshnOf/",
  },
  {
    id: "ig-DgfRQX_gkvm",
    date: "2026-12-03T13:46:57.000Z",
    title: "5ª Marcha com Maria: com Maria, somos escolhidos para transformar",
    summary:
      "No dia 6 de dezembro, a partir das 12h, a 5ª Marcha com Maria reúne famílias e comunidades: concentração às 12h na Paróquia Bom Jesus do Cangaíba, saída da marcha às 14h (Rua Jacira Artacho, 47) e Santa Missa às 16h na Basílica de Nossa Senhora da Penha (Rua Santo Afonso, 199).",
    u: "https://www.instagram.com/reel/DgfRQX_gkvm/",
  },
  {
    id: "ig-Df0UbOoRBOq",
    date: "2026-11-16T21:29:35.000Z",
    title: "Vigília em São Paulo",
    summary: "Que noite abençoada na Basílica Nossa Senhora da Penha, em São Paulo, na grande Vigília Canção Nova. A Rádio Conexão Católica fez a cobertura.",
    u: "https://www.instagram.com/reel/Df0UbOoRBOq/",
  },
];

/** Notícias recentes publicadas só no Instagram da diocese (mais novas que as do site). */
export const NOTICIAS_INSTAGRAM_SMP: NoticiaInstagram[] = [
  {
    id: "ig-DhJKMWDm-7_",
    date: "2026-12-19T21:06:28.000Z",
    title: "Dom Sílvio Pereira de Castro é ordenado bispo",
    summary:
      "O dia 19 de dezembro ficará marcado na história da nossa Igreja Particular de São Miguel Paulista como um dia de grande júbilo. Na manhã deste sábado, foi ordenado bispo Dom Sílvio Pereira de Castro, presbítero de nossa Diocese, Bispo Titular de Mauriana e nomeado Bispo Auxiliar de São Miguel Paulista. Uma alegria para toda a nossa Igreja Diocesana! Rezemos por sua vida e pelo Ministério Episcopal confiado a ele.",
    u: "https://www.instagram.com/p/DhJKMWDm-7_/",
  },
  {
    id: "ig-DgbP2wvBuCx",
    date: "2026-12-01T12:00:00-03:00",
    title: "Mons. Sílvio Pereira de Castro será ordenado bispo auxiliar da diocese",
    summary:
      "“Eis-me aqui, envia-me!” (Is 6,8). A Diocese de São Miguel Paulista convida toda a comunidade para a Ordenação Episcopal de Monsenhor Sílvio Pereira de Castro, nomeado bispo auxiliar da diocese. A celebração, presidida pelo bispo diocesano Dom Algacir Munhak, será no sábado, 19 de dezembro, às 10h, na Catedral de São Miguel Arcanjo (Praça Padre Aleixo Monteiro Mafra, 11, São Miguel Paulista).",
    u: "https://www.instagram.com/p/DgbP2wvBuCx/",
  },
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
