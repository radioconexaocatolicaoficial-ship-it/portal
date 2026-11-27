/**
 * Mapa do Catecismo da Igreja Católica (1992), com o texto oficial em português no site da Santa Sé.
 * Os títulos seguem o Catecismo; as explicações curtas são do portal.
 */

const CIC = "https://www.vatican.va/archive/cathechism_po/index_new/";

export type Trecho = { nome: string; paragrafos: string; url: string };
export type Parte = { n: number; nome: string; pergunta: string; texto: string; paragrafos: string; cor: string; trechos: Trecho[] };

export const CIC_INICIO = `${CIC}prima-pagina-cic_po.html`;
export const CIC_INDICE = `${CIC}indice_po.html`;
export const CIC_PROLOGO: Trecho = { nome: "Prólogo", paragrafos: "§ 1–25", url: `${CIC}prologo%201-25_po.html` };

export const PARTES: Parte[] = [
  {
    n: 1,
    nome: "A profissão da fé",
    pergunta: "Em que cremos?",
    texto: "Como Deus se revela e como respondemos com a fé. Explica, artigo por artigo, o Credo que rezamos na Missa.",
    paragrafos: "§ 26–1065",
    cor: "#e0a526",
    trechos: [
      { nome: "O homem é capaz de Deus", paragrafos: "§ 27–49", url: `${CIC}p1s1c1_26-49_po.html` },
      { nome: "Deus vem ao encontro do homem: a Revelação e a Escritura", paragrafos: "§ 50–141", url: `${CIC}p1s1c2_50-141_po.html` },
      { nome: "A resposta do homem a Deus: a fé", paragrafos: "§ 142–184", url: `${CIC}p1s1c3_142-184_po.html` },
      { nome: "Os símbolos da fé", paragrafos: "§ 185–197", url: `${CIC}p1s2_185-197_po.html` },
      { nome: "Creio em Deus Pai", paragrafos: "§ 198–421", url: `${CIC}p1s2c1_198-421_po.html` },
      { nome: "Creio em Jesus Cristo, Filho único de Deus", paragrafos: "§ 422–682", url: `${CIC}p1s2cap2_422-682_po.html` },
      { nome: "Creio no Espírito Santo, na Igreja e na vida eterna", paragrafos: "§ 683–1065", url: `${CIC}p1s2cap3_683-1065_po.html` },
    ],
  },
  {
    n: 2,
    nome: "A celebração do mistério cristão",
    pergunta: "Como celebramos?",
    texto: "A Liturgia e os sete sacramentos: como a salvação de Cristo chega até nós hoje.",
    paragrafos: "§ 1066–1690",
    cor: "#4f86f7",
    trechos: [
      { nome: "Introdução: por que a Liturgia", paragrafos: "§ 1066–1075", url: `${CIC}p2s1cap1_1066-1075_po.html` },
      { nome: "O mistério pascal no tempo da Igreja", paragrafos: "§ 1076–1134", url: `${CIC}p2s1cap1_1076-1134_po.html` },
      { nome: "A celebração sacramental do mistério pascal", paragrafos: "§ 1135–1209", url: `${CIC}p2s1cap2_1135-1209_po.html` },
      { nome: "Os sacramentos da iniciação: Batismo, Confirmação e Eucaristia", paragrafos: "§ 1210–1419", url: `${CIC}p2s2cap1_1210-1419_po.html` },
      { nome: "Os sacramentos de cura: Penitência e Unção dos Enfermos", paragrafos: "§ 1420–1532", url: `${CIC}p2s2cap1_1420-1532_po.html` },
      { nome: "Os sacramentos do serviço: Ordem e Matrimônio", paragrafos: "§ 1533–1666", url: `${CIC}p2s2cap3_1533-1666_po.html` },
      { nome: "Outras celebrações: sacramentais e exéquias", paragrafos: "§ 1667–1690", url: `${CIC}p2s2cap4_1667-1690_po.html` },
    ],
  },
  {
    n: 3,
    nome: "A vida em Cristo",
    pergunta: "Como vivemos?",
    texto: "A dignidade da pessoa, as virtudes, a graça e os Dez Mandamentos vividos à luz do amor.",
    paragrafos: "§ 1691–2557",
    cor: "#2fae8a",
    trechos: [
      { nome: "Introdução: a vida nova", paragrafos: "§ 1691–1698", url: `${CIC}p3-intr_1691-1698_po.html` },
      { nome: "A dignidade da pessoa humana", paragrafos: "§ 1699–1876", url: `${CIC}p3s1cap1_1699-1876_po.html` },
      { nome: "A comunidade humana", paragrafos: "§ 1877–1948", url: `${CIC}p3s1cap2_1877-1948_po.html` },
      { nome: "A salvação de Deus: a lei e a graça", paragrafos: "§ 1949–2051", url: `${CIC}p3s1cap3_1949-2051_po.html` },
      { nome: "Os Dez Mandamentos", paragrafos: "§ 2052–2082", url: `${CIC}p3s2-intr_2052-2082_po.html` },
      { nome: "Amarás o Senhor teu Deus (1º ao 3º)", paragrafos: "§ 2083–2195", url: `${CIC}p3s2cap1_2083-2195_po.html` },
      { nome: "Amarás o teu próximo (4º ao 10º)", paragrafos: "§ 2196–2557", url: `${CIC}p3s2cap2_2196-2557_po.html` },
    ],
  },
  {
    n: 4,
    nome: "A oração cristã",
    pergunta: "Como rezamos?",
    texto: "O que é rezar, os mestres da oração, as formas de oração e o Pai-Nosso explicado pedido por pedido.",
    paragrafos: "§ 2558–2865",
    cor: "#a066c9",
    trechos: [
      { nome: "O que é a oração", paragrafos: "§ 2558–2565", url: `${CIC}p4-intr_2558-2565_po.html` },
      { nome: "A revelação da oração", paragrafos: "§ 2566–2649", url: `${CIC}p4s1cap1_2566-2649_po.html` },
      { nome: "A tradição da oração", paragrafos: "§ 2650–2696", url: `${CIC}p4s1cap2_2650-2696_po.html` },
      { nome: "A vida de oração", paragrafos: "§ 2697–2758", url: `${CIC}p4s1cap3_2697-2758_po.html` },
      { nome: "A oração do Senhor: o Pai-Nosso", paragrafos: "§ 2759–2865", url: `${CIC}p4s2_2759-2865_po.html` },
    ],
  },
];
