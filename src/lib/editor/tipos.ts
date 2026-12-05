/**
 * Conteúdo editável do portal (painel /admin, no estilo do WordPress e do Elementor).
 * Este arquivo vale para o navegador e para o servidor: tipos, campos de cada seção e o conteúdo padrão
 * (o que o portal mostrava antes do painel). O que for salvo no painel fica em site.json, na pasta de dados.
 */
import { EVENTOS_SMP } from "../conexao-sp";
import { SITE } from "../site";

export type Botao = { texto: string; link: string };
export type Card = { id: string; imagem: string; titulo: string; texto: string; link: string };
export type Evento = { id: string; d: string; hora: string; titulo: string; local: string; u: string };
export type ItemMenu = { id: string; label: string; href: string; filhos?: ItemMenu[] };

/** Seções da página inicial: as do portal (com notícias e dados ao vivo) e as que se criam no painel. */
export type TipoSecao =
  | "hero"
  | "atalhos"
  | "hoje"
  | "infobar"
  | "conexao-sp"
  | "sua-diocese"
  | "conexao-litoral"
  | "conexao-brasil"
  | "conexao-mundo"
  | "loja"
  | "programacao"
  | "terco"
  | "formacao"
  | "filmes"
  | "pregadores"
  // criadas no painel
  | "banner"
  | "texto"
  | "cards"
  | "video";

export type Secao = {
  id: string;
  tipo: TipoSecao;
  visivel: boolean;
  /** Linha pequena acima do título (no topo: o selo). */
  rotulo?: string;
  titulo?: string;
  /** Só no topo: a segunda linha do título e a parte em dourado. */
  titulo2?: string;
  destaque?: string;
  texto?: string;
  botao?: Botao;
  /** Só no topo: texto do botão dourado de instalar o app. */
  botaoApp?: string;
  imagem?: string;
  video?: string;
  capa?: string;
  /** Data (AAAA-MM-DD) em que o vídeo do topo sai e volta o play da rádio. Vazio: fica sempre. */
  ate?: string;
  cards?: Card[];
  eventos?: Evento[];
  colunas?: number;
  /** Banner: altura e alinhamento do texto. */
  altura?: "baixa" | "media" | "alta";
  alinhar?: "esquerda" | "centro";
};

export type LinkRodape = { id: string; nome: string; href: string };
export type ColunaRodape = { id: string; titulo: string; links: LinkRodape[] };
export type Rodape = { texto: string; colunas: ColunaRodape[] };

export type Site = { secoes: Secao[]; menu: ItemMenu[]; rodape: Rodape; atualizado?: string };

/** Tipos de campo do formulário do painel. */
export type Campo =
  | { chave: keyof Secao; tipo: "texto" | "area" | "imagem" | "video" | "data" | "link"; rotulo: string; ajuda?: string }
  | { chave: "botao"; tipo: "botao"; rotulo: string; ajuda?: string }
  | { chave: "cards"; tipo: "cards"; rotulo: string; ajuda?: string }
  | { chave: "eventos"; tipo: "eventos"; rotulo: string; ajuda?: string }
  | { chave: "colunas"; tipo: "colunas"; rotulo: string }
  | { chave: "altura"; tipo: "altura"; rotulo: string }
  | { chave: "alinhar"; tipo: "alinhar"; rotulo: string };

const CABECALHO: Campo[] = [
  { chave: "rotulo", tipo: "texto", rotulo: "Linha acima do título" },
  { chave: "titulo", tipo: "texto", rotulo: "Título da seção" },
];

/** Nome, ícone, descrição e campos de cada tipo de seção. */
export const TIPOS: Record<TipoSecao, { nome: string; icone: string; desc: string; campos: Campo[]; criavel?: boolean; ancora?: string }> = {
  hero: {
    nome: "Banner do topo",
    icone: "M3 5h18v10H3zM7 19h10",
    desc: "Selo, título, texto, botões, foto de fundo e o vídeo (ou o play da rádio) à direita.",
    ancora: "inicio",
    campos: [
      { chave: "rotulo", tipo: "texto", rotulo: "Selo (acima do título)" },
      { chave: "titulo", tipo: "texto", rotulo: "Título: primeira linha" },
      { chave: "titulo2", tipo: "texto", rotulo: "Título: segunda linha" },
      { chave: "destaque", tipo: "texto", rotulo: "Título: final em dourado", ajuda: "Aparece logo depois da segunda linha, em dourado." },
      { chave: "texto", tipo: "area", rotulo: "Texto abaixo do título" },
      { chave: "botaoApp", tipo: "texto", rotulo: "Texto do botão dourado (instalar o app)" },
      { chave: "botao", tipo: "botao", rotulo: "Segundo botão" },
      { chave: "imagem", tipo: "imagem", rotulo: "Foto de fundo" },
      { chave: "video", tipo: "video", rotulo: "Vídeo à direita", ajuda: "Deixe vazio para mostrar o play da rádio ao vivo." },
      { chave: "capa", tipo: "imagem", rotulo: "Capa do vídeo" },
      { chave: "ate", tipo: "data", rotulo: "Mostrar o vídeo até", ajuda: "Depois dessa data volta o play da rádio. Vazio: o vídeo fica sempre." },
    ],
  },
  atalhos: { nome: "Atalhos (celular)", icone: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z", desc: "Botões de atalho que aparecem só no celular.", campos: [] },
  hoje: { nome: "Cards de hoje", icone: "M5 5h14v14H5zM5 10h14", desc: "Caminhada, programação e liturgia do dia sobre o banner.", campos: [] },
  infobar: { nome: "Barra de informações", icone: "M3 12h18M3 6h18M3 18h18", desc: "Tempo, câmbio, trânsito, metrô, aeroporto e rodoviária.", campos: [] },
  "conexao-sp": {
    nome: "Conexão São Paulo",
    icone: "M4 5h13v14H6a2 2 0 0 1-2-2zM8 9h5M8 13h5",
    desc: "Notícias da Diocese de São Miguel, próximos eventos e o vídeo vertical.",
    ancora: "conexao-sao-paulo",
    campos: [
      ...CABECALHO,
      { chave: "eventos", tipo: "eventos", rotulo: "Próximos eventos", ajuda: "Os que já passaram somem sozinhos do site." },
      { chave: "video", tipo: "video", rotulo: "Vídeo vertical à direita", ajuda: "Vazio: a coluna do vídeo some." },
      { chave: "capa", tipo: "imagem", rotulo: "Capa do vídeo" },
      { chave: "texto", tipo: "texto", rotulo: "Descrição do vídeo (para leitores de tela)" },
    ],
  },
  "sua-diocese": { nome: "Minha diocese", icone: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z", desc: "Notícias da diocese de quem acessa, pela localização.", campos: [] },
  "conexao-litoral": {
    nome: "Conexão Litoral",
    icone: "M2 16c3 0 3-2 6-2s3 2 6 2 3-2 6-2M2 20c3 0 3-2 6-2s3 2 6 2 3-2 6-2",
    desc: "Diocese de Santos, eventos, a Bíblia e as dioceses do litoral.",
    ancora: "conexao-santos",
    campos: [...CABECALHO],
  },
  "conexao-brasil": { nome: "Conexão Brasil", icone: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", desc: "CNBB, Aparecida, Canção Nova e RCC.", ancora: "conexao-brasil", campos: [...CABECALHO] },
  "conexao-mundo": { nome: "Conexão Mundo", icone: "M12 3a9 9 0 1 0 0 18M3 12h18M12 3c3 3 3 15 0 18", desc: "Notícias do Vatican News.", ancora: "conexao-mundo", campos: [...CABECALHO] },
  loja: { nome: "Loja", icone: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2", desc: "Vitrine da loja (os produtos se editam no painel da loja).", campos: [] },
  programacao: { nome: "Programação de hoje", icone: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", desc: "Grade do dia (os programas se editam em Programação).", campos: [] },
  terco: {
    nome: "Terço digital",
    icone: "M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 9v12M8 15h8",
    desc: "O terço para rezar direto na página inicial.",
    ancora: "terco",
    campos: [...CABECALHO, { chave: "texto", tipo: "area", rotulo: "Texto" }, { chave: "botao", tipo: "botao", rotulo: "Link à direita" }],
  },
  formacao: { nome: "Formação", icone: "M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5c-3-.5-6 0-8 1.5z", desc: "Podcasts e programas de formação.", ancora: "formacao", campos: [...CABECALHO] },
  filmes: { nome: "Filmes da fé", icone: "M4 5h16v14H4zM8 5v14M16 5v14", desc: "Catálogo de filmes católicos.", campos: [] },
  pregadores: { nome: "Pregadores (vídeos)", icone: "M5 5h14v10H5zM10 8l4 2-4 2z", desc: "Vídeos de pregadores no YouTube.", campos: [] },

  banner: {
    nome: "Banner",
    icone: "M3 5h18v14H3zM7 15l3-3 3 3 4-4 4 4",
    desc: "Imagem grande com título, texto e botão.",
    criavel: true,
    campos: [
      { chave: "imagem", tipo: "imagem", rotulo: "Imagem" },
      { chave: "rotulo", tipo: "texto", rotulo: "Linha acima do título" },
      { chave: "titulo", tipo: "texto", rotulo: "Título" },
      { chave: "texto", tipo: "area", rotulo: "Texto" },
      { chave: "botao", tipo: "botao", rotulo: "Botão" },
      { chave: "altura", tipo: "altura", rotulo: "Altura" },
      { chave: "alinhar", tipo: "alinhar", rotulo: "Alinhamento do texto" },
    ],
  },
  texto: {
    nome: "Texto",
    icone: "M4 6h16M4 10h16M4 14h10M4 18h12",
    desc: "Título e parágrafos.",
    criavel: true,
    campos: [...CABECALHO, { chave: "texto", tipo: "area", rotulo: "Texto", ajuda: "Deixe uma linha em branco entre os parágrafos." }, { chave: "botao", tipo: "botao", rotulo: "Botão" }],
  },
  cards: {
    nome: "Cards",
    icone: "M3 5h8v6H3zM13 5h8v6h-8zM3 13h8v6H3zM13 13h8v6h-8z",
    desc: "Grade de cards com imagem, título, texto e link.",
    criavel: true,
    campos: [...CABECALHO, { chave: "texto", tipo: "area", rotulo: "Texto abaixo do título" }, { chave: "colunas", tipo: "colunas", rotulo: "Cards por linha" }, { chave: "cards", tipo: "cards", rotulo: "Cards" }],
  },
  video: {
    nome: "Vídeo",
    icone: "M4 5h16v14H4zM10 9l5 3-5 3z",
    desc: "Vídeo enviado ou do YouTube, com título e texto.",
    criavel: true,
    campos: [...CABECALHO, { chave: "texto", tipo: "area", rotulo: "Texto" }, { chave: "video", tipo: "video", rotulo: "Vídeo (arquivo ou link do YouTube)" }, { chave: "capa", tipo: "imagem", rotulo: "Capa" }],
  },
};

/** Âncora (id no HTML) de cada seção, para o painel rolar a pré-visualização até ela. */
export const ancoraDe = (s: Secao) => TIPOS[s.tipo].ancora ?? `secao-${s.id}`;

export const novoId = () => Math.random().toString(36).slice(2, 10);

/** Seções da página inicial como estavam antes do painel. */
export const SECOES_PADRAO: Secao[] = [
  {
    id: "hero",
    tipo: "hero",
    visivel: true,
    rotulo: "Web rádio católica 24 horas · desde 2013",
    titulo: "13 anos de sintonia",
    titulo2: "de vida",
    destaque: "no ar",
    texto: "Música católica, oração e Palavra de Deus o dia inteiro.",
    botaoApp: "Baixar app",
    botao: { texto: "Pedido de oração ou música", link: "" },
    imagem: "/modelo/estudio.webp",
    video: "/videos/aniversario-13-anos-radio-conexao-catolica.mp4",
    capa: "/videos/aniversario-13-anos-radio-conexao-catolica-capa.webp",
    ate: "2026-12-05",
  },
  { id: "atalhos", tipo: "atalhos", visivel: true },
  { id: "hoje", tipo: "hoje", visivel: true },
  { id: "infobar", tipo: "infobar", visivel: true },
  {
    id: "conexao-sp",
    tipo: "conexao-sp",
    visivel: true,
    rotulo: "Notícias",
    titulo: "Conexão São Paulo",
    video: "/videos/convite-padre-radio-conexao-catolica.mp4",
    capa: "/videos/convite-padre-radio-conexao-catolica.webp",
    texto: "Vídeo: convite especial do Papa Leão XIV para a visita do Núncio Apostólico, 5 de dezembro, 19h, na Catedral de São Miguel Arcanjo",
    eventos: EVENTOS_SMP.map((e, i) => ({ id: `ev${i}`, d: e.d, hora: e.hora, titulo: e.titulo, local: e.local, u: e.u })),
  },
  { id: "sua-diocese", tipo: "sua-diocese", visivel: true },
  { id: "conexao-litoral", tipo: "conexao-litoral", visivel: true, rotulo: "Notícias e eventos", titulo: "Conexão Litoral" },
  { id: "conexao-brasil", tipo: "conexao-brasil", visivel: true, rotulo: "Notícias", titulo: "Conexão Brasil" },
  { id: "conexao-mundo", tipo: "conexao-mundo", visivel: true, rotulo: "Notícias", titulo: "Conexão Mundo" },
  { id: "loja", tipo: "loja", visivel: true },
  { id: "programacao", tipo: "programacao", visivel: true },
  {
    id: "terco",
    tipo: "terco",
    visivel: true,
    rotulo: "Terço digital",
    titulo: "Reze o terço agora",
    texto: "Conta por conta, com os mistérios do dia. Deixe a voz guiar, reze em dupla ou entre no modo foco: a tela não apaga até o Amém.",
    botao: { texto: "Abrir em tela própria", link: "/terco" },
  },
  { id: "formacao", tipo: "formacao", visivel: true, rotulo: "Formação", titulo: "Para crescer na fé" },
  { id: "filmes", tipo: "filmes", visivel: true },
  { id: "pregadores", tipo: "pregadores", visivel: true },
];

/** Menu principal como estava antes do painel. */
export const MENU_PADRAO: ItemMenu[] = [
  { id: "m-inicio", label: "Início", href: "/" },
  { id: "m-radio", label: "Rádio Conexão", href: "/radio" },
  { id: "m-noticias", label: "Conexão Notícias", href: "/conexaonoticias" },
  { id: "m-eventos", label: "Eventos", href: "/eventos" },
  { id: "m-formacao", label: "Formação", href: "/formacao" },
  { id: "m-loja", label: "Loja", href: "https://loja.conexaocatolica.com" },
];

const RADIO = "https://radio.conexaocatolica.com";
const lnk = (nome: string, href: string, i: number, c: string): LinkRodape => ({ id: `${c}${i}`, nome, href });

/** Rodapé como estava antes do painel. O link "/app#instalar" instala o app (ou abre o guia do aparelho). */
export const RODAPE_PADRAO: Rodape = {
  texto: "Web rádio católica 24 horas, desde 5 de dezembro de 2013. Fruto da Caminhada da Ressurreição.",
  colunas: [
    {
      id: "r1",
      titulo: "Ouça e reze",
      links: [
        ["Rádio ao vivo", "/radio"],
        ["Programação", `${RADIO}/#programacao`],
        ["Liturgia do dia", "/liturgia"],
        ["Reze o terço", "/terco/app"],
        ["Bíblia Sagrada", "/biblia/app"],
        ["Missas", "/missas"],
        ["Formação", "/formacao"],
      ].map(([n, h], i) => lnk(n, h, i, "r1-")),
    },
    {
      id: "r2",
      titulo: "Notícias",
      links: [
        ["Últimas notícias", "/noticias"],
        ["São Miguel Paulista", "/dioceses"],
        ["Santos", "/baixada-santista"],
        ["Eventos", "/eventos"],
        ["Podcasts", "/podcasts"],
      ].map(([n, h], i) => lnk(n, h, i, "r2-")),
    },
    {
      id: "r3",
      titulo: "A rádio",
      links: [
        ["Sobre a Conexão Católica", "/sobre"],
        ["Contato", "/contato"],
        [`WhatsApp ${SITE.whatsappLabel}`, SITE.whatsapp],
        ["Caminhada da Ressurreição", `${RADIO}/caminhada`],
        ["Loja", "https://loja.conexaocatolica.com"],
        ["Instalar o app", "/app#instalar"],
      ].map(([n, h], i) => lnk(n, h, i, "r3-")),
    },
  ],
};

export const SITE_PADRAO: Site = { secoes: SECOES_PADRAO, menu: MENU_PADRAO, rodape: RODAPE_PADRAO };

const txt = (v: unknown, max = 2000) => (typeof v === "string" ? v.slice(0, max) : undefined);
const botao = (v: unknown): Botao | undefined => {
  if (!v || typeof v !== "object") return undefined;
  const b = v as Botao;
  return { texto: txt(b.texto, 120) ?? "", link: txt(b.link, 500) ?? "" };
};

/** Confere e limpa o que veio do painel: só campos conhecidos, tamanhos limitados. */
export function limparSite(bruto: unknown): Site {
  const d = (bruto ?? {}) as Partial<Site>;
  const secoes = (Array.isArray(d.secoes) ? d.secoes : [])
    .filter((s): s is Secao => !!s && typeof s === "object" && typeof (s as Secao).tipo === "string" && (s as Secao).tipo in TIPOS)
    .slice(0, 80)
    .map((s) => ({
      id: (txt(s.id, 40) || novoId()).replace(/[^\w-]/g, ""),
      tipo: s.tipo,
      visivel: s.visivel !== false,
      rotulo: txt(s.rotulo, 160),
      titulo: txt(s.titulo, 200),
      titulo2: txt(s.titulo2, 200),
      destaque: txt(s.destaque, 120),
      texto: txt(s.texto, 6000),
      botao: botao(s.botao),
      botaoApp: txt(s.botaoApp, 60),
      imagem: txt(s.imagem, 500),
      video: txt(s.video, 500),
      capa: txt(s.capa, 500),
      ate: txt(s.ate, 10),
      colunas: typeof s.colunas === "number" ? Math.min(4, Math.max(1, Math.round(s.colunas))) : undefined,
      altura: s.altura === "baixa" || s.altura === "alta" || s.altura === "media" ? (s.altura as Secao["altura"]) : undefined,
      alinhar: s.alinhar === "centro" ? ("centro" as const) : s.alinhar === "esquerda" ? ("esquerda" as const) : undefined,
      cards: Array.isArray(s.cards)
        ? s.cards.slice(0, 48).map((c) => ({ id: txt(c?.id, 40) || novoId(), imagem: txt(c?.imagem, 500) ?? "", titulo: txt(c?.titulo, 200) ?? "", texto: txt(c?.texto, 1000) ?? "", link: txt(c?.link, 500) ?? "" }))
        : undefined,
      eventos: Array.isArray(s.eventos)
        ? s.eventos
            .slice(0, 60)
            .map((e) => ({ id: txt(e?.id, 40) || novoId(), d: /^\d{4}-\d\d-\d\d$/.test(String(e?.d)) ? String(e.d) : "", hora: txt(e?.hora, 20) ?? "", titulo: txt(e?.titulo, 200) ?? "", local: txt(e?.local, 300) ?? "", u: txt(e?.u, 500) ?? "" }))
            .filter((e) => e.d && e.titulo)
        : undefined,
    }));
  const item = (m: ItemMenu, nivel: number): ItemMenu => ({
    id: txt(m?.id, 40) || novoId(),
    label: txt(m?.label, 60) ?? "",
    href: txt(m?.href, 500) ?? "/",
    ...(nivel === 0 && Array.isArray(m?.filhos) && m.filhos.length ? { filhos: m.filhos.slice(0, 20).map((f) => item(f, 1)).filter((f) => f.label) } : {}),
  });
  const menu = (Array.isArray(d.menu) ? d.menu : []).slice(0, 12).map((m) => item(m, 0)).filter((m) => m.label);
  const r = d.rodape as Partial<Rodape> | undefined;
  const rodape: Rodape = {
    texto: txt(r?.texto, 600) ?? "",
    colunas: (Array.isArray(r?.colunas) ? r.colunas : []).slice(0, 6).map((c) => ({
      id: txt(c?.id, 40) || novoId(),
      titulo: txt(c?.titulo, 60) ?? "",
      links: (Array.isArray(c?.links) ? c.links : [])
        .slice(0, 20)
        .map((l) => ({ id: txt(l?.id, 40) || novoId(), nome: txt(l?.nome, 80) ?? "", href: txt(l?.href, 500) ?? "" }))
        .filter((l) => l.nome && l.href),
    })),
  };
  return { secoes, menu, rodape };
}

/** Junta o que foi salvo com o padrão: seções novas do portal (que ainda não estavam salvas) entram no fim, ocultas. */
export function comPadrao(salvo: Site | null): Site {
  const rodape = salvo?.rodape && (salvo.rodape.texto || salvo.rodape.colunas.length) ? salvo.rodape : RODAPE_PADRAO;
  if (!salvo || !salvo.secoes.length) return { ...SITE_PADRAO, menu: salvo?.menu?.length ? salvo.menu : MENU_PADRAO, rodape, atualizado: salvo?.atualizado };
  const tipos = new Set(salvo.secoes.map((s) => s.tipo));
  const faltam = SECOES_PADRAO.filter((s) => !TIPOS[s.tipo].criavel && !tipos.has(s.tipo)).map((s) => ({ ...s, visivel: false }));
  return { secoes: [...salvo.secoes, ...faltam], menu: salvo.menu.length ? salvo.menu : MENU_PADRAO, rodape, atualizado: salvo.atualizado };
}
