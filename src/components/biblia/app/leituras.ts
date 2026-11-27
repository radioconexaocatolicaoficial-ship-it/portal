/** Livros indicados para fortalecer a fé católica (descrições do portal). */

export type Nivel = "Para começar" | "Para crescer" | "Para aprofundar";
export type Indicacao = { titulo: string; autor: string; epoca: string; nivel: Nivel; tema: string; porque: string };

export const NIVEIS: { id: Nivel; texto: string }[] = [
  { id: "Para começar", texto: "Leitura simples, ótima para quem está voltando à fé ou começando a ler." },
  { id: "Para crescer", texto: "Clássicos da vida espiritual, para ler devagar e rezar o que se lê." },
  { id: "Para aprofundar", texto: "Teologia e filosofia para quem quer entender e explicar a fé." },
];

export const INDICACOES: Indicacao[] = [
  { titulo: "Imitação de Cristo", autor: "Tomás de Kempis", epoca: "Século XV", nivel: "Para começar", tema: "Vida interior", porque: "Capítulos curtos sobre humildade, oração e amor a Jesus. Depois da Bíblia, é um dos livros mais lidos da história cristã." },
  { titulo: "História de uma Alma", autor: "Santa Teresinha do Menino Jesus", epoca: "1897", nivel: "Para começar", tema: "Santidade no dia a dia", porque: "A pequena via: fazer as coisas pequenas com grande amor. Teresinha é Doutora da Igreja." },
  { titulo: "Diário: a Misericórdia Divina na minha alma", autor: "Santa Faustina Kowalska", epoca: "1934–1938", nivel: "Para começar", tema: "Misericórdia", porque: "A origem do Terço da Misericórdia e da imagem de Jesus Misericordioso, contada pela própria santa." },
  { titulo: "Introdução à Vida Devota (Filoteia)", autor: "São Francisco de Sales", epoca: "1609", nivel: "Para começar", tema: "Santidade para leigos", porque: "Escrito para quem vive no mundo, com família e trabalho. Mostra que a santidade é para todos." },
  { titulo: "Tratado da Verdadeira Devoção à Santíssima Virgem", autor: "São Luís Maria Grignion de Montfort", epoca: "c. 1712", nivel: "Para crescer", tema: "Nossa Senhora", porque: "A consagração a Jesus por Maria, que inspirou o lema de São João Paulo II: Totus tuus." },
  { titulo: "Confissões", autor: "Santo Agostinho", epoca: "c. 400", nivel: "Para crescer", tema: "Conversão", porque: "A primeira grande autobiografia da história, escrita como oração: “Nosso coração está inquieto enquanto não repousa em Vós”." },
  { titulo: "Castelo Interior (Moradas)", autor: "Santa Teresa de Ávila", epoca: "1577", nivel: "Para crescer", tema: "Oração", porque: "A alma como um castelo com sete moradas: um mapa do caminho da oração até a união com Deus." },
  { titulo: "Caminho", autor: "São Josemaria Escrivá", epoca: "1934", nivel: "Para começar", tema: "Vida cristã", porque: "999 pontos curtos para meditar, um por dia, sobre trabalho, oração e caráter." },
  { titulo: "Subida do Monte Carmelo", autor: "São João da Cruz", epoca: "c. 1580", nivel: "Para aprofundar", tema: "Mística", porque: "O desapego que liberta para Deus. Leitura exigente de um Doutor da Igreja." },
  { titulo: "Ortodoxia", autor: "G. K. Chesterton", epoca: "1908", nivel: "Para crescer", tema: "Apologética", porque: "Um jornalista inglês conta, com humor, como descobriu que a fé cristã é a aventura mais sensata." },
  { titulo: "Introdução ao Cristianismo", autor: "Joseph Ratzinger (Bento XVI)", epoca: "1968", nivel: "Para aprofundar", tema: "O Credo", porque: "O Credo explicado frase por frase por um dos maiores teólogos do século XX." },
  { titulo: "Jesus de Nazaré (3 volumes)", autor: "Bento XVI", epoca: "2007–2012", nivel: "Para crescer", tema: "Evangelhos", porque: "O Papa lê os Evangelhos com fé e com ciência, do Batismo à Ressurreição e à infância de Jesus." },
  { titulo: "Teologia do Corpo", autor: "São João Paulo II", epoca: "1979–1984", nivel: "Para aprofundar", tema: "Amor e sexualidade", porque: "Catequeses sobre o sentido do corpo, do amor humano e do matrimônio no plano de Deus." },
  { titulo: "Suma Teológica (trechos)", autor: "Santo Tomás de Aquino", epoca: "1265–1274", nivel: "Para aprofundar", tema: "Teologia", porque: "A grande síntese de fé e razão. Comece pelas questões sobre Deus (I, q. 2) e sobre as virtudes." },
  { titulo: "Cartas de Santa Catarina de Sena", autor: "Santa Catarina de Sena", epoca: "Século XIV", nivel: "Para crescer", tema: "Amor à Igreja", porque: "Uma leiga, Doutora da Igreja, escreve a papas, reis e gente simples com coragem e ternura." },
  { titulo: "O Senhor", autor: "Romano Guardini", epoca: "1937", nivel: "Para crescer", tema: "A pessoa de Jesus", porque: "Meditações sobre a vida de Cristo que marcaram gerações de cristãos, inclusive Bento XVI." },
];
