/**
 * Loja virtual do portal: tipos e contas usados no painel (/admin/loja), na loja (/loja) e no servidor.
 * Valores em centavos. Inspirado no que um painel de loja virtual completo oferece
 * (produtos, pedidos, clientes, cupons, relatórios, frete, pagamentos e configurações).
 */

export type StatusProduto = "publicado" | "rascunho" | "privado";
export type SituacaoEstoque = "em-estoque" | "esgotado" | "encomenda";

export type Atributo = { nome: string; opcoes: string[]; usarEmVariacoes: boolean };

export type Variacao = {
  id: string;
  /** Ex.: { Tamanho: "M", Cor: "Azul" } */
  atributos: Record<string, string>;
  preco: number | null;
  precoPromo?: number | null;
  sku?: string;
  estoque?: number | null;
  ativa: boolean;
};

export type Produto = {
  id: string;
  slug: string;
  nome: string;
  descricao: string;
  descricaoCurta: string;
  status: StatusProduto;
  tipo: "simples" | "variavel" | "externo";
  /** Preço normal; null = sob consulta. */
  preco: number | null;
  precoPromo?: number | null;
  promoDe?: string;
  promoAte?: string;
  sku?: string;
  gerenciarEstoque: boolean;
  estoque?: number | null;
  situacao: SituacaoEstoque;
  permitirEncomenda?: boolean;
  limitePorPedido?: number | null;
  vendidoIndividualmente?: boolean;
  categorias: string[];
  tags: string[];
  imagens: string[];
  destaque: boolean;
  /** Peso em kg e medidas em cm (frete). */
  peso?: number | null;
  medidas?: { c?: number | null; l?: number | null; a?: number | null };
  atributos: Atributo[];
  variacoes: Variacao[];
  /** Produto externo: link do botão de compra. */
  linkExterno?: string;
  textoBotao?: string;
  notaCompra?: string;
  ordem?: number;
  vendas?: number;
  criado: string;
  alterado: string;
};

export type Categoria = { id: string; nome: string; slug: string; descricao: string; pai?: string | null; imagem?: string; ordem?: number };

export type StatusPedido = "pendente" | "aguardando" | "processando" | "enviado" | "concluido" | "cancelado" | "reembolsado" | "falhou";

export const STATUS_PEDIDO: Record<StatusPedido, { nome: string; cor: string; texto: string }> = {
  pendente: { nome: "Pagamento pendente", cor: "#9a6b00", texto: "Pedido recebido, aguardando o pagamento." },
  aguardando: { nome: "Aguardando confirmação", cor: "#7a4bc4", texto: "Pagamento informado, aguardando a conferência da equipe." },
  processando: { nome: "Processando", cor: "#1d63d8", texto: "Pagamento confirmado: o pedido está sendo separado." },
  enviado: { nome: "Enviado", cor: "#0f7a8a", texto: "O pedido saiu para entrega." },
  concluido: { nome: "Concluído", cor: "#1d7a3a", texto: "Pedido entregue." },
  cancelado: { nome: "Cancelado", cor: "#6b7280", texto: "Pedido cancelado." },
  reembolsado: { nome: "Reembolsado", cor: "#6b7280", texto: "O valor foi devolvido." },
  falhou: { nome: "Falhou", cor: "#b42318", texto: "O pagamento não foi concluído." },
};

export type Endereco = { cep: string; rua: string; numero: string; complemento?: string; bairro: string; cidade: string; uf: string };

export type ItemPedido = { produtoId: string; variacaoId?: string; nome: string; detalhe?: string; sku?: string; qtd: number; preco: number | null; imagem?: string };

export type NotaPedido = { id: string; texto: string; em: string; paraCliente: boolean; autor: "loja" | "sistema" | "cliente" };

export type Pedido = {
  id: string;
  numero: number;
  /** Código que o cliente recebe para acompanhar o pedido. */
  chave: string;
  criado: string;
  alterado: string;
  status: StatusPedido;
  cliente: { nome: string; email: string; telefone: string; cpf?: string };
  entrega: Endereco | null;
  itens: ItemPedido[];
  subtotal: number;
  desconto: number;
  cupons: string[];
  frete: { metodo: string; nome: string; valor: number } | null;
  total: number;
  temSobConsulta: boolean;
  pagamento: { metodo: string; nome: string; pagoEm?: string; transacao?: string };
  observacao?: string;
  rastreio?: { codigo: string; transportadora: string; link?: string };
  notas: NotaPedido[];
  estoqueBaixado: boolean;
};

export type Cupom = {
  id: string;
  codigo: string;
  descricao: string;
  tipo: "percentual" | "fixo-carrinho" | "fixo-produto";
  valor: number;
  freteGratis: boolean;
  validade?: string;
  minimo?: number | null;
  maximo?: number | null;
  usoIndividual: boolean;
  excluirPromocao: boolean;
  produtos: string[];
  excluirProdutos: string[];
  categorias: string[];
  excluirCategorias: string[];
  emails: string[];
  limiteUso?: number | null;
  limitePorCliente?: number | null;
  limiteItens?: number | null;
  usos: number;
  usadoPor: string[];
  ativo: boolean;
  criado: string;
};

export type MetodoFrete = {
  id: string;
  tipo: "fixo" | "gratis" | "retirada" | "por-peso";
  nome: string;
  /** fixo e retirada: valor; por-peso: valor base. */
  valor: number;
  /** por-peso: valor por kg extra. */
  porKg?: number;
  /** grátis: pedido mínimo (0 = sempre). Fixo: frete grátis acima deste valor (opcional). */
  minimo?: number | null;
  prazo?: string;
  ativo: boolean;
};

export type ZonaFrete = {
  id: string;
  nome: string;
  /** Estados (SP, RJ…) e faixas de CEP ("11000-11999"). Vazio = resto do Brasil. */
  regioes: string[];
  metodos: MetodoFrete[];
};

export type ConfigLoja = {
  geral: {
    nome: string;
    endereco: string;
    cidade: string;
    uf: string;
    cep: string;
    email: string;
    whatsapp: string;
    moeda: "BRL";
    lojaAberta: boolean;
    avisoLoja: string;
    vendaPara: "todo-brasil" | "estados";
    estadosVenda: string[];
  };
  produtos: {
    unidadePeso: "kg" | "g";
    unidadeMedida: "cm" | "m";
    estoqueBaixo: number;
    estoqueEsgotado: number;
    ocultarEsgotados: boolean;
    mostrarEstoque: "sempre" | "pouco" | "nunca";
    paginaLojaOrdem: "destaque" | "recentes" | "preco-menor" | "preco-maior" | "nome" | "mais-vendidos";
    reservarMinutos: number;
  };
  impostos: { precosComImposto: boolean; mostrarAviso: string };
  frete: { zonas: ZonaFrete[]; calcularNoCarrinho: boolean; exigirEndereco: boolean; enviarParaOutroEndereco: boolean };
  pagamentos: {
    pix: { ativo: boolean; titulo: string; chave: string; recebedor: string; cidade: string; instrucoes: string; descontoPercentual: number };
    whatsapp: { ativo: boolean; titulo: string; instrucoes: string };
    transferencia: { ativo: boolean; titulo: string; dados: string; instrucoes: string };
    linkCartao: { ativo: boolean; titulo: string; link: string; instrucoes: string };
    naEntrega: { ativo: boolean; titulo: string; instrucoes: string; soRetirada: boolean };
  };
  contas: {
    compraSemConta: boolean;
    exigirCpf: boolean;
    exigirTelefone: boolean;
    textoPrivacidade: string;
    linkTermos: string;
    guardarPedidosDias: number;
  };
  emails: {
    remetenteNome: string;
    remetenteEmail: string;
    avisarNovoPedido: string;
    rodape: string;
    modelos: Record<StatusPedido, { ativo: boolean; assunto: string; texto: string }>;
  };
  avancado: {
    paginaCarrinho: string;
    paginaFinalizar: string;
    textoFinalizar: string;
    proximoNumero: number;
    prefixoPedido: string;
  };
};

export type DadosLoja = {
  produtos: Produto[];
  categorias: Categoria[];
  tags: string[];
  pedidos: Pedido[];
  cupons: Cupom[];
  config: ConfigLoja;
};

/* ---------- contas ---------- */

export const brl = (centavos: number) => (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const UFS = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];

/** Estado a partir do CEP (faixas dos Correios). */
const FAIXAS_CEP: [number, number, string][] = [
  [1000, 19999, "SP"], [20000, 28999, "RJ"], [29000, 29999, "ES"], [30000, 39999, "MG"], [40000, 48999, "BA"], [49000, 49999, "SE"],
  [50000, 56999, "PE"], [57000, 57999, "AL"], [58000, 58999, "PB"], [59000, 59999, "RN"], [60000, 63999, "CE"], [64000, 64999, "PI"],
  [65000, 65999, "MA"], [66000, 68899, "PA"], [68900, 68999, "AP"], [69000, 69299, "AM"], [69300, 69399, "RR"], [69400, 69899, "AM"],
  [69900, 69999, "AC"], [70000, 72799, "DF"], [72800, 72999, "GO"], [73000, 73699, "DF"], [73700, 76799, "GO"], [76800, 76999, "RO"],
  [77000, 77999, "TO"], [78000, 78899, "MT"], [79000, 79999, "MS"], [80000, 87999, "PR"], [88000, 89999, "SC"], [90000, 99999, "RS"],
];
export const soDigitos = (s: string) => s.replace(/\D/g, "");
export function ufDoCep(cep: string): string | null {
  const n = Number(soDigitos(cep).slice(0, 5));
  if (!n || soDigitos(cep).length !== 8) return null;
  return FAIXAS_CEP.find(([a, b]) => n >= a && n <= b)?.[2] ?? null;
}

export function zonaDoCep(zonas: ZonaFrete[], cep: string): ZonaFrete | null {
  const uf = ufDoCep(cep);
  const n = Number(soDigitos(cep).slice(0, 5));
  if (!uf) return null;
  const casa = (r: string) => {
    const m = r.match(/^(\d{5})\s*-\s*(\d{5})$/);
    if (m) return n >= Number(m[1]) && n <= Number(m[2]);
    return r.toUpperCase() === uf;
  };
  return zonas.find((z) => z.regioes.length && z.regioes.some(casa)) ?? zonas.find((z) => !z.regioes.length) ?? null;
}

const hoje = () => new Date().toISOString().slice(0, 10);

/** Preço que vale agora (promoção dentro do período). */
export function precoAtual(p: { preco: number | null; precoPromo?: number | null; promoDe?: string; promoAte?: string }): number | null {
  if (p.preco === null) return null;
  const promo = p.precoPromo;
  if (promo === null || promo === undefined || promo >= p.preco) return p.preco;
  const d = hoje();
  if (p.promoDe && d < p.promoDe) return p.preco;
  if (p.promoAte && d > p.promoAte) return p.preco;
  return promo;
}
export const emPromocao = (p: Parameters<typeof precoAtual>[0]) => p.preco !== null && precoAtual(p) !== p.preco;

export function estoqueDe(p: Produto, v?: Variacao): number | null {
  if (v && v.estoque !== undefined && v.estoque !== null) return v.estoque;
  return p.gerenciarEstoque ? (p.estoque ?? 0) : null;
}
export function disponivel(p: Produto, v?: Variacao): boolean {
  if (p.situacao === "esgotado" && !p.gerenciarEstoque) return false;
  const e = estoqueDe(p, v);
  if (e === null) return p.situacao !== "esgotado";
  return e > 0 || !!p.permitirEncomenda;
}

export type LinhaCarrinho = { produtoId: string; variacaoId?: string; qtd: number };

export type Calculo = {
  itens: (ItemPedido & { erro?: string })[];
  subtotal: number;
  desconto: number;
  cuponsAplicados: string[];
  erroCupom?: string;
  freteGratis: boolean;
  opcoesFrete: { id: string; nome: string; valor: number; prazo?: string }[];
  frete: { metodo: string; nome: string; valor: number } | null;
  total: number;
  temSobConsulta: boolean;
  pesoKg: number;
  erro?: string;
};

/** Conta o pedido do jeito que o servidor vai cobrar: preços, cupom e frete. */
export function calcular(
  d: Pick<DadosLoja, "produtos" | "cupons" | "config" | "pedidos">,
  linhas: LinhaCarrinho[],
  opc: { cupom?: string; cep?: string; freteId?: string; email?: string; pagamento?: string },
): Calculo {
  const itens: Calculo["itens"] = [];
  let pesoKg = 0;
  for (const l of linhas) {
    const p = d.produtos.find((x) => x.id === l.produtoId && x.status === "publicado");
    if (!p || l.qtd < 1) continue;
    const v = l.variacaoId ? p.variacoes.find((x) => x.id === l.variacaoId && x.ativa) : undefined;
    if (p.tipo === "variavel" && !v) continue;
    let qtd = Math.min(Math.floor(l.qtd), 99);
    if (p.vendidoIndividualmente) qtd = 1;
    if (p.limitePorPedido) qtd = Math.min(qtd, p.limitePorPedido);
    const base = v ? { preco: v.preco ?? p.preco, precoPromo: v.precoPromo ?? null } : p;
    const preco = precoAtual(base);
    const est = estoqueDe(p, v);
    let erro: string | undefined;
    if (!disponivel(p, v)) erro = "Esgotado";
    else if (est !== null && !p.permitirEncomenda && qtd > est) {
      qtd = est;
      erro = `Só ${est} em estoque`;
    }
    pesoKg += (p.peso ?? 0) * qtd;
    itens.push({
      produtoId: p.id,
      variacaoId: v?.id,
      nome: p.nome,
      detalhe: v ? Object.entries(v.atributos).map(([k, x]) => `${k}: ${x}`).join(", ") : undefined,
      sku: v?.sku || p.sku,
      qtd,
      preco,
      imagem: p.imagens[0],
      erro,
    });
  }
  const validos = itens.filter((i) => !i.erro || i.qtd > 0);
  const subtotal = validos.reduce((s, i) => s + (i.preco ?? 0) * i.qtd, 0);
  const temSobConsulta = validos.some((i) => i.preco === null);

  // Cupom
  let desconto = 0;
  let freteGratis = false;
  const cuponsAplicados: string[] = [];
  let erroCupom: string | undefined;
  const codigo = opc.cupom?.trim().toUpperCase();
  if (codigo) {
    const c = d.cupons.find((x) => x.codigo.toUpperCase() === codigo);
    const email = opc.email?.trim().toLowerCase();
    if (!c || !c.ativo) erroCupom = "Cupom não encontrado.";
    else if (c.validade && hoje() > c.validade) erroCupom = "Este cupom venceu.";
    else if (c.limiteUso && c.usos >= c.limiteUso) erroCupom = "Este cupom já atingiu o limite de usos.";
    else if (c.minimo && subtotal < c.minimo) erroCupom = `Cupom válido para compras a partir de ${brl(c.minimo)}.`;
    else if (c.maximo && subtotal > c.maximo) erroCupom = `Cupom válido para compras até ${brl(c.maximo)}.`;
    else if (c.emails.length && email && !c.emails.map((e) => e.toLowerCase()).includes(email)) erroCupom = "Este cupom não vale para este e-mail.";
    else if (c.limitePorCliente && email && c.usadoPor.filter((e) => e === email).length >= c.limitePorCliente) erroCupom = "Você já usou este cupom.";
    else {
      const vale = (i: ItemPedido) => {
        const p = d.produtos.find((x) => x.id === i.produtoId)!;
        if (c.excluirProdutos.includes(p.id)) return false;
        if (c.excluirCategorias.some((k) => p.categorias.includes(k))) return false;
        if (c.excluirPromocao && emPromocao(p)) return false;
        if (c.produtos.length && !c.produtos.includes(p.id)) return false;
        if (c.categorias.length && !c.categorias.some((k) => p.categorias.includes(k))) return false;
        return i.preco !== null;
      };
      const elegiveis = validos.filter(vale);
      const baseCupom = elegiveis.reduce((s, i) => s + (i.preco ?? 0) * i.qtd, 0);
      if (!elegiveis.length && !c.freteGratis) erroCupom = "Este cupom não vale para os produtos do carrinho.";
      else {
        if (c.tipo === "percentual") desconto = Math.round((baseCupom * Math.min(c.valor, 100)) / 100);
        else if (c.tipo === "fixo-carrinho") desconto = Math.min(c.valor, baseCupom);
        else {
          let n = 0;
          for (const i of elegiveis) {
            const q = c.limiteItens ? Math.min(i.qtd, c.limiteItens - n) : i.qtd;
            if (q <= 0) break;
            n += q;
            desconto += Math.min(c.valor, i.preco ?? 0) * q;
          }
        }
        freteGratis = c.freteGratis;
        cuponsAplicados.push(c.codigo);
      }
    }
  }
  desconto = Math.min(desconto, subtotal);

  // Frete
  const opcoesFrete: Calculo["opcoesFrete"] = [];
  const cfg = d.config;
  let erro: string | undefined;
  if (opc.cep && soDigitos(opc.cep).length === 8) {
    const uf = ufDoCep(opc.cep);
    if (!uf) erro = "CEP inválido.";
    else if (cfg.geral.vendaPara === "estados" && !cfg.geral.estadosVenda.includes(uf)) erro = `Ainda não entregamos em ${uf}.`;
    else {
      const zona = zonaDoCep(cfg.frete.zonas, opc.cep);
      const base = subtotal - desconto;
      for (const m of zona?.metodos.filter((x) => x.ativo) ?? []) {
        if (m.tipo === "gratis") {
          if (!m.minimo || base >= m.minimo) opcoesFrete.push({ id: m.id, nome: m.nome, valor: 0, prazo: m.prazo });
        } else if (m.tipo === "retirada") opcoesFrete.push({ id: m.id, nome: m.nome, valor: m.valor, prazo: m.prazo });
        else if (m.tipo === "fixo") opcoesFrete.push({ id: m.id, nome: m.nome, valor: m.minimo && base >= m.minimo ? 0 : m.valor, prazo: m.prazo });
        else opcoesFrete.push({ id: m.id, nome: m.nome, valor: m.valor + Math.max(0, Math.ceil(pesoKg - 1)) * (m.porKg ?? 0), prazo: m.prazo });
      }
      if (freteGratis) for (const o of opcoesFrete) o.valor = 0;
      if (!opcoesFrete.length) erro = "Não há entrega para este CEP. Fale com a equipe pelo WhatsApp.";
    }
  }
  const escolhido = opcoesFrete.find((o) => o.id === opc.freteId) ?? opcoesFrete[0] ?? null;
  const frete = escolhido ? { metodo: escolhido.id, nome: escolhido.nome, valor: escolhido.valor } : null;

  // Desconto do Pix
  let total = subtotal - desconto + (frete?.valor ?? 0);
  if (opc.pagamento === "pix" && cfg.pagamentos.pix.descontoPercentual > 0) {
    const dPix = Math.round(((subtotal - desconto) * cfg.pagamentos.pix.descontoPercentual) / 100);
    desconto += dPix;
    total -= dPix;
  }
  return { itens, subtotal, desconto, cuponsAplicados, erroCupom, freteGratis, opcoesFrete, frete, total: Math.max(0, total), temSobConsulta, pesoKg, erro };
}

/** Pix "copia e cola" (BR Code estático do Banco Central). */
export function pixCopiaECola({ chave, recebedor, cidade, valor, txid }: { chave: string; recebedor: string; cidade: string; valor: number; txid: string }) {
  const limpa = (s: string, n: number) =>
    s
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^A-Za-z0-9 ]/g, "")
      .toUpperCase()
      .slice(0, n)
      .trim() || "LOJA";
  const campo = (id: string, v: string) => `${id}${String(v.length).padStart(2, "0")}${v}`;
  const conta = campo("00", "br.gov.bcb.pix") + campo("01", chave.trim());
  const corpo =
    campo("00", "01") +
    campo("26", conta) +
    campo("52", "0000") +
    campo("53", "986") +
    (valor > 0 ? campo("54", (valor / 100).toFixed(2)) : "") +
    campo("58", "BR") +
    campo("59", limpa(recebedor, 25)) +
    campo("60", limpa(cidade, 15)) +
    campo("62", campo("05", txid.replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***")) +
    "6304";
  let crc = 0xffff;
  for (let i = 0; i < corpo.length; i++) {
    crc ^= corpo.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return corpo + crc.toString(16).toUpperCase().padStart(4, "0");
}

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

/** Texto de um modelo de e-mail/mensagem com os dados do pedido. */
export function preencherModelo(t: string, p: Pedido, loja: string) {
  return t
    .replaceAll("{nome}", p.cliente.nome.split(" ")[0])
    .replaceAll("{pedido}", `#${p.numero}`)
    .replaceAll("{total}", brl(p.total))
    .replaceAll("{loja}", loja)
    .replaceAll("{rastreio}", p.rastreio?.codigo ?? "")
    .replaceAll("{status}", STATUS_PEDIDO[p.status].nome);
}
