import type { Metadata } from "next";
import { SITE } from "./site";

/**
 * Título e descrição de cada página para o Google e as redes sociais, num lugar só.
 * Título: até ~40 caracteres (o modelo acrescenta " | Conexão Católica" e o total fica perto de 60).
 * Descrição: entre 120 e 160 caracteres, com as palavras que as pessoas buscam.
 * Cada página tem um assunto principal que não se repete em outra (sem canibalização):
 * capa = marca e portal católico; /noticias = notícias católicas de hoje; /radio/sao-paulo = rádio católica ao vivo;
 * /radio = a Rádio Conexão Católica (história e programação); /liturgia = liturgia diária e Evangelho do dia; e assim por diante.
 */
type Pagina = { titulo: string; descricao: string };

export const MARCA = "Conexão Católica";

export const PAGINAS = {
  "/": {
    titulo: "Conexão Católica: portal católico com rádio, notícias e liturgia",
    descricao: "Portal católico da Rádio Conexão Católica: notícias da Igreja e do Papa Leão XIV, rádio ao vivo 24h, liturgia diária, Bíblia Sagrada, eventos e loja católica.",
  },
  "/noticias": {
    titulo: "Notícias católicas de hoje: Papa e Vaticano",
    descricao: "Notícias católicas de hoje: Papa Leão XIV e o Vaticano, CNBB e a Igreja no Brasil, as dioceses de São Miguel Paulista e Santos, com a fonte de cada notícia.",
  },
  "/conexaonoticias": {
    titulo: "Notícias da sua diocese e do litoral",
    descricao: "Notícias católicas da sua diocese pela localização, da Diocese de São Miguel Paulista, de São Paulo e das dioceses do litoral, com os próximos eventos.",
  },
  "/conexaosaopaulo": {
    titulo: "Notícias católicas de São Paulo",
    descricao: "Notícias católicas de São Paulo: CNBB, Renovação Carismática, Canção Nova SP, Santuário de Aparecida e lançamentos de música católica, atualizadas sempre.",
  },
  "/sobre": {
    titulo: "Sobre a Conexão Católica",
    descricao: "Quem faz a Conexão Católica, portal da Rádio Conexão Católica, web rádio nascida na Diocese de São Miguel Paulista em 2013: história, equipe e missão.",
  },
  "/contato": {
    titulo: "Contato: fale com a rádio",
    descricao: "Fale com a Rádio Conexão Católica pelo WhatsApp, e-mail e redes sociais: pedidos de música e de oração, pautas, divulgação de eventos e correções.",
  },
  "/politica-editorial": {
    titulo: "Política editorial e correções",
    descricao: "Como o portal da Rádio Conexão Católica escolhe e identifica as notícias, cita as fontes da Igreja, informa as datas e trata os pedidos de correção.",
  },
  "/politica-de-privacidade": {
    titulo: "Política de privacidade",
    descricao: "Quais dados o portal da Rádio Conexão Católica usa, como localização e preferências guardadas no aparelho, para quê, e como pedir a exclusão pela LGPD.",
  },
  "/expediente": {
    titulo: "Expediente",
    descricao: "Expediente da Conexão Católica e da Rádio Conexão Católica: responsáveis, equipe de jornalismo, contatos para pautas, correções e publicidade.",
  },
  "/radio": {
    titulo: "Rádio Conexão Católica: história e programação",
    descricao: "A Rádio Conexão Católica: nascida da Caminhada da Ressurreição em 2013, web rádio católica 24h com programação, equipe e espaço para anunciantes.",
  },
  "/radio/sao-paulo": {
    titulo: "Rádio católica ao vivo: ouça agora",
    descricao: "Ouça a Rádio Conexão Católica São Paulo ao vivo, 24 horas: terço, Santa Missa, Ângelus, louvor e música católica. Toque o play e continue navegando.",
  },
  "/eventos": {
    titulo: "Eventos católicos perto de você",
    descricao: "Agenda de eventos católicos: missas especiais, retiros, encontros, shows e romarias em São Paulo, na Baixada Santista e no Brasil. Busque pela sua cidade.",
  },
  "/formacao": {
    titulo: "Formação católica",
    descricao: "Formação católica gratuita: liturgia diária, Bíblia, catequese, devocionário, podcasts e Espaço do Músico. Tudo para crescer na fé, num lugar só.",
  },
  "/liturgiadiaria": {
    titulo: "Liturgia do dia na Formação",
    descricao: "A liturgia do dia dentro da Formação: leituras, santo do dia, terço e orações. A liturgia diária completa, com Evangelho e salmo, fica em /liturgia.",
  },
  "/bibliacatolica": {
    titulo: "Bíblia católica: os 73 livros para ler e ouvir",
    descricao: "Bíblia Sagrada católica na Formação: os 73 livros para ler, ouvir e compartilhar, com versículo do dia e os Evangelhos em destaque. Grátis, sem cadastro.",
  },
  "/missascatedrais": {
    titulo: "Missas nas catedrais de São Miguel e de Santos",
    descricao: "Horários de missa nas catedrais de São Miguel Paulista e de Santos, novenas do calendário e missas perto de você. Para participar da Eucaristia.",
  },
  "/formacaomusicos": {
    titulo: "Formação para músicos católicos",
    descricao: "Formação litúrgica para músicos: o canto na missa, cada parte da celebração e a busca de mais de 5 mil cantos com letra e cifra. Para ministérios de música.",
  },
  "/musicos": {
    titulo: "Espaço do Músico: cifras e cantos da missa",
    descricao: "Cantos da missa de cada domingo, cifras que mudam de tom, versão simplificada, salmos com vídeo e repertório para imprimir. Para ministérios de música.",
  },
  "/liturgia": {
    titulo: "Liturgia diária: Evangelho e leituras de hoje",
    descricao: "Liturgia diária de hoje: Evangelho do dia, salmo, primeira e segunda leitura, antífonas e oração do dia, santo e homilia, e formação para leitores.",
  },
  "/biblia": {
    titulo: "Bíblia Sagrada católica online",
    descricao: "Leia a Bíblia Sagrada católica online, tradução Ave-Maria: os 73 livros, busca de passagens, versículo do dia e leitura em modo livro. Grátis e sem cadastro.",
  },
  "/loja": {
    titulo: "Loja católica: terços, livros e camisetas",
    descricao: "Loja da Rádio Conexão Católica: terços, livros católicos, camisetas e acessórios. Cada compra ajuda a manter a evangelização no ar 24 horas.",
  },
  "/podcasts": {
    titulo: "Podcasts católicos",
    descricao: "Podcasts católicos para ouvir agora: pregações, meditações, terço, catequese e reflexões diárias. Aperte o play e continue navegando no portal.",
  },
  "/dioceses": {
    titulo: "Dioceses: encontre a sua",
    descricao: "Encontre a sua diocese no Brasil e no mundo: bispo, catedral, horários de missa e contato. Destaque para as dioceses de São Miguel Paulista e Santos.",
  },
  "/missas": {
    titulo: "Horários de missa perto de você",
    descricao: "Horários de missa perto de você e na Catedral de São Miguel Paulista, com cantos e liturgia de cada celebração e o caminho até a igreja.",
  },
  "/baixada-santista": {
    titulo: "Diocese de Santos: missas e agenda",
    descricao: "Diocese de Santos: horários de missa na Catedral de Nossa Senhora do Rosário, agenda de eventos, notícias e o bispo diocesano. Baixada Santista.",
  },
  "/catequese": {
    titulo: "Catequese católica",
    descricao: "Catequese católica para todas as idades: o caminho dos sacramentos, o Catecismo explicado, orações e materiais para catequistas e famílias.",
  },
  "/pastorais": {
    titulo: "Pastorais da Igreja Católica",
    descricao: "Conheça as pastorais da Igreja Católica: o que cada uma faz, como participar na sua paróquia e as notícias das pastorais das nossas dioceses.",
  },
  "/terco": {
    titulo: "Terço digital: reze o terço online",
    descricao: "Reze o terço online com o terço digital: mistérios do dia, contas que acompanham cada Ave-Maria, áudio guiado e intenções. Grátis, no celular e no computador.",
  },
} satisfies Record<string, Pagina>;

export type CaminhoSeo = keyof typeof PAGINAS;

/** Metadados completos de uma página: título, descrição, endereço canônico, Open Graph e Twitter. */
export function metaDe(caminho: CaminhoSeo, extra: Metadata = {}): Metadata {
  const p: Pagina = PAGINAS[caminho];
  const absoluto = caminho === "/" || p.titulo.includes(MARCA);
  return {
    title: absoluto ? { absolute: p.titulo } : p.titulo,
    description: p.descricao,
    alternates: { canonical: caminho },
    // O Open Graph da página substitui o do site inteiro (não se mistura): por isso a imagem vai de novo aqui.
    openGraph: {
      title: absoluto ? p.titulo : `${p.titulo} | ${MARCA}`,
      description: p.descricao,
      url: caminho,
      type: "website",
      locale: "pt_BR",
      siteName: MARCA,
      images: [{ url: "/modelo/og-radio.jpg", width: 1200, height: 630, alt: `${MARCA}: a sintonia de vida no ar` }],
    },
    twitter: { card: "summary_large_image", site: SITE.perfilX, title: absoluto ? p.titulo : `${p.titulo} | ${MARCA}`, description: p.descricao, images: ["/modelo/og-radio.jpg"] },
    ...extra,
  };
}
