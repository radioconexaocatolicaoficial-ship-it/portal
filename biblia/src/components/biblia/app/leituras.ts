/** Livros indicados para fortalecer a fé católica (descrições do portal). */

export type Nivel = "Para começar" | "Para crescer" | "Para aprofundar";
export type Indicacao = { capa?: number; titulo: string; autor: string; epoca: string; nivel: Nivel; tema: string; porque: string };

export const NIVEIS: { id: Nivel; texto: string }[] = [
  { id: "Para começar", texto: "Leitura simples, ótima para quem está voltando à fé ou começando a ler." },
  { id: "Para crescer", texto: "Clássicos da vida espiritual, para ler devagar e rezar o que se lê." },
  { id: "Para aprofundar", texto: "Teologia e filosofia para quem quer entender e explicar a fé." },
];

export const INDICACOES: Indicacao[] = [
  { capa: 15130650, titulo: "Imitação de Cristo", autor: "Tomás de Kempis", epoca: "Século XV", nivel: "Para começar", tema: "Vida interior", porque: "Capítulos curtos sobre humildade, oração e amor a Jesus. Depois da Bíblia, é um dos livros mais lidos da história cristã." },
  { capa: 694403, titulo: "História de uma Alma", autor: "Santa Teresinha do Menino Jesus", epoca: "1897", nivel: "Para começar", tema: "Santidade no dia a dia", porque: "A pequena via: fazer as coisas pequenas com grande amor. Teresinha é Doutora da Igreja." },
  { capa: 720676, titulo: "Diário: a Misericórdia Divina na minha alma", autor: "Santa Faustina Kowalska", epoca: "1934–1938", nivel: "Para começar", tema: "Misericórdia", porque: "A origem do Terço da Misericórdia e da imagem de Jesus Misericordioso, contada pela própria santa." },
  { capa: 13517263, titulo: "Introdução à Vida Devota (Filoteia)", autor: "São Francisco de Sales", epoca: "1609", nivel: "Para começar", tema: "Santidade para leigos", porque: "Escrito para quem vive no mundo, com família e trabalho. Mostra que a santidade é para todos." },
  { capa: 4778611, titulo: "Tratado da Verdadeira Devoção à Santíssima Virgem", autor: "São Luís Maria Grignion de Montfort", epoca: "c. 1712", nivel: "Para crescer", tema: "Nossa Senhora", porque: "A consagração a Jesus por Maria, que inspirou o lema de São João Paulo II: Totus tuus." },
  { capa: 14595615, titulo: "Confissões", autor: "Santo Agostinho", epoca: "c. 400", nivel: "Para crescer", tema: "Conversão", porque: "A primeira grande autobiografia da história, escrita como oração: “Nosso coração está inquieto enquanto não repousa em Vós”." },
  { capa: 14988533, titulo: "Castelo Interior (Moradas)", autor: "Santa Teresa de Ávila", epoca: "1577", nivel: "Para crescer", tema: "Oração", porque: "A alma como um castelo com sete moradas: um mapa do caminho da oração até a união com Deus." },
  { capa: 4841142, titulo: "Caminho", autor: "São Josemaria Escrivá", epoca: "1934", nivel: "Para começar", tema: "Vida cristã", porque: "999 pontos curtos para meditar, um por dia, sobre trabalho, oração e caráter." },
  { capa: 6954320, titulo: "Subida do Monte Carmelo", autor: "São João da Cruz", epoca: "c. 1580", nivel: "Para aprofundar", tema: "Mística", porque: "O desapego que liberta para Deus. Leitura exigente de um Doutor da Igreja." },
  { capa: 6268135, titulo: "Ortodoxia", autor: "G. K. Chesterton", epoca: "1908", nivel: "Para crescer", tema: "Apologética", porque: "Um jornalista inglês conta, com humor, como descobriu que a fé cristã é a aventura mais sensata." },
  { capa: 13504131, titulo: "Introdução ao Cristianismo", autor: "Joseph Ratzinger (Bento XVI)", epoca: "1968", nivel: "Para aprofundar", tema: "O Credo", porque: "O Credo explicado frase por frase por um dos maiores teólogos do século XX." },
  { capa: 7398164, titulo: "Jesus de Nazaré (3 volumes)", autor: "Bento XVI", epoca: "2007–2012", nivel: "Para crescer", tema: "Evangelhos", porque: "O Papa lê os Evangelhos com fé e com ciência, do Batismo à Ressurreição e à infância de Jesus." },
  { capa: 8504407, titulo: "Teologia do Corpo", autor: "São João Paulo II", epoca: "1979–1984", nivel: "Para aprofundar", tema: "Amor e sexualidade", porque: "Catequeses sobre o sentido do corpo, do amor humano e do matrimônio no plano de Deus." },
  { capa: 14243231, titulo: "Suma Teológica (trechos)", autor: "Santo Tomás de Aquino", epoca: "1265–1274", nivel: "Para aprofundar", tema: "Teologia", porque: "A grande síntese de fé e razão. Comece pelas questões sobre Deus (I, q. 2) e sobre as virtudes." },
  { capa: 694423, titulo: "Cartas de Santa Catarina de Sena", autor: "Santa Catarina de Sena", epoca: "Século XIV", nivel: "Para crescer", tema: "Amor à Igreja", porque: "Uma leiga, Doutora da Igreja, escreve a papas, reis e gente simples com coragem e ternura." },
  { capa: 13011957, titulo: "O Senhor", autor: "Romano Guardini", epoca: "1937", nivel: "Para crescer", tema: "A pessoa de Jesus", porque: "Meditações sobre a vida de Cristo que marcaram gerações de cristãos, inclusive Bento XVI." },
];

/* ---------- Padres da Igreja (os "patriarcas" da fé cristã) ---------- */

export type Padre = { capa?: number; nome: string; quando: string; onde: string; obra: string; porque: string };

/** Os primeiros grandes mestres da fé, depois dos Apóstolos. Textos do portal. */
export const PADRES: Padre[] = [
  { capa: 611571, nome: "Didaqué (Doutrina dos Doze Apóstolos)", quando: "Fim do século I", onde: "Síria", obra: "Didaqué", porque: "O catecismo mais antigo que conhecemos: os dois caminhos, o Batismo, a Eucaristia e o domingo." },
  { capa: 10939630, nome: "Santo Inácio de Antioquia", quando: "† c. 107", onde: "Antioquia", obra: "Sete Cartas", porque: "Escritas a caminho do martírio em Roma. É o primeiro a chamar a Igreja de “católica”." },
  { capa: 10939630, nome: "São Policarpo de Esmirna", quando: "† c. 155", onde: "Esmirna", obra: "Carta aos Filipenses e o Martírio de Policarpo", porque: "Discípulo do apóstolo João: o elo vivo entre os Apóstolos e a Igreja que veio depois." },
  { capa: 5953944, nome: "São Justino, mártir", quando: "† c. 165", onde: "Roma", obra: "Primeira Apologia", porque: "Um filósofo convertido descreve a Missa de domingo como ela era celebrada no século II." },
  { capa: 1800222, nome: "Santo Irineu de Lião", quando: "† c. 202", onde: "Lião (Gália)", obra: "Contra as Heresias", porque: "Defende a fé recebida dos Apóstolos e a sucessão dos bispos: “A glória de Deus é o homem vivo”." },
  { capa: 8843473, nome: "Santo Atanásio", quando: "† 373", onde: "Alexandria", obra: "A Encarnação do Verbo", porque: "Por que Deus se fez homem. Atanásio defendeu, quase sozinho, a divindade de Cristo proclamada em Niceia." },
  { capa: 704434, nome: "São Basílio Magno", quando: "† 379", onde: "Cesareia (Capadócia)", obra: "Tratado sobre o Espírito Santo", porque: "Um dos Padres capadócios. Explica a divindade do Espírito Santo e organizou a vida monástica do Oriente." },
  { capa: 6753262, nome: "São Gregório de Nazianzo", quando: "† c. 390", onde: "Constantinopla", obra: "Discursos teológicos", porque: "Chamado “o Teólogo”: pregou a Santíssima Trindade com clareza e beleza." },
  { capa: 5761096, nome: "São Cirilo de Jerusalém", quando: "† 386", onde: "Jerusalém", obra: "Catequeses", porque: "As aulas que preparavam os adultos para o Batismo, a Crisma e a Eucaristia na Páscoa." },
  { capa: 9930067, nome: "Santo Ambrósio", quando: "† 397", onde: "Milão", obra: "Sobre os Mistérios", porque: "O bispo que batizou Santo Agostinho explica os sacramentos aos recém-batizados." },
  { capa: 1452022, nome: "São João Crisóstomo", quando: "† 407", onde: "Antioquia e Constantinopla", obra: "Homilias sobre o Evangelho de Mateus", porque: "“Boca de ouro”: o maior pregador do Oriente, firme na defesa dos pobres." },
  { capa: 13127827, nome: "São Jerônimo", quando: "† 420", onde: "Belém", obra: "Cartas e a Vulgata", porque: "Traduziu a Bíblia para o latim. “Ignorar as Escrituras é ignorar Cristo”." },
  { capa: 1281085, nome: "Santo Agostinho", quando: "† 430", onde: "Hipona (África)", obra: "A Cidade de Deus", porque: "A história vista com os olhos da fé: a cidade de Deus e a cidade dos homens caminham juntas até o fim." },
  { capa: 13166479, nome: "São Leão Magno", quando: "† 461", onde: "Roma", obra: "Sermões e o Tomo a Flaviano", porque: "O Papa que explicou as duas naturezas de Cristo, acolhidas pelo Concílio de Calcedônia." },
  { capa: 1737222, nome: "São Gregório Magno", quando: "† 604", onde: "Roma", obra: "Regra Pastoral", porque: "Como ser um bom pastor. O Papa que enviou missionários à Inglaterra e deu nome ao canto gregoriano." },
];

export const PADRES_LINKS = [
  { nome: "Os Padres da Igreja, catequeses de Bento XVI", url: "https://www.vatican.va/content/benedict-xvi/pt/audiences/2007.index.html", texto: "As audiências de quarta-feira em que o Papa apresentou cada Padre, em português." },
  { nome: "Obras dos Padres da Igreja (New Advent)", url: "https://www.newadvent.org/fathers/", texto: "Os textos completos, em inglês, em traduções antigas de domínio público." },
];

/* ---------- Septuaginta ---------- */

export const SEPTUAGINTA = {
  titulo: "A Septuaginta (LXX)",
  resumo:
    "A tradução grega do Antigo Testamento, feita por judeus de Alexandria entre os séculos III e I antes de Cristo. Era a Bíblia da maior parte dos primeiros cristãos.",
  pontos: [
    { nome: "Por que “dos Setenta”", texto: "Uma antiga tradição conta que setenta e dois sábios fizeram a tradução. Por isso o nome Septuaginta e a sigla LXX." },
    { nome: "A Bíblia dos Apóstolos", texto: "Quando o Novo Testamento cita o Antigo, muitas vezes cita a Septuaginta. Foi nela que a Igreja nascente leu as promessas do Messias." },
    { nome: "Os 73 livros", texto: "A Septuaginta traz Tobias, Judite, Sabedoria, Eclesiástico, Baruc, 1 e 2 Macabeus e partes de Ester e Daniel. A Igreja os recebeu e o Concílio de Trento confirmou: por isso a Bíblia católica tem 46 livros no Antigo Testamento." },
    { nome: "Uma virgem conceberá", texto: "Em Isaías 7,14 a Septuaginta escreve “parthénos”, virgem. É o texto que São Mateus cita ao anunciar o nascimento de Jesus (Mt 1,23)." },
    { nome: "Até hoje", texto: "As Igrejas orientais rezam com a Septuaginta. As traduções católicas, como a Ave-Maria, a consultam junto com o texto hebraico." },
  ],
  livros: ["tobias", "judite", "sabedoria", "eclesiastico", "baruc", "i-macabeus", "ii-macabeus"],
  links: [
    { nome: "Septuaginta em inglês (Brenton, 1851)", url: "https://ebible.org/eng-Brenton/", texto: "Tradução clássica de domínio público." },
    { nome: "Septuaginta em grego", url: "https://ebible.org/grcbrent/", texto: "O texto grego, com os livros deuterocanônicos." },
  ],
};

/** Capas das edições na Open Library (openlibrary.org), pelo número da capa. */
export const capaUrl = (id: number, tamanho: "M" | "L" = "M") => `https://covers.openlibrary.org/b/id/${id}-${tamanho}.jpg`;
