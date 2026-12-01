export type Oracao = { id: string; nome: string; quando?: string; texto: string };

export const ORACAO = {
  sinal: {
    id: "sinal",
    nome: "Sinal da Cruz",
    texto: "Pelo sinal da Santa Cruz, livrai-nos, Deus, nosso Senhor, dos nossos inimigos.\nEm nome do Pai, e do Filho e do Espírito Santo. Amém.",
  },
  paiNosso: {
    id: "pai-nosso",
    nome: "Pai-Nosso",
    texto:
      "Pai nosso que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino; seja feita a vossa vontade, assim na terra como no céu.\nO pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.",
  },
  aveMaria: {
    id: "ave-maria",
    nome: "Ave-Maria",
    texto:
      "Ave Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus.\nSanta Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora de nossa morte. Amém.",
  },
  gloria: {
    id: "gloria",
    nome: "Glória",
    texto: "Glória ao Pai, ao Filho e ao Espírito Santo.\nComo era no princípio, agora e sempre. Amém.",
  },
  creio: {
    id: "creio",
    nome: "Creio (Símbolo dos Apóstolos)",
    texto:
      "Creio em Deus Pai todo-poderoso, criador do céu e da terra; e em Jesus Cristo, seu único Filho, nosso Senhor, que foi concebido pelo poder do Espírito Santo; nasceu da Virgem Maria; padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado; desceu à mansão dos mortos; ressuscitou ao terceiro dia; subiu aos céus, está sentado à direita de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos.\nCreio no Espírito Santo, na santa Igreja Católica, na comunhão dos santos, na remissão dos pecados, na ressurreição da carne, na vida eterna. Amém.",
  },
  fatima: {
    id: "fatima",
    nome: "Ó meu Jesus",
    texto: "Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno; levai as almas todas para o céu e socorrei principalmente as que mais precisarem.",
  },
  oferecimento: {
    id: "oferecimento",
    nome: "Oferecimento do Terço",
    texto:
      "Divino Jesus, nós vos oferecemos este terço que vamos rezar, meditando nos mistérios da nossa redenção. Concedei-nos, por intercessão da Virgem Maria, Mãe de Deus e nossa Mãe, as virtudes que nos são necessárias para bem rezá-lo e a graça de ganharmos as indulgências desta santa devoção.",
  },
  agradecimento: {
    id: "agradecimento",
    nome: "Agradecimento",
    texto:
      "Infinitas graças vos damos, soberana Rainha, pelos benefícios que todos os dias recebemos de vossas mãos liberais. Dignai-vos, agora e para sempre, tomar-nos debaixo do vosso poderoso amparo e, para mais vos obrigar, vos saudamos com uma Salve-Rainha.",
  },
  salveRainha: {
    id: "salve-rainha",
    nome: "Salve-Rainha",
    texto:
      "Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve! A vós bradamos, os degredados filhos de Eva. A vós suspiramos, gemendo e chorando neste vale de lágrimas. Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei. E depois deste desterro, mostrai-nos Jesus, bendito fruto do vosso ventre. Ó clemente, ó piedosa, ó doce sempre Virgem Maria.\nV. Rogai por nós, santa Mãe de Deus.\nR. Para que sejamos dignos das promessas de Cristo. Amém.",
  },
  eternoPai: {
    id: "eterno-pai",
    nome: "Eterno Pai",
    texto: "Eterno Pai, eu vos ofereço o Corpo e o Sangue, a Alma e a Divindade de vosso diletíssimo Filho, Nosso Senhor Jesus Cristo, em expiação dos nossos pecados e dos do mundo inteiro.",
  },
  dolorosaPaixao: {
    id: "dolorosa-paixao",
    nome: "Pela sua dolorosa Paixão",
    texto: "Pela sua dolorosa Paixão, tende misericórdia de nós e do mundo inteiro.",
  },
  deusSanto: {
    id: "deus-santo",
    nome: "Deus Santo",
    texto: "Deus Santo, Deus Forte, Deus Imortal, tende piedade de nós e do mundo inteiro.",
  },
  oSangue: {
    id: "o-sangue",
    nome: "Ó Sangue e Água",
    texto: "Ó Sangue e Água que jorrastes do Coração de Jesus como fonte de misericórdia para nós, eu confio em vós!\nJesus, eu confio em vós!",
  },
} satisfies Record<string, Oracao>;

export type Misterio = { titulo: string; ref: string; meditacao: string };
export type ConjuntoMisterios = { id: string; nome: string; dias: string; diasDaSemana: number[]; misterios: Misterio[] };

/** Os quatro conjuntos de mistérios e os dias em que se rezam (domingo = 0). */
export const MISTERIOS: ConjuntoMisterios[] = [
  {
    id: "gozosos",
    nome: "Gozosos",
    dias: "segunda e sábado",
    diasDaSemana: [1, 6],
    misterios: [
      { titulo: "A Anunciação do Anjo a Maria", ref: "Lc 1,26-38", meditacao: "Maria diz sim a Deus: “Faça-se em mim segundo a tua palavra”." },
      { titulo: "A Visitação de Maria a Isabel", ref: "Lc 1,39-56", meditacao: "Maria leva Jesus à casa da prima e a serve com alegria." },
      { titulo: "O Nascimento de Jesus em Belém", ref: "Lc 2,1-20", meditacao: "O Filho de Deus nasce pobre e é deitado numa manjedoura." },
      { titulo: "A Apresentação de Jesus no Templo", ref: "Lc 2,22-38", meditacao: "Maria e José oferecem o Menino a Deus, como mandava a Lei." },
      { titulo: "A Perda e o Encontro de Jesus no Templo", ref: "Lc 2,41-52", meditacao: "Jesus é encontrado entre os doutores, na casa do Pai." },
    ],
  },
  {
    id: "luminosos",
    nome: "Luminosos",
    dias: "quinta-feira",
    diasDaSemana: [4],
    misterios: [
      { titulo: "O Batismo de Jesus no Jordão", ref: "Mt 3,13-17", meditacao: "Do céu, o Pai proclama: “Este é o meu Filho amado”." },
      { titulo: "Jesus se revela nas Bodas de Caná", ref: "Jo 2,1-12", meditacao: "Maria nos ensina: “Fazei tudo o que ele vos disser”." },
      { titulo: "O Anúncio do Reino de Deus e o convite à conversão", ref: "Mc 1,14-15", meditacao: "“O Reino de Deus está próximo: convertei-vos e crede no Evangelho”." },
      { titulo: "A Transfiguração de Jesus", ref: "Lc 9,28-36", meditacao: "No monte, a glória de Jesus brilha diante dos discípulos." },
      { titulo: "A Instituição da Eucaristia", ref: "Mt 26,26-28", meditacao: "Jesus se dá a nós no pão e no vinho: “Isto é o meu corpo”." },
    ],
  },
  {
    id: "dolorosos",
    nome: "Dolorosos",
    dias: "terça e sexta",
    diasDaSemana: [2, 5],
    misterios: [
      { titulo: "A Agonia de Jesus no Horto das Oliveiras", ref: "Lc 22,39-46", meditacao: "“Pai, não se faça a minha vontade, mas a tua”." },
      { titulo: "A Flagelação de Jesus", ref: "Jo 19,1", meditacao: "Jesus é açoitado e suporta a dor por amor a nós." },
      { titulo: "A Coroação de espinhos", ref: "Mt 27,27-31", meditacao: "Os soldados zombam de Jesus e o coroam de espinhos." },
      { titulo: "Jesus carrega a cruz até o Calvário", ref: "Jo 19,17", meditacao: "Jesus leva a cruz e nos convida a segui-lo." },
      { titulo: "A Crucifixão e morte de Jesus", ref: "Lc 23,33-46", meditacao: "“Pai, em tuas mãos entrego o meu espírito”." },
    ],
  },
  {
    id: "gloriosos",
    nome: "Gloriosos",
    dias: "quarta e domingo",
    diasDaSemana: [3, 0],
    misterios: [
      { titulo: "A Ressurreição de Jesus", ref: "Mc 16,1-7", meditacao: "“Ele não está aqui: ressuscitou!”" },
      { titulo: "A Ascensão de Jesus ao Céu", ref: "At 1,9-11", meditacao: "Jesus sobe ao Pai e promete voltar." },
      { titulo: "A Vinda do Espírito Santo", ref: "At 2,1-4", meditacao: "O Espírito desce sobre Maria e os apóstolos reunidos." },
      { titulo: "A Assunção de Maria ao Céu", ref: "Ap 12,1", meditacao: "Maria é levada ao céu em corpo e alma." },
      { titulo: "A Coroação de Maria, Rainha do céu e da terra", ref: "Ap 12,1", meditacao: "Maria, nossa Mãe, reina com o seu Filho." },
    ],
  },
];

export const conjuntoDoDia = (diaDaSemana: number) => MISTERIOS.find((c) => c.diasDaSemana.includes(diaDaSemana)) ?? MISTERIOS[0];

/** Uma oração do terço, com a conta em que se reza (null = na corrente, sem conta). */
export type Passo = { conta: string | null; nome: string; texto: string; nota?: string; misterio?: number };

const ORDINAIS = ["Primeiro", "Segundo", "Terceiro", "Quarto", "Quinto"];
const p = (o: Oracao, conta: string | null, extra: Partial<Passo> = {}): Passo => ({ conta, nome: o.nome, texto: o.texto, ...extra });
/** Conta grande que abre cada dezena: a primeira fica no pingente, as outras entre as dezenas. */
const contaGrande = (k: number) => (k === 0 ? "g2" : `gl${k - 1}`);

export function passosDoTerco(c: ConjuntoMisterios): Passo[] {
  const passos: Passo[] = [
    p(ORACAO.sinal, "cruz", { nota: "Início" }),
    p(ORACAO.oferecimento, "cruz", { nota: "Início" }),
    p(ORACAO.creio, "cruz", { nota: "Na cruz" }),
    p(ORACAO.paiNosso, "g1", { nota: "Conta grande" }),
    ...["pela fé", "pela esperança", "pela caridade"].map((intencao, i) => p(ORACAO.aveMaria, `p${i + 1}`, { nota: `Ave-Maria ${i + 1} de 3, ${intencao}` })),
    p(ORACAO.gloria, "g2", { nota: "Antes do primeiro mistério" }),
  ];
  c.misterios.forEach((m, k) => {
    passos.push(
      {
        conta: contaGrande(k),
        nome: `${ORDINAIS[k]} mistério ${c.nome.toLowerCase().replace(/s$/, "")}: ${m.titulo}`,
        texto: `${m.meditacao}\n(${m.ref})`,
        nota: `Mistérios ${c.nome}`,
        misterio: k,
      },
      p(ORACAO.paiNosso, contaGrande(k), { nota: `${k + 1}º mistério`, misterio: k }),
      ...Array.from({ length: 10 }, (_, i) => p(ORACAO.aveMaria, `d${k}-${i}`, { nota: `${k + 1}º mistério · Ave-Maria ${i + 1} de 10`, misterio: k })),
      p(ORACAO.gloria, `d${k}-9`, { nota: `${k + 1}º mistério`, misterio: k }),
      p(ORACAO.fatima, `d${k}-9`, { nota: `${k + 1}º mistério`, misterio: k }),
    );
  });
  passos.push(p(ORACAO.agradecimento, "medalha", { nota: "Final" }), p(ORACAO.salveRainha, "medalha", { nota: "Final" }), p(ORACAO.sinal, "cruz", { nota: "Final" }));
  return passos;
}

export function passosDaMisericordia(): Passo[] {
  const passos: Passo[] = [p(ORACAO.sinal, "cruz", { nota: "Início" }), p(ORACAO.paiNosso, "g1", { nota: "Início" }), p(ORACAO.aveMaria, "p1", { nota: "Início" }), p(ORACAO.creio, "p2", { nota: "Início" })];
  for (let k = 0; k < 5; k++) {
    passos.push(
      p(ORACAO.eternoPai, contaGrande(k), { nota: `${k + 1}ª dezena · conta grande`, misterio: k }),
      ...Array.from({ length: 10 }, (_, i) => p(ORACAO.dolorosaPaixao, `d${k}-${i}`, { nota: `${k + 1}ª dezena · ${i + 1} de 10`, misterio: k })),
    );
  }
  passos.push(...[1, 2, 3].map((n) => p(ORACAO.deusSanto, "medalha", { nota: `Final · ${n} de 3` })), p(ORACAO.oSangue, "medalha", { nota: "Final" }), p(ORACAO.sinal, "cruz", { nota: "Final" }));
  return passos;
}

export const PRINCIPAIS: Oracao[] = [
  ORACAO.sinal,
  ORACAO.paiNosso,
  ORACAO.aveMaria,
  ORACAO.gloria,
  ORACAO.creio,
  ORACAO.salveRainha,
  {
    id: "santo-anjo",
    nome: "Santo Anjo",
    quando: "Ao acordar e ao deitar",
    texto: "Santo Anjo do Senhor, meu zeloso guardador, se a ti me confiou a piedade divina, sempre me rege, me guarda, me governa e me ilumina. Amém.",
  },
  {
    id: "vinde-espirito",
    nome: "Vinde, Espírito Santo",
    quando: "Antes de estudar, trabalhar ou decidir",
    texto:
      "Vinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do vosso amor.\nV. Enviai o vosso Espírito e tudo será criado.\nR. E renovareis a face da terra.\nOremos: Ó Deus, que instruístes os corações dos vossos fiéis com a luz do Espírito Santo, concedei-nos que, no mesmo Espírito, saibamos o que é reto e gozemos sempre de suas consolações. Por Cristo, Senhor nosso. Amém.",
  },
  {
    id: "angelus",
    nome: "O Anjo do Senhor (Angelus)",
    quando: "Às 6h, ao meio-dia e às 18h",
    texto:
      "V. O Anjo do Senhor anunciou a Maria.\nR. E ela concebeu do Espírito Santo.\nAve Maria…\nV. Eis aqui a serva do Senhor.\nR. Faça-se em mim segundo a vossa palavra.\nAve Maria…\nV. E o Verbo se fez carne.\nR. E habitou entre nós.\nAve Maria…\nV. Rogai por nós, santa Mãe de Deus.\nR. Para que sejamos dignos das promessas de Cristo.\nOremos: Infundi, Senhor, a vossa graça em nossas almas, para que nós, que pela anunciação do Anjo conhecemos a encarnação de Jesus Cristo, vosso Filho, por sua paixão e morte na cruz sejamos conduzidos à glória da ressurreição. Pelo mesmo Cristo, Senhor nosso. Amém.",
  },
  {
    id: "contricao",
    nome: "Ato de Contrição",
    quando: "No exame de consciência e na Confissão",
    texto:
      "Senhor meu Jesus Cristo, Deus e homem verdadeiro, Criador e Redentor meu, por serdes vós quem sois, sumamente bom e digno de ser amado sobre todas as coisas, e porque vos amo e estimo, pesa-me, Senhor, de todo o meu coração, de vos ter ofendido; e proponho firmemente, ajudado com os auxílios da vossa divina graça, emendar-me e nunca mais vos tornar a ofender. Espero alcançar o perdão das minhas culpas pela vossa infinita misericórdia. Amém.",
  },
  {
    id: "lembrai-vos",
    nome: "Lembrai-vos",
    quando: "Nas horas difíceis",
    texto:
      "Lembrai-vos, ó piíssima Virgem Maria, que nunca se ouviu dizer que algum daqueles que têm recorrido à vossa proteção, implorado a vossa assistência e reclamado o vosso socorro, fosse por vós desamparado. Animado eu, pois, com igual confiança, a vós, ó Virgem entre todas singular, como a Mãe recorro, de vós me valho e, gemendo sob o peso dos meus pecados, me prostro a vossos pés. Não desprezeis as minhas súplicas, ó Mãe do Verbo de Deus humanado, mas dignai-vos de as ouvir propícia e de me alcançar o que vos rogo. Amém.",
  },
  {
    id: "consagracao",
    nome: "Consagração a Nossa Senhora",
    quando: "Para começar o dia",
    texto:
      "Ó Senhora minha, ó minha Mãe, eu me ofereço todo a vós e, em prova da minha devoção para convosco, vos consagro neste dia os meus olhos, os meus ouvidos, a minha boca, o meu coração e inteiramente todo o meu ser. E porque assim sou vosso, ó incomparável Mãe, guardai-me e defendei-me como coisa e propriedade vossa. Amém.",
  },
  {
    id: "sao-miguel",
    nome: "São Miguel Arcanjo",
    quando: "Pedindo proteção",
    texto:
      "São Miguel Arcanjo, defendei-nos no combate; sede o nosso refúgio contra as maldades e ciladas do demônio. Ordene-lhe Deus, instantemente o pedimos; e vós, príncipe da milícia celeste, pela virtude divina, precipitai no inferno a Satanás e aos outros espíritos malignos que andam pelo mundo para perder as almas. Amém.",
  },
  {
    id: "eterno-descanso",
    nome: "Pelos falecidos",
    quando: "Lembrando quem já partiu",
    texto: "Dai-lhes, Senhor, o descanso eterno, e brilhe para eles a vossa luz. Descansem em paz. Amém.",
  },
];

export const CRIANCAS: Oracao[] = [
  { id: "c-sinal", nome: "Sinal da Cruz", quando: "Para começar a rezar", texto: "Em nome do Pai, e do Filho e do Espírito Santo. Amém." },
  {
    id: "c-manha",
    nome: "Bom dia, Jesus",
    quando: "Ao acordar",
    texto: "Bom dia, Jesus! Obrigado por esta noite e por mais um dia. Abençoa a minha família, os meus amigos e tudo o que eu fizer hoje. Ajuda-me a ser bom como tu. Amém.",
  },
  {
    id: "c-anjo",
    nome: "Santo Anjo",
    quando: "De manhã e à noite",
    texto: "Santo Anjo do Senhor, meu zeloso guardador, se a ti me confiou a piedade divina, sempre me rege, me guarda, me governa e me ilumina. Amém.",
  },
  {
    id: "c-refeicao",
    nome: "Antes das refeições",
    quando: "À mesa, com a família",
    texto: "Abençoai, Senhor, a nós e a estes alimentos que vamos tomar. Dai pão a quem tem fome e fome de justiça a quem tem pão. Amém.",
  },
  {
    id: "c-depois",
    nome: "Depois das refeições",
    quando: "Para agradecer",
    texto: "Nós vos damos graças, Senhor, por todos os vossos benefícios, vós que viveis e reinais para sempre. Amém.",
  },
  {
    id: "c-maria",
    nome: "Para Nossa Senhora",
    quando: "A qualquer hora",
    texto: "Ó minha Mãe do céu, eu te dou o meu coração. Segura a minha mão e me leva sempre para perto de Jesus. Amém.",
  },
  {
    id: "c-perdao",
    nome: "Pedindo perdão",
    quando: "Quando eu errar",
    texto: "Meu Deus, eu me arrependo de todo o coração de vos ter ofendido, porque sois tão bom e amável. Prometo, com a vossa graça, esforçar-me para ser bom. Meu Jesus, misericórdia!",
  },
  {
    id: "c-noite",
    nome: "Boa noite, Jesus",
    quando: "Antes de dormir",
    texto:
      "Jesus, obrigado por este dia. Perdoa o que eu fiz de errado e cuida de mim enquanto eu durmo. Abençoa o papai, a mamãe e todos que eu amo.\nCom Deus me deito, com Deus me levanto, com a graça de Deus e do Espírito Santo. Nossa Senhora me cubra com o seu manto. Amém.",
  },
];
