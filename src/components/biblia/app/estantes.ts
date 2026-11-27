/**
 * Como a Bíblia católica está organizada (73 livros), para o app da Bíblia.
 * Duas leituras da mesma biblioteca: por gênero (as estantes) e pela história da salvação (as épocas).
 */

export type Estante = {
  id: string;
  nome: string;
  /** Uma linha: o que se encontra nesta estante. */
  resumo: string;
  /** Explicação didática, para quem está começando. */
  explicacao: string;
  /** Uma chave de leitura teológica (como a Igreja lê estes livros). */
  chave: string;
  cor: string;
  slugs: string[];
};

export const ESTANTES: Record<"AT" | "NT", Estante[]> = {
  AT: [
    {
      id: "pentateuco",
      nome: "Pentateuco",
      resumo: "A criação, os patriarcas, o Êxodo e a Lei",
      explicacao:
        "Os cinco primeiros livros, chamados pelos judeus de Torá (a Lei). Contam a origem do mundo e do ser humano, a vocação de Abraão, a libertação do Egito e a Aliança no Sinai.",
      chave: "Deus cria por amor, chama um povo e faz com ele uma Aliança. Tudo o que vem depois parte daqui.",
      cor: "#c08a3e",
      slugs: ["genesis", "exodo", "levitico", "numeros", "deuteronomio"],
    },
    {
      id: "historicos",
      nome: "Livros históricos",
      resumo: "A terra prometida, os reis, o exílio e a volta",
      explicacao:
        "Narram a vida de Israel: a entrada em Canaã, os juízes, o reino de Davi e Salomão, a divisão, o exílio na Babilônia, a reconstrução de Jerusalém e a resistência dos Macabeus.",
      chave: "A história é lida com os olhos da fé: Deus permanece fiel mesmo quando o povo se afasta.",
      cor: "#4f86f7",
      slugs: ["josue", "juizes", "rute", "i-samuel", "ii-samuel", "i-reis", "ii-reis", "i-cronicas", "ii-cronicas", "esdras", "neemias", "tobias", "judite", "ester", "i-macabeus", "ii-macabeus"],
    },
    {
      id: "sapienciais",
      nome: "Livros sapienciais",
      resumo: "Oração, poesia e sabedoria para a vida",
      explicacao:
        "Os Salmos, orações cantadas de Israel e da Igreja, e livros que meditam sobre o sofrimento, o amor, o trabalho e o sentido da vida, como Jó, Provérbios e Eclesiastes.",
      chave: "A verdadeira sabedoria começa no temor de Deus e se aprende rezando a vida.",
      cor: "#2fae8a",
      slugs: ["jo", "salmos", "proverbios", "eclesiastes", "cantico-dos-canticos", "sabedoria", "eclesiastico"],
    },
    {
      id: "profetas-maiores",
      nome: "Profetas maiores",
      resumo: "Isaías, Jeremias, Ezequiel, Daniel e seus companheiros",
      explicacao:
        "São chamados maiores pela extensão dos seus escritos, não pela importância. Anunciam o juízo e a esperança, consolam o povo no exílio e falam do Messias que há de vir.",
      chave: "Isaías é chamado de quinto evangelho: o Servo sofredor (Is 53) é lido pela Igreja como Cristo na Cruz.",
      cor: "#a066c9",
      slugs: ["isaias", "jeremias", "lamentacoes", "baruc", "ezequiel", "daniel"],
    },
    {
      id: "profetas-menores",
      nome: "Profetas menores",
      resumo: "Os doze, de Oseias a Malaquias",
      explicacao:
        "Doze livros curtos, que os judeus reuniam num só rolo. Falam de justiça para os pobres, de conversão, da fidelidade de Deus e do Dia do Senhor.",
      chave: "Mais curtos, não menos fortes: Miqueias anuncia Belém, Zacarias o rei humilde, Malaquias o mensageiro que prepara o caminho.",
      cor: "#d0617a",
      slugs: ["oseias", "joel", "amos", "abdias", "jonas", "miqueias", "naum", "habacuc", "sofonias", "ageu", "zacarias", "malaquias"],
    },
  ],
  NT: [
    {
      id: "evangelhos",
      nome: "Evangelhos",
      resumo: "A vida, a morte e a ressurreição de Jesus",
      explicacao:
        "Quatro testemunhos sobre Jesus. Mateus, Marcos e Lucas são chamados sinóticos, porque contam a história de modo parecido. João oferece uma leitura mais contemplativa.",
      chave: "São o coração de toda a Escritura, porque Cristo é o centro. Por isso, na Missa, ficamos de pé para ouvir o Evangelho.",
      cor: "#e0a526",
      slugs: ["sao-mateus", "sao-marcos", "sao-lucas", "sao-joao"],
    },
    {
      id: "atos",
      nome: "Atos dos Apóstolos",
      resumo: "O Espírito Santo e os primeiros passos da Igreja",
      explicacao:
        "Continuação do Evangelho de Lucas: Pentecostes, a comunidade de Jerusalém, Pedro, a conversão de Paulo e o Evangelho chegando até Roma.",
      chave: "O protagonista é o Espírito Santo: a mesma força que ressuscitou Jesus agora conduz a Igreja.",
      cor: "#f08a3c",
      slugs: ["atos-dos-apostolos"],
    },
    {
      id: "paulo",
      nome: "Cartas de São Paulo",
      resumo: "Às comunidades e aos seus pastores",
      explicacao:
        "Catorze cartas escritas a comunidades (Roma, Corinto, Éfeso…) e a pastores (Timóteo, Tito). Tratam da fé, da graça, da vida em comunidade e da esperança na ressurreição.",
      chave: "Para Paulo, a vida cristã é viver em Cristo: “Já não sou eu que vivo, é Cristo que vive em mim” (Gl 2,20).",
      cor: "#4f86f7",
      slugs: ["romanos", "i-corintios", "ii-corintios", "galatas", "efesios", "filipenses", "colossenses", "i-tessalonicenses", "ii-tessalonicenses", "i-timoteo", "ii-timoteo", "tito", "filemon", "hebreus"],
    },
    {
      id: "catolicas",
      nome: "Cartas católicas",
      resumo: "De Tiago, Pedro, João e Judas, para toda a Igreja",
      explicacao: "Chamam-se católicas (universais) porque não se dirigem a uma só comunidade, mas a todos os cristãos.",
      chave: "Fé e obras caminham juntas (Tiago); Deus é amor (1 João); somos pedras vivas da Igreja (1 Pedro).",
      cor: "#2fae8a",
      slugs: ["sao-tiago", "i-sao-pedro", "ii-sao-pedro", "i-sao-joao", "ii-sao-joao", "iii-sao-joao", "sao-judas"],
    },
    {
      id: "apocalipse",
      nome: "Apocalipse",
      resumo: "A esperança final: o Cordeiro vence",
      explicacao:
        "Livro profético escrito em linguagem simbólica para cristãos perseguidos. Não é um calendário do fim do mundo, mas uma revelação de quem conduz a história.",
      chave: "Termina com o grito da Igreja-esposa: “Vem, Senhor Jesus!” (Ap 22,20). A Liturgia é antecipação do céu.",
      cor: "#d0617a",
      slugs: ["apocalipse"],
    },
  ],
};

export type Epoca = { id: string; nome: string; quando: string; texto: string; slugs: string[] };

/** A história da salvação em épocas, com os livros que mais falam de cada uma (datas aproximadas). */
export const EPOCAS: Epoca[] = [
  { id: "origens", nome: "As origens", quando: "Antes da história", texto: "A criação, o pecado original e a promessa de salvação (Gn 3,15).", slugs: ["genesis"] },
  { id: "patriarcas", nome: "Os patriarcas", quando: "c. 1800 a.C.", texto: "Abraão, Isaac, Jacó e José: Deus escolhe uma família para abençoar todos os povos.", slugs: ["genesis", "jo"] },
  { id: "exodo", nome: "Êxodo e deserto", quando: "c. 1250 a.C.", texto: "Moisés, a libertação do Egito, a Páscoa e a Aliança no Sinai.", slugs: ["exodo", "levitico", "numeros", "deuteronomio"] },
  { id: "conquista", nome: "Terra prometida", quando: "c. 1200 a 1050 a.C.", texto: "Josué conduz o povo a Canaã; os juízes defendem as tribos.", slugs: ["josue", "juizes", "rute"] },
  { id: "reino", nome: "O reino", quando: "c. 1050 a 931 a.C.", texto: "Saul, Davi e Salomão. A promessa de um descendente de Davi com trono eterno.", slugs: ["i-samuel", "ii-samuel", "i-reis", "i-cronicas", "salmos", "proverbios", "cantico-dos-canticos", "eclesiastes"] },
  { id: "divisao", nome: "Reino dividido e profetas", quando: "931 a 587 a.C.", texto: "Israel e Judá se separam; os profetas chamam à conversão e anunciam o Messias.", slugs: ["ii-reis", "ii-cronicas", "isaias", "jeremias", "oseias", "joel", "amos", "abdias", "jonas", "miqueias", "naum", "habacuc", "sofonias"] },
  { id: "exilio", nome: "O exílio", quando: "587 a 538 a.C.", texto: "Jerusalém é destruída e o povo levado para a Babilônia. Deus promete um coração novo.", slugs: ["lamentacoes", "baruc", "ezequiel", "daniel"] },
  { id: "retorno", nome: "A volta e a reconstrução", quando: "538 a 400 a.C.", texto: "O Templo e os muros são reerguidos; a Lei volta ao centro da vida.", slugs: ["esdras", "neemias", "ageu", "zacarias", "malaquias", "ester", "tobias", "judite"] },
  { id: "macabeus", nome: "Domínio grego e os Macabeus", quando: "333 a 63 a.C.", texto: "Fidelidade em tempo de perseguição; cresce a fé na ressurreição dos mortos.", slugs: ["i-macabeus", "ii-macabeus", "sabedoria", "eclesiastico"] },
  { id: "jesus", nome: "Jesus Cristo", quando: "c. 6 a.C. a 30 d.C.", texto: "A plenitude dos tempos: o Verbo se faz carne, morre e ressuscita.", slugs: ["sao-mateus", "sao-marcos", "sao-lucas", "sao-joao"] },
  { id: "igreja", nome: "A Igreja nascente", quando: "30 a 100 d.C.", texto: "Pentecostes, a missão dos Apóstolos e as primeiras comunidades.", slugs: ["atos-dos-apostolos", "romanos", "i-corintios", "galatas", "efesios", "filipenses", "sao-tiago", "i-sao-pedro", "hebreus"] },
  { id: "esperanca", nome: "A esperança final", quando: "Até que Ele venha", texto: "O Cordeiro vence e Deus fará novas todas as coisas.", slugs: ["apocalipse", "i-tessalonicenses", "ii-sao-pedro"] },
];

/** Planos curtos de leitura para quem está começando. */
export const PLANOS = [
  { id: "comeco", nome: "Para começar", texto: "Conheça Jesus primeiro: Marcos é o Evangelho mais curto e direto.", passos: [["sao-marcos", 1], ["sao-lucas", 15], ["sao-joao", 3], ["atos-dos-apostolos", 2], ["salmos", 22]] as [string, number][] },
  { id: "rezar", nome: "Para rezar", texto: "Salmos que a Igreja reza há séculos, na alegria e na aflição.", passos: [["salmos", 22], ["salmos", 50], ["salmos", 90], ["salmos", 102], ["salmos", 138]] as [string, number][] },
  { id: "patriarcas", nome: "Os patriarcas", texto: "Abraão, Isaac, Jacó e José: a família pela qual Deus começou a formar o seu povo.", passos: [["genesis", 12], ["genesis", 15], ["genesis", 22], ["genesis", 28], ["genesis", 32], ["genesis", 37], ["genesis", 45]] as [string, number][] },
  { id: "promessa", nome: "A promessa do Messias", texto: "Do anúncio dos profetas ao cumprimento em Cristo.", passos: [["genesis", 3], ["isaias", 7], ["isaias", 53], ["miqueias", 5], ["sao-lucas", 1]] as [string, number][] },
];
