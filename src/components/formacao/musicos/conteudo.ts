/** Formação litúrgica para músicos. As citações seguem o texto oficial em português (ou a tradução do italiano, quando não há versão portuguesa no Vaticano). */

export type Fonte = string;

export type Postura = { titulo: string; texto: string; fonte?: Fonte };

export const POSTURA: Postura[] = [
  {
    titulo: "Ministério, não apresentação",
    texto: "O músico serve à oração da assembleia. A música tem uma “função ministerial” no culto: está a serviço do rito, não o rito a serviço da música.",
    fonte: "SC 112; Tra le sollecitudini 23",
  },
  {
    titulo: "Quem canta é o povo",
    texto: "Escolha cantos que a assembleia conhece e consegue cantar. O ministério de música sustenta e anima, mas a meta é a participação ativa de todos.",
    fonte: "SC 114 e 121; Catecismo 1157",
  },
  {
    titulo: "O texto vem primeiro",
    texto: "O canto litúrgico é oração cantada: a letra precisa ser entendida. Os textos devem estar de acordo com a doutrina católica e inspirar-se na Escritura e nas fontes litúrgicas.",
    fonte: "SC 121; Catecismo 1158",
  },
  {
    titulo: "Instrumento sustenta, não encobre",
    texto: "O som dos instrumentos deve sustentar as vozes, nunca cobri-las a ponto de dificultar a compreensão do texto. Cuide do volume e da mesa de som.",
    fonte: "Musicam Sacram 64; Tra le sollecitudini 16",
  },
  {
    titulo: "Silêncio quando o padre reza",
    texto: "Durante as orações do sacerdote (coleta, oração eucarística, oração depois da comunhão) os instrumentos se calam: nada de fundo musical sob a consagração.",
    fonte: "Musicam Sacram 64; IGMR 32",
  },
  {
    titulo: "Não se canta qualquer coisa",
    texto: "Na liturgia não vale qualquer canto: texto, melodia e execução devem corresponder ao mistério celebrado, à parte do rito e ao tempo litúrgico.",
    fonte: "Sacramentum Caritatis 42",
  },
  {
    titulo: "Preparar e ensaiar",
    texto: "Leia as leituras do domingo antes de escolher o repertório, combine com o padre e a equipe de liturgia e ensaie. Improviso genérico empobrece a celebração.",
    fonte: "Musicam Sacram 67; Sacramentum Caritatis 42",
  },
  { titulo: "O músico também reza", texto: "Chegue cedo, reze antes, participe das respostas e dos gestos, escute a Palavra e comungue. Discrição no lugar, nas roupas e nas conversas.", fonte: "Musicam Sacram 67" },
];

export type Parte = { id: string; nome: string; rito: string; oQue: string; cantar: string; evite: string; fonte: Fonte };

export const PARTES: Parte[] = [
  {
    id: "entrada",
    nome: "Canto de entrada",
    rito: "Ritos iniciais",
    oQue: "Abre a celebração, une a assembleia e introduz no mistério do dia ou do tempo litúrgico, acompanhando a procissão do sacerdote e dos ministros.",
    cantar: "Um canto ligado ao tempo litúrgico ou à festa, que o povo conheça. Termina quando o sacerdote chega ao altar e o venera.",
    evite: "Cantos de louvor genéricos sem relação com o dia; prolongar o canto depois que a procissão terminou.",
    fonte: "IGMR 47-48; Musicam Sacram 32",
  },
  {
    id: "kyrie",
    nome: "Ato penitencial e Senhor, tende piedade",
    rito: "Ritos iniciais",
    oQue: "Aclamação ao Senhor e súplica de misericórdia. O Kyrie é cantado normalmente por todos, em diálogo entre cantor e povo.",
    cantar: "O texto do “Senhor, tende piedade” em forma de diálogo, breve e simples.",
    evite: "Trocar por um canto de perdão com outro texto ou transformá-lo em momento longo de emoção.",
    fonte: "IGMR 52",
  },
  {
    id: "gloria",
    nome: "Glória",
    rito: "Ritos iniciais",
    oQue: "Hino antiquíssimo com que a Igreja glorifica a Deus Pai e ao Cordeiro. É cantado aos domingos (fora do Advento e da Quaresma), nas solenidades e festas.",
    cantar: "O texto do Glória, integral. Pode ser cantado por todos, alternando com o coro, ou só pelo coro.",
    evite: "Substituir por outro canto de louvor: o texto deste hino não pode ser trocado por outro. Não se canta no Advento nem na Quaresma.",
    fonte: "IGMR 53",
  },
  {
    id: "salmo",
    nome: "Salmo responsorial",
    rito: "Liturgia da Palavra",
    oQue: "Parte integrante da Liturgia da Palavra: é a própria Palavra de Deus respondida pela assembleia. Convém que seja cantado, ao menos o refrão do povo.",
    cantar: "O salmo do Lecionário do dia, proclamado do ambão pelo salmista, com o refrão cantado pelo povo.",
    evite: "Trocar o salmo por um canto qualquer de meditação. A Instrução só admite alternativas tiradas do Gradual Romano ou do Gradual Simples.",
    fonte: "IGMR 61",
  },
  {
    id: "aclamacao",
    nome: "Aclamação ao Evangelho",
    rito: "Liturgia da Palavra",
    oQue: "Com ela a assembleia acolhe e saúda o Senhor que vai falar no Evangelho, e professa a fé cantando. Todos ficam de pé.",
    cantar: "O Aleluia com o versículo próprio do Lecionário. Na Quaresma, em vez do Aleluia, outra aclamação (“Louvor e glória a ti, Senhor…”).",
    evite: "Cantar Aleluia na Quaresma; usar um canto longo que atrase a proclamação do Evangelho.",
    fonte: "IGMR 62",
  },
  {
    id: "ofertorio",
    nome: "Canto da preparação das oferendas",
    rito: "Liturgia Eucarística",
    oQue: "Acompanha a procissão das oferendas e dura ao menos até que os dons estejam sobre o altar. É também um dos momentos em que o instrumento pode tocar sozinho.",
    cantar: "Um canto sobre a oferta da vida, a partilha ou o tema do dia. Também pode haver música instrumental.",
    evite: "Estender o canto depois que o sacerdote já terminou as orações da preparação dos dons.",
    fonte: "IGMR 74; Musicam Sacram 65",
  },
  {
    id: "santo",
    nome: "Santo",
    rito: "Liturgia Eucarística",
    oQue: "Aclamação de toda a assembleia unida aos anjos, no fim do Prefácio. Faz parte da própria Oração Eucarística e é cantado por todo o povo com o sacerdote.",
    cantar: "O texto litúrgico do Santo (“Santo, santo, santo, Senhor Deus do universo…”), sem acréscimos.",
    evite: "Cantos com outra letra no lugar do Santo; arranjos que só o coro consegue cantar.",
    fonte: "IGMR 79b; Musicam Sacram 29",
  },
  {
    id: "consagracao",
    nome: "Oração Eucarística e consagração",
    rito: "Liturgia Eucarística",
    oQue: "O centro e ápice da celebração. A natureza das partes presidenciais exige que todos escutem com atenção: os instrumentos ficam em silêncio.",
    cantar: "Somente as aclamações previstas: o Santo, a aclamação depois da consagração (“Anunciamos, Senhor, a vossa morte…”) e o Amém final.",
    evite: "Fundo musical ou dedilhado durante a Oração Eucarística; cantos de adoração no momento da elevação.",
    fonte: "IGMR 32 e 79; Musicam Sacram 64",
  },
  {
    id: "cordeiro",
    nome: "Cordeiro de Deus",
    rito: "Rito da Comunhão",
    oQue: "Acompanha a fração do pão. Repete-se quantas vezes for necessário até o fim da fração, concluindo com “dai-nos a paz”.",
    cantar: "O texto do Cordeiro de Deus. Não deve ser substituído por outros cantos.",
    evite: "Começar antes da fração ou trocar por um canto de paz. O abraço da paz não tem canto próprio.",
    fonte: "IGMR 83 e 366",
  },
  {
    id: "comunhao",
    nome: "Canto da Comunhão",
    rito: "Rito da Comunhão",
    oQue: "Exprime pela unidade das vozes a união espiritual dos que comungam e torna mais fraterna a procissão. Começa quando o sacerdote comunga.",
    cantar: "Um canto eucarístico ou ligado ao Evangelho do dia, prolongado enquanto os fiéis comungam. O instrumento também pode tocar sozinho.",
    evite: "Músicos que deixam de comungar para não interromper o canto: organizem-se para comungar também.",
    fonte: "IGMR 86-87; Musicam Sacram 65",
  },
  {
    id: "pos-comunhao",
    nome: "Depois da Comunhão",
    rito: "Rito da Comunhão",
    oQue: "Terminada a distribuição, o sacerdote e os fiéis podem rezar em silêncio por algum tempo. Se for oportuno, toda a assembleia pode cantar um salmo, hino ou canto de louvor.",
    cantar: "Silêncio, ou um hino de ação de graças breve e cantado por todos.",
    evite: "Emendar uma música atrás da outra sem deixar espaço para o silêncio.",
    fonte: "IGMR 88",
  },
  {
    id: "final",
    nome: "Canto final",
    rito: "Ritos finais",
    oQue: "O Missal não prevê um canto final obrigatório: depois da bênção e da despedida, o costume é um canto ou música instrumental enquanto o povo sai.",
    cantar: "Um canto de envio, mariano ou do tempo litúrgico. Instrumental também é possível (exceto no Advento, na Quaresma, no Tríduo e nas missas de defuntos).",
    evite: "Começar antes da despedida do diácono ou do sacerdote.",
    fonte: "Musicam Sacram 65-66",
  },
];

export type Tempo = { id: string; nome: string; cor: string; corNome: string; texto: string; regras: string[]; fonte: Fonte };

export const TEMPOS: Tempo[] = [
  {
    id: "advento",
    nome: "Advento",
    cor: "#6b3fa0",
    corNome: "Roxo",
    texto: "Espera alegre e sóbria: a música prepara o Natal sem antecipá-lo.",
    regras: ["Órgão e instrumentos com moderação.", "Não se canta o Glória aos domingos.", "Instrumento sozinho não é permitido.", "No 3º domingo (Gaudete) pode-se usar a cor rósea."],
    fonte: "IGMR 53 e 313; Musicam Sacram 66",
  },
  {
    id: "natal",
    nome: "Natal",
    cor: "#e8b84a",
    corNome: "Branco",
    texto: "A alegria do Deus que se faz menino: o Glória volta com festa.",
    regras: ["Glória cantado com solenidade.", "Cantos natalinos tradicionais têm lugar próprio.", "Instrumentos e órgão sem restrição especial."],
    fonte: "IGMR 53",
  },
  {
    id: "quaresma",
    nome: "Quaresma",
    cor: "#6b3fa0",
    corNome: "Roxo",
    texto: "Tempo de conversão e despojamento: o silêncio também é música.",
    regras: ["Não se canta Aleluia nem Glória.", "Instrumentos só para sustentar o canto.", "Exceções: 4º domingo (Laetare), solenidades e festas.", "Nada de instrumento tocando sozinho."],
    fonte: "IGMR 62 e 313; Musicam Sacram 66",
  },
  {
    id: "triduo",
    nome: "Tríduo Pascal",
    cor: "#b3261e",
    corNome: "Branco e vermelho",
    texto: "Quinta à noite, Sexta da Paixão e Vigília Pascal: o ápice do ano litúrgico.",
    regras: [
      "Quinta-feira Santa: canta-se o Glória e tocam-se os sinos, que depois se calam até a Vigília.",
      "Até a Vigília, instrumentos apenas para sustentar o canto.",
      "Sexta-feira da Paixão: celebração sóbria, de preferência com canto sem acompanhamento.",
      "Vigília: o Glória e o Aleluia voltam com toda a força.",
    ],
    fonte: "Musicam Sacram 66; Carta Paschalis Sollemnitatis 50",
  },
  {
    id: "pascoa",
    nome: "Páscoa",
    cor: "#e8b84a",
    corNome: "Branco",
    texto: "Cinquenta dias de festa até Pentecostes: o Aleluia é o canto deste tempo.",
    regras: ["Aleluia em destaque, inclusive na despedida da Oitava e de Pentecostes.", "Glória todos os domingos.", "Repertório pascal e do Espírito Santo."],
    fonte: "IGMR 53 e 62",
  },
  {
    id: "comum",
    nome: "Tempo Comum",
    cor: "#2e7d4f",
    corNome: "Verde",
    texto: "O seguimento de Jesus no dia a dia: a escolha dos cantos parte do Evangelho do domingo.",
    regras: ["Glória aos domingos.", "Escolha os cantos a partir das leituras.", "Bom tempo para ensinar cantos novos à assembleia."],
    fonte: "Sacramentum Caritatis 42",
  },
  {
    id: "defuntos",
    nome: "Missas de defuntos",
    cor: "#3a3a3a",
    corNome: "Roxo ou preto",
    texto: "Esperança na ressurreição, com sobriedade e consolo.",
    regras: ["Instrumento sozinho não é permitido.", "Cantos de esperança cristã, não músicas preferidas do falecido sem sentido litúrgico.", "Sem Glória."],
    fonte: "Musicam Sacram 66",
  },
];

export const INSTRUMENTOS = {
  citacao:
    "Tenha-se em grande apreço na Igreja latina o órgão de tubos, instrumento musical tradicional e cujo som é capaz de dar às cerimónias do culto um esplendor extraordinário e elevar poderosamente o espírito para Deus. Podem utilizar-se no culto divino outros instrumentos, segundo o parecer e com o consentimento da autoridade territorial competente, […] contanto que esses instrumentos estejam adaptados ou sejam adaptáveis ao uso sacro, não desdigam da dignidade do templo e favoreçam realmente a edificação dos fiéis.",
  colunas: [
    {
      id: "honra",
      titulo: "Lugar de honra",
      texto: "O órgão de tubos é o instrumento tradicional da Igreja latina. Onde não há órgão, o teclado com timbre de órgão cumpre bem a função de sustentar o canto.",
      fonte: "SC 120; Musicam Sacram 62",
    },
    {
      id: "criterio",
      titulo: "Admitidos com critério",
      texto:
        "Violão, teclado, flauta, violino, cordas e outros podem ser usados, a juízo da Conferência dos Bispos e do bispo diocesano, desde que sejam adequados ao uso sacro, dignos do templo e ajudem a rezar. Leva-se em conta a índole e a tradição de cada povo.",
      fonte: "SC 120; Musicam Sacram 63; IGMR 393",
    },
    {
      id: "fora",
      titulo: "Fora da liturgia",
      texto:
        "Instrumentos que, no juízo e no uso comum, são próprios da música profana devem ficar fora das ações litúrgicas. Também o modo de tocar conta: ritmo de show, solos virtuosos e volume excessivo não servem ao rito.",
      fonte: "Musicam Sacram 63; Tra le sollecitudini 19-20",
    },
  ],
  regras: [
    { texto: "Os instrumentos acompanham o canto para sustentar as vozes e facilitar a participação, sem cobrir o texto.", fonte: "Musicam Sacram 64" },
    { texto: "Calam-se quando o sacerdote ou outro ministro diz em voz alta um texto próprio da sua função.", fonte: "Musicam Sacram 64" },
    { texto: "Podem tocar sozinhos no início (antes de o sacerdote chegar ao altar), no ofertório, na comunhão e no fim da missa.", fonte: "Musicam Sacram 65" },
    { texto: "Não tocam sozinhos no Advento, na Quaresma, no Tríduo e nas missas e ofícios de defuntos.", fonte: "Musicam Sacram 66" },
    { texto: "No Advento, usam-se com moderação; na Quaresma, só para sustentar o canto (exceto o 4º domingo, solenidades e festas).", fonte: "IGMR 313" },
    { texto: "Organistas e músicos devem dominar o instrumento e conhecer o espírito da liturgia, mesmo quando improvisam.", fonte: "Musicam Sacram 67" },
  ],
  historia:
    "Em 1903, São Pio X proibiu nas igrejas o piano e “instrumentos fragorosos” como tambor, bombo e pratos (Tra le sollecitudini 19). O Concílio Vaticano II manteve o primado do órgão, mas abriu a porta a outros instrumentos, deixando o discernimento às conferências episcopais, segundo a cultura de cada povo (SC 120). O critério não é o instrumento em si, mas se ele serve à oração e à dignidade do rito.",
};

export type Documento = { id: string; nome: string; tipo: string; autor: string; ano: number; resumo: string; trechos: { n: string; texto: string }[]; link?: string; idioma?: string };

export const DOCUMENTOS: Documento[] = [
  {
    id: "sc",
    nome: "Sacrosanctum Concilium",
    tipo: "Constituição do Concílio Vaticano II sobre a Sagrada Liturgia",
    autor: "Concílio Vaticano II",
    ano: 1963,
    resumo: "O documento-base da reforma litúrgica. O capítulo VI (números 112 a 121) trata da música sacra: seu valor, o canto gregoriano, o canto popular, os instrumentos e os compositores.",
    trechos: [
      {
        n: "112",
        texto:
          "A música sacra será, por isso, tanto mais santa quanto mais intimamente unida estiver à acção litúrgica, quer como expressão delicada da oração, quer como factor de comunhão, quer como elemento de maior solenidade nas funções sagradas.",
      },
      { n: "113", texto: "A acção litúrgica reveste-se de maior nobreza quando é celebrada de modo solene com canto, com a presença dos ministros sagrados e a participação activa do povo." },
      {
        n: "116",
        texto:
          "A Igreja reconhece como canto próprio da liturgia romana o canto gregoriano; terá este, por isso, na acção litúrgica, em igualdade de circunstâncias, o primeiro lugar. Não se excluem todos os outros géneros de música sacra, mormente a polifonia.",
      },
      { n: "118", texto: "Promova-se muito o canto popular religioso, para que os fiéis possam cantar tanto nos exercícios piedosos e sagrados como nas próprias acções litúrgicas." },
      { n: "121", texto: "Os textos destinados ao canto sacro devem estar de acordo com a doutrina católica e inspirar-se sobretudo na Sagrada Escritura e nas fontes litúrgicas." },
    ],
    link: "https://www.vatican.va/archive/hist_councils/ii_vatican_council/documents/vat-ii_const_19631204_sacrosanctum-concilium_po.html",
  },
  {
    id: "ms",
    nome: "Musicam Sacram",
    tipo: "Instrução sobre a música na liturgia",
    autor: "Sagrada Congregação dos Ritos",
    ano: 1967,
    resumo: "Aplica o Concílio à prática: os graus de participação no canto da missa, o papel do coro e do povo e, nos números 62 a 67, as normas sobre os instrumentos musicais.",
    trechos: [
      { n: "5", texto: "A ação litúrgica reveste uma forma mais nobre quando é celebrada com canto, com os ministros de cada grau exercendo o seu ofício e com a participação do povo." },
      { n: "63", texto: "Os instrumentos que, segundo o juízo e o uso comum, são próprios da música profana sejam mantidos completamente fora de toda ação litúrgica e dos pios exercícios." },
      { n: "64", texto: "O seu som não deve cobrir as vozes, tornando difícil a compreensão do texto; os instrumentos calem-se quando o sacerdote ou um ministro profere em voz alta um texto que lhe é próprio." },
      { n: "67", texto: "É indispensável que os organistas e os demais músicos, além de possuírem a devida perícia no seu instrumento, conheçam e penetrem intimamente o espírito da sagrada liturgia." },
    ],
    link: "https://www.vatican.va/archive/hist_councils/ii_vatican_council/documents/vat-ii_instr_19670305_musicam-sacram_it.html",
    idioma: "em italiano",
  },
  {
    id: "igmr",
    nome: "Instrução Geral do Missal Romano (IGMR)",
    tipo: "Introdução normativa do Missal Romano",
    autor: "Santa Sé",
    ano: 2002,
    resumo: "As normas de como se celebra a missa. Explica cada parte do rito e o canto que lhe corresponde (números 39 a 41, 47 a 88), o lugar do coro (312) e o uso do órgão e dos instrumentos (313).",
    trechos: [
      { n: "40", texto: "Dê-se, portanto, grande valor ao uso do canto na celebração da Missa, tendo em vista a índole do povo e as possibilidades de cada assembleia litúrgica." },
      { n: "53", texto: "O texto deste hino [o Glória] não pode ser substituído por outro." },
      {
        n: "313",
        texto: "No tempo do Advento, use-se o órgão e outros instrumentos com moderação. No tempo da Quaresma, só é permitido tocá-los para sustentar o canto; excetuam-se o domingo Laetare, as solenidades e as festas.",
      },
      { n: "366", texto: "Não é lícito substituir por outros cantos os que estão no Ordinário da Missa, como, por exemplo, o Cordeiro de Deus." },
    ],
  },
  {
    id: "tls",
    nome: "Tra le sollecitudini",
    tipo: "Motu proprio sobre a música sacra",
    autor: "São Pio X",
    ano: 1903,
    resumo: "O primeiro grande documento moderno sobre música sacra. Define as três qualidades que ela deve ter: santidade, arte verdadeira e universalidade, critérios retomados por todos os papas depois dele.",
    trechos: [
      {
        n: "2",
        texto:
          "A música sacra deve possuir, em grau eminente, as qualidades próprias da liturgia, e nomeadamente a santidade e a delicadeza das formas, donde resulta espontaneamente outra característica, a universalidade.",
      },
      { n: "16", texto: "Como o canto tem de ouvir-se sempre, o órgão e os instrumentos devem simplesmente sustentá-lo, e nunca encobri-lo." },
      { n: "23", texto: "A música é que é parte da liturgia e sua humilde serva." },
    ],
    link: "https://www.vatican.va/content/pius-x/pt/motu_proprio/documents/hf_p-x_motu-proprio_19031122_sollecitudini.html",
  },
  {
    id: "msd",
    nome: "Musicae Sacrae Disciplina",
    tipo: "Encíclica sobre a música sacra",
    autor: "Pio XII",
    ano: 1955,
    resumo: "Aprofunda a dignidade da música sacra como verdadeiro apostolado, confirma o primado do órgão e reconhece o valor dos instrumentos de arco e do canto popular religioso.",
    trechos: [],
    link: "https://www.vatican.va/content/pius-xii/pt/encyclicals/documents/hf_p-xii_enc_25121955_musicae-sacrae.html",
  },
  {
    id: "cic",
    nome: "Catecismo da Igreja Católica",
    tipo: "Números 1156 a 1158: canto e música",
    autor: "São João Paulo II",
    ano: 1992,
    resumo: "Resume a doutrina sobre o canto na liturgia e dá três critérios para a música litúrgica: beleza expressiva da oração, participação unânime da assembleia e caráter solene da celebração.",
    trechos: [
      { n: "1156", texto: "Quem canta, reza duas vezes." },
      {
        n: "1157",
        texto:
          "O canto e a música desempenham a sua função de sinais, dum modo tanto mais significativo, quanto «mais intimamente estiverem unidos à acção litúrgica», segundo três critérios principais: a beleza expressiva da oração, a participação unânime da assembleia nos momentos previstos e o carácter solene da celebração.",
      },
    ],
    link: "https://www.vatican.va/archive/cathechism_po/index_new/p2s1cap2_1135-1209_po.html",
  },
  {
    id: "quirografo",
    nome: "Quirógrafo sobre a música sacra",
    tipo: "Carta no centenário de Tra le sollecitudini",
    autor: "São João Paulo II",
    ano: 2003,
    resumo: "Cem anos depois de Pio X, retoma seus critérios (santidade, arte verdadeira e universalidade), pede formação musical e litúrgica para os músicos e lembra que nem toda música serve para a liturgia.",
    trechos: [],
    link: "https://www.vatican.va/content/john-paul-ii/pt/letters/2003/documents/hf_jp-ii_let_20031203_musica-sacra.html",
  },
  {
    id: "sacramentum",
    nome: "Sacramentum Caritatis",
    tipo: "Exortação apostólica sobre a Eucaristia",
    autor: "Bento XVI",
    ano: 2007,
    resumo: "No número 42, sobre o canto litúrgico: nem todo canto vale o mesmo na liturgia, é preciso evitar a improvisação genérica e valorizar o canto gregoriano.",
    trechos: [
      {
        n: "42",
        texto:
          "Verdadeiramente, em liturgia, não podemos dizer que tanto vale um cântico como outro; a propósito, é necessário evitar a improvisação genérica ou a introdução de géneros musicais que não respeitem o sentido da liturgia.",
      },
      { n: "42", texto: "Tudo — no texto, na melodia, na execução — deve corresponder ao sentido do mistério celebrado, às várias partes do rito e aos diferentes tempos litúrgicos." },
    ],
    link: "https://www.vatican.va/content/benedict-xvi/pt/apost_exhortations/documents/hf_ben-xvi_exh_20070222_sacramentum-caritatis.html",
  },
  {
    id: "dd",
    nome: "Desiderio Desideravi",
    tipo: "Carta apostólica sobre a formação litúrgica",
    autor: "Papa Francisco",
    ano: 2022,
    resumo: "Sobre a beleza e a verdade da celebração. Pede formação litúrgica de todo o povo de Deus e uma “arte de celebrar” que não seja espetáculo, mas obediência ao rito.",
    trechos: [],
    link: "https://www.vatican.va/content/francesco/pt/apost_letters/documents/20220629-lettera-ap-desiderio-desideravi.html",
  },
  {
    id: "cnbb",
    nome: "A música litúrgica no Brasil",
    tipo: "Estudos da CNBB 79",
    autor: "CNBB",
    ano: 1998,
    resumo: "A aplicação dessas orientações à realidade brasileira: critérios para escolher cantos, o papel do ministério de música e a valorização do Hinário Litúrgico da CNBB.",
    trechos: [],
  },
];

export type Pergunta = { pergunta: string; opcoes: string[]; certa: number; explicacao: string };

export const QUIZ: Pergunta[] = [
  {
    pergunta: "Qual instrumento o Concílio Vaticano II diz que deve ter “grande apreço” na Igreja latina?",
    opcoes: ["O violão", "O órgão de tubos", "O piano"],
    certa: 1,
    explicacao: "SC 120 chama o órgão de tubos de instrumento tradicional, capaz de elevar o espírito para Deus.",
  },
  {
    pergunta: "Pode-se trocar o Glória por outro canto de louvor?",
    opcoes: ["Sim, se for alegre", "Só aos domingos", "Não, o texto não pode ser substituído"],
    certa: 2,
    explicacao: "IGMR 53: o texto do Glória não pode ser substituído por outro.",
  },
  {
    pergunta: "O que se faz com os instrumentos durante a Oração Eucarística?",
    opcoes: ["Ficam em silêncio", "Fazem um fundo suave", "Tocam um canto de adoração"],
    certa: 0,
    explicacao: "Os instrumentos se calam quando o sacerdote diz um texto próprio (Musicam Sacram 64; IGMR 32).",
  },
  {
    pergunta: "Na Quaresma, os instrumentos podem…",
    opcoes: ["Tocar normalmente", "Só sustentar o canto", "Tocar só o canto final"],
    certa: 1,
    explicacao: "IGMR 313: na Quaresma só se tocam para sustentar o canto, exceto no 4º domingo, solenidades e festas.",
  },
  {
    pergunta: "O que deve ser cantado depois da primeira leitura?",
    opcoes: ["Um canto de meditação à escolha", "O salmo responsorial do Lecionário", "Um canto ao Espírito Santo"],
    certa: 1,
    explicacao: "IGMR 61: o salmo responsorial é parte integrante da Liturgia da Palavra e não se troca por um canto qualquer.",
  },
  {
    pergunta: "Segundo o Catecismo, quais são os critérios da música litúrgica?",
    opcoes: ["Ritmo, volume e emoção", "Beleza da oração, participação da assembleia e solenidade", "Ser conhecida, curta e moderna"],
    certa: 1,
    explicacao: "Catecismo 1157: beleza expressiva da oração, participação unânime da assembleia e caráter solene.",
  },
  {
    pergunta: "Em que momentos o instrumento pode tocar sozinho?",
    opcoes: ["Na consagração", "Na entrada, ofertório, comunhão e final", "Durante as leituras"],
    certa: 1,
    explicacao: "Musicam Sacram 65, exceto no Advento, na Quaresma, no Tríduo e nas missas de defuntos (66).",
  },
  {
    pergunta: "Quando começa o canto da Comunhão?",
    opcoes: ["Quando o sacerdote comunga", "No abraço da paz", "Depois que todos comungaram"],
    certa: 0,
    explicacao: "IGMR 86: enquanto o sacerdote recebe o Sacramento, inicia-se o canto da Comunhão.",
  },
];
