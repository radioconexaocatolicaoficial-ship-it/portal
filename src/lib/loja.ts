/**
 * Catálogo da Loja da Rádio Conexão Católica (mesmos produtos do site da rádio).
 * O pedido é fechado pelo WhatsApp da rádio. Para incluir um produto, acrescente um item
 * aqui e a foto em public/loja/. Preço `null` = sob consulta (orçamento).
 */
export type Produto = {
  slug: string;
  nome: string;
  descricao: string;
  /** Em centavos; null quando o preço é combinado pelo WhatsApp. */
  preco: number | null;
  categoria: "Livros" | "Terços" | "Acessórios" | "Vestuário";
  imagem: string;
  destaque?: boolean;
};

export const PRODUTOS: Produto[] = [
  {
    slug: "terco-aeternum-premium-olho-de-tigre",
    nome: "Terço Aeternum Premium, olho de tigre",
    descricao: "Terço premium Aeternum com pedras olho de tigre naturais e pingente espada de São Miguel Arcanjo. Edição especial.",
    preco: 10000,
    categoria: "Terços",
    imagem: "/loja/terco-aeternum-premium.webp",
    destaque: true,
  },
  {
    slug: "terco-aeternum-olho-de-tigre-espada",
    nome: "Terço Aeternum, olho de tigre com espada",
    descricao: "Terço artesanal Aeternum com pedras olho de tigre e pingente espada de São Miguel Arcanjo. Peça única.",
    preco: 5000,
    categoria: "Terços",
    imagem: "/loja/terco-aeternum.webp",
  },
  {
    slug: "terco-nossa-senhora-aparecida-cristal-azul",
    nome: "Terço Nossa Senhora Aparecida, cristal azul",
    descricao: "Terço de cristal azul com medalha e crucifixo dourado de Nossa Senhora Aparecida. Embalagem para presente.",
    preco: 3000,
    categoria: "Terços",
    imagem: "/loja/terco-aparecida.webp",
    destaque: true,
  },
  {
    slug: "livro-santa-rita-de-cassia-padre-ph",
    nome: "Livro Santa Rita de Cássia, Padre PH",
    descricao: "“Santa Rita de Cássia, Advogada das Causas Impossíveis”, pelo Padre PH. Edição especial Dei Gloriam.",
    preco: 5990,
    categoria: "Livros",
    imagem: "/loja/livro-santa-rita.webp",
    destaque: true,
  },
  {
    slug: "livro-exercicios-espirituais-santo-inacio",
    nome: "Livro Exercícios Espirituais, Santo Inácio de Loyola",
    descricao: "Edição especial do clássico de Santo Inácio de Loyola. Capa dura com acabamento premium.",
    preco: 5990,
    categoria: "Livros",
    imagem: "/loja/livro-exercicios-espirituais.webp",
  },
  {
    slug: "camiseta-conexao-catolica-11-anos",
    nome: "Camiseta Conexão Católica, 11 anos",
    descricao: "Camiseta oficial comemorativa de 11 anos da Rádio Conexão Católica. Consulte tamanhos e cores.",
    preco: null,
    categoria: "Vestuário",
    imagem: "/loja/camiseta-11-anos.webp",
    destaque: true,
  },
  {
    slug: "squeeze-conexao-catolica-11-anos",
    nome: "Squeeze Conexão Católica, 11 anos",
    descricao: "Squeeze em alumínio, comemorativo de 11 anos da Rádio Conexão Católica.",
    preco: null,
    categoria: "Acessórios",
    imagem: "/loja/squeeze-11-anos.webp",
  },
  {
    slug: "squeeze-caminhada-da-ressurreicao",
    nome: "Squeeze Caminhada da Ressurreição",
    descricao: "Squeeze oficial da Caminhada da Ressurreição, com arte exclusiva.",
    preco: null,
    categoria: "Acessórios",
    imagem: "/loja/squeeze-caminhada.webp",
  },
  {
    slug: "mochila-saco-conexao-catolica-11-anos",
    nome: "Mochila saco Conexão Católica, 11 anos",
    descricao: "Mochila saco oficial comemorativa de 11 anos da Rádio Conexão Católica.",
    preco: null,
    categoria: "Acessórios",
    imagem: "/loja/mochila-saco.webp",
  },
];

export const CATEGORIAS = ["Terços", "Livros", "Vestuário", "Acessórios"] as const;

export const brl = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
