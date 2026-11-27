import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { pastaDados } from "@/lib/baixada-dados";
import { PRODUTOS as INICIAIS } from "@/lib/loja";
import { SITE } from "@/lib/site";
import {
  calcular,
  type ConfigLoja,
  type DadosLoja,
  type LinhaCarrinho,
  type Pedido,
  type Produto,
  slugify,
  STATUS_PEDIDO,
  type StatusPedido,
} from "@/lib/loja-tipos";

/**
 * Dados da loja (produtos, pedidos, cupons e configurações), guardados em disco na mesma pasta
 * dos outros painéis, fora da pasta do portal: sobrevivem às publicações na Hostinger.
 */

/* ---------- acesso ao painel: e-mail + a mesma senha dos outros painéis ---------- */

// Guardamos só o resumo (hash) do e-mail do responsável, nunca o endereço em texto. ADMIN_EMAIL troca no servidor.
const EMAIL_HASH = "e85a9294c67d8136aefe1da52e81d4dc7fc540c337211090f2682a82164ca7a4";
export function emailConfere(email: string) {
  const dado = createHash("sha256").update(email.trim().toLowerCase()).digest();
  const certo = process.env.ADMIN_EMAIL
    ? createHash("sha256").update(process.env.ADMIN_EMAIL.trim().toLowerCase()).digest()
    : Buffer.from(EMAIL_HASH, "hex");
  return timingSafeEqual(dado, certo);
}

/* ---------- configuração padrão ---------- */

const MODELO = (assunto: string, texto: string, ativo = true) => ({ ativo, assunto, texto });

export function configPadrao(): ConfigLoja {
  const fone = SITE.whatsapp.replace(/\D/g, "");
  return {
    geral: {
      nome: "Loja da Rádio Conexão Católica",
      endereco: "",
      cidade: "São Paulo",
      uf: "SP",
      cep: "",
      email: "",
      whatsapp: fone,
      moeda: "BRL",
      lojaAberta: true,
      avisoLoja: "",
      vendaPara: "todo-brasil",
      estadosVenda: [],
    },
    produtos: {
      unidadePeso: "kg",
      unidadeMedida: "cm",
      estoqueBaixo: 2,
      estoqueEsgotado: 0,
      ocultarEsgotados: false,
      mostrarEstoque: "pouco",
      paginaLojaOrdem: "destaque",
      reservarMinutos: 60,
    },
    impostos: { precosComImposto: true, mostrarAviso: "" },
    frete: {
      calcularNoCarrinho: true,
      exigirEndereco: true,
      enviarParaOutroEndereco: false,
      zonas: [
        {
          id: "baixada",
          nome: "Baixada Santista",
          regioes: ["11000-11999"],
          metodos: [
            { id: "retirada-santos", tipo: "retirada", nome: "Retirar na rádio", valor: 0, prazo: "Combinar pelo WhatsApp", ativo: true },
            { id: "entrega-baixada", tipo: "fixo", nome: "Entrega na Baixada Santista", valor: 1500, minimo: 15000, prazo: "2 a 4 dias úteis", ativo: true },
          ],
        },
        {
          id: "sp",
          nome: "Estado de São Paulo",
          regioes: ["SP"],
          metodos: [{ id: "correios-sp", tipo: "por-peso", nome: "Correios", valor: 2200, porKg: 600, prazo: "3 a 7 dias úteis", ativo: true }],
        },
        {
          id: "brasil",
          nome: "Resto do Brasil",
          regioes: [],
          metodos: [{ id: "correios-br", tipo: "por-peso", nome: "Correios", valor: 3500, porKg: 900, prazo: "5 a 12 dias úteis", ativo: true }],
        },
      ],
    },
    pagamentos: {
      pix: { ativo: false, titulo: "Pix", chave: "", recebedor: "Radio Conexao Catolica", cidade: "Sao Paulo", instrucoes: "Pague com o QR Code ou o Pix copia e cola. A equipe confere e confirma o pedido.", descontoPercentual: 0 },
      whatsapp: { ativo: true, titulo: "Combinar pelo WhatsApp", instrucoes: "A equipe da rádio fala com você pelo WhatsApp para combinar o pagamento (Pix ou cartão)." },
      transferencia: { ativo: false, titulo: "Transferência bancária", dados: "", instrucoes: "Faça a transferência e envie o comprovante pelo WhatsApp com o número do pedido." },
      linkCartao: { ativo: false, titulo: "Cartão de crédito (link de pagamento)", link: "", instrucoes: "Você será levado ao link seguro de pagamento com cartão." },
      naEntrega: { ativo: false, titulo: "Pagar na retirada", instrucoes: "Pague em dinheiro, Pix ou cartão ao retirar na rádio.", soRetirada: true },
    },
    contas: {
      compraSemConta: true,
      exigirCpf: false,
      exigirTelefone: true,
      textoPrivacidade: "Seus dados são usados só para processar o pedido e falar com você sobre ele.",
      linkTermos: "",
      guardarPedidosDias: 0,
    },
    emails: {
      remetenteNome: "Loja da Rádio Conexão Católica",
      remetenteEmail: "",
      avisarNovoPedido: "",
      rodape: "Rádio Conexão Católica: evangelizando 24 horas.",
      modelos: {
        pendente: MODELO("Recebemos seu pedido {pedido}", "Olá, {nome}! Recebemos o seu pedido {pedido} de {total} na {loja}. Assim que o pagamento for confirmado, avisamos você."),
        aguardando: MODELO("Pedido {pedido}: pagamento em conferência", "Olá, {nome}! Recebemos o aviso de pagamento do pedido {pedido}. Estamos conferindo."),
        processando: MODELO("Pedido {pedido} confirmado", "Olá, {nome}! O pagamento do pedido {pedido} foi confirmado e já estamos separando tudo com carinho."),
        enviado: MODELO("Pedido {pedido} enviado", "Olá, {nome}! Seu pedido {pedido} saiu para entrega. Código de rastreio: {rastreio}."),
        concluido: MODELO("Pedido {pedido} concluído", "Olá, {nome}! Seu pedido {pedido} foi concluído. Obrigado por ajudar a manter a evangelização no ar!"),
        cancelado: MODELO("Pedido {pedido} cancelado", "Olá, {nome}. O pedido {pedido} foi cancelado. Qualquer dúvida, fale com a gente."),
        reembolsado: MODELO("Pedido {pedido} reembolsado", "Olá, {nome}. O valor do pedido {pedido} foi devolvido."),
        falhou: MODELO("Pedido {pedido}: pagamento não concluído", "Olá, {nome}. O pagamento do pedido {pedido} não foi concluído. Podemos ajudar?", false),
      },
    },
    avancado: {
      paginaCarrinho: "/loja",
      paginaFinalizar: "/loja",
      textoFinalizar: "Obrigado! Cada compra ajuda a manter a evangelização no ar.",
      proximoNumero: 1001,
      prefixoPedido: "",
    },
  };
}

function dadosIniciais(): DadosLoja {
  const agora = new Date().toISOString();
  const cats = ["Terços", "Livros", "Vestuário", "Acessórios"];
  const categorias = cats.map((nome, i) => ({ id: slugify(nome), nome, slug: slugify(nome), descricao: "", ordem: i }));
  const produtos: Produto[] = INICIAIS.map((p, i) => ({
    id: randomBytes(6).toString("hex"),
    slug: p.slug,
    nome: p.nome,
    descricao: p.descricao,
    descricaoCurta: "",
    status: "publicado",
    tipo: "simples",
    preco: p.preco,
    precoPromo: null,
    gerenciarEstoque: false,
    estoque: null,
    situacao: "em-estoque",
    categorias: [slugify(p.categoria)],
    tags: [],
    imagens: [p.imagem],
    destaque: !!p.destaque,
    peso: null,
    medidas: {},
    atributos: [],
    variacoes: [],
    ordem: i,
    vendas: 0,
    criado: agora,
    alterado: agora,
  }));
  return { produtos, categorias, tags: [], pedidos: [], cupons: [], config: configPadrao() };
}

/* ---------- leitura e gravação ---------- */

const arquivo = () => path.join(pastaDados(), "loja.json");

/** Junta a configuração guardada com a padrão (campos novos ganham o valor padrão). */
function mesclar<T>(padrao: T, salvo: unknown): T {
  if (Array.isArray(padrao) || typeof padrao !== "object" || padrao === null) return (salvo ?? padrao) as T;
  const s = (salvo ?? {}) as Record<string, unknown>;
  const r: Record<string, unknown> = { ...(padrao as Record<string, unknown>) };
  for (const k of Object.keys(s)) r[k] = k in r ? mesclar(r[k], s[k]) : s[k];
  return r as T;
}

export async function lerLoja(): Promise<DadosLoja> {
  try {
    const d = JSON.parse(await readFile(arquivo(), "utf-8")) as DadosLoja;
    return { produtos: d.produtos ?? [], categorias: d.categorias ?? [], tags: d.tags ?? [], pedidos: d.pedidos ?? [], cupons: d.cupons ?? [], config: mesclar(configPadrao(), d.config) };
  } catch {
    return dadosIniciais();
  }
}

let fila: Promise<unknown> = Promise.resolve();
export function salvarLoja<R>(mudar: (d: DadosLoja) => R | Promise<R>): Promise<{ d: DadosLoja; r: R }> {
  const tarefa = fila.then(async () => {
    const d = await lerLoja();
    const r = await mudar(d);
    const tmp = `${arquivo()}.${process.pid}.tmp`;
    await writeFile(tmp, JSON.stringify(d));
    await rename(tmp, arquivo());
    return { d, r };
  });
  fila = tarefa.catch(() => {});
  return tarefa;
}

export const novoIdLoja = () => randomBytes(6).toString("hex");

/* ---------- o que a loja pública pode ver ---------- */

export function vitrine(d: DadosLoja) {
  const cfg = d.config;
  const produtos = d.produtos
    .filter((p) => p.status === "publicado")
    .filter((p) => !(cfg.produtos.ocultarEsgotados && p.situacao === "esgotado"))
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      nome: p.nome,
      descricao: p.descricao,
      descricaoCurta: p.descricaoCurta,
      tipo: p.tipo,
      preco: p.preco,
      precoPromo: p.precoPromo,
      promoDe: p.promoDe,
      promoAte: p.promoAte,
      gerenciarEstoque: p.gerenciarEstoque,
      estoque: cfg.produtos.mostrarEstoque === "nunca" ? undefined : p.estoque,
      situacao: p.situacao,
      permitirEncomenda: p.permitirEncomenda,
      limitePorPedido: p.limitePorPedido,
      vendidoIndividualmente: p.vendidoIndividualmente,
      categorias: p.categorias,
      tags: p.tags,
      imagens: p.imagens,
      destaque: p.destaque,
      atributos: p.atributos.filter((a) => a.usarEmVariacoes),
      variacoes: p.variacoes.filter((v) => v.ativa),
      linkExterno: p.linkExterno,
      textoBotao: p.textoBotao,
      ordem: p.ordem,
      vendas: p.vendas,
      criado: p.criado,
      peso: p.peso,
    }));
  const pg = cfg.pagamentos;
  return {
    produtos,
    categorias: d.categorias,
    config: {
      nome: cfg.geral.nome,
      lojaAberta: cfg.geral.lojaAberta,
      avisoLoja: cfg.geral.avisoLoja,
      whatsapp: cfg.geral.whatsapp,
      estoqueBaixo: cfg.produtos.estoqueBaixo,
      mostrarEstoque: cfg.produtos.mostrarEstoque,
      ordem: cfg.produtos.paginaLojaOrdem,
      avisoImposto: cfg.impostos.mostrarAviso,
      exigirCpf: cfg.contas.exigirCpf,
      exigirTelefone: cfg.contas.exigirTelefone,
      exigirEndereco: cfg.frete.exigirEndereco,
      textoPrivacidade: cfg.contas.textoPrivacidade,
      linkTermos: cfg.contas.linkTermos,
      textoFinalizar: cfg.avancado.textoFinalizar,
      pagamentos: [
        pg.pix.ativo && pg.pix.chave && { id: "pix", titulo: pg.pix.titulo, instrucoes: pg.pix.instrucoes, desconto: pg.pix.descontoPercentual },
        pg.whatsapp.ativo && { id: "whatsapp", titulo: pg.whatsapp.titulo, instrucoes: pg.whatsapp.instrucoes },
        pg.transferencia.ativo && { id: "transferencia", titulo: pg.transferencia.titulo, instrucoes: pg.transferencia.instrucoes },
        pg.linkCartao.ativo && pg.linkCartao.link && { id: "cartao", titulo: pg.linkCartao.titulo, instrucoes: pg.linkCartao.instrucoes },
        pg.naEntrega.ativo && { id: "entrega", titulo: pg.naEntrega.titulo, instrucoes: pg.naEntrega.instrucoes, soRetirada: pg.naEntrega.soRetirada },
      ].filter(Boolean) as { id: string; titulo: string; instrucoes: string; desconto?: number; soRetirada?: boolean }[],
    },
  };
}
export type Vitrine = ReturnType<typeof vitrine>;

/* ---------- pedidos ---------- */

export type NovoPedido = {
  linhas: LinhaCarrinho[];
  cupom?: string;
  freteId?: string;
  pagamento: string;
  cliente: { nome: string; email: string; telefone: string; cpf?: string };
  entrega: Pedido["entrega"];
  observacao?: string;
};

/** Cria o pedido com os preços do servidor, baixa o estoque e conta o uso do cupom. */
export async function criarPedido(n: NovoPedido) {
  return salvarLoja((d) => {
    const cfg = d.config;
    if (!cfg.geral.lojaAberta) throw new Error("A loja está fechada no momento.");
    const pg = vitrine(d).config.pagamentos.find((p) => p.id === n.pagamento);
    if (!pg) throw new Error("Escolha uma forma de pagamento.");
    const c = calcular(d, n.linhas, { cupom: n.cupom, cep: n.entrega?.cep, freteId: n.freteId, email: n.cliente.email, pagamento: n.pagamento });
    const itens = c.itens.filter((i) => i.qtd > 0 && i.erro !== "Esgotado");
    if (!itens.length) throw new Error("O carrinho está vazio ou os produtos esgotaram.");
    if (n.cupom && c.erroCupom) throw new Error(c.erroCupom);
    if (cfg.frete.exigirEndereco && !n.entrega) throw new Error("Informe o endereço de entrega.");
    if (n.entrega && c.erro) throw new Error(c.erro);
    if (pg.soRetirada && c.frete && !/retirad/i.test(c.frete.nome) && c.frete.valor > 0) throw new Error("Pagar na retirada vale só para retirada na rádio.");

    const agora = new Date().toISOString();
    const numero = Math.max(cfg.avancado.proximoNumero, ...d.pedidos.map((p) => p.numero + 1));
    cfg.avancado.proximoNumero = numero + 1;
    const pedido: Pedido = {
      id: novoIdLoja(),
      numero,
      chave: randomBytes(9).toString("base64url"),
      criado: agora,
      alterado: agora,
      status: n.pagamento === "whatsapp" || n.pagamento === "entrega" ? "aguardando" : "pendente",
      cliente: { nome: n.cliente.nome.trim(), email: n.cliente.email.trim().toLowerCase(), telefone: n.cliente.telefone.trim(), cpf: n.cliente.cpf?.trim() || undefined },
      entrega: n.entrega,
      itens: itens.map(({ erro: _e, ...i }) => i),
      subtotal: c.subtotal,
      desconto: c.desconto,
      cupons: c.cuponsAplicados,
      frete: c.frete,
      total: c.total,
      temSobConsulta: c.temSobConsulta,
      pagamento: { metodo: pg.id, nome: pg.titulo },
      observacao: n.observacao?.trim() || undefined,
      notas: [{ id: novoIdLoja(), texto: "Pedido feito na loja do portal.", em: agora, paraCliente: false, autor: "sistema" }],
      estoqueBaixado: false,
    };
    baixarEstoque(d, pedido, -1);
    for (const codigo of c.cuponsAplicados) {
      const cp = d.cupons.find((x) => x.codigo === codigo);
      if (cp) {
        cp.usos++;
        cp.usadoPor.push(pedido.cliente.email);
      }
    }
    d.pedidos.unshift(pedido);
    return pedido;
  });
}

/** Baixa (sinal -1) ou devolve (+1) o estoque e as vendas do pedido. */
export function baixarEstoque(d: DadosLoja, p: Pedido, sinal: 1 | -1) {
  if (sinal === -1 && p.estoqueBaixado) return;
  if (sinal === 1 && !p.estoqueBaixado) return;
  for (const i of p.itens) {
    const prod = d.produtos.find((x) => x.id === i.produtoId);
    if (!prod) continue;
    prod.vendas = Math.max(0, (prod.vendas ?? 0) - sinal * i.qtd);
    const v = i.variacaoId ? prod.variacoes.find((x) => x.id === i.variacaoId) : undefined;
    if (v && v.estoque !== undefined && v.estoque !== null) v.estoque += sinal * i.qtd;
    else if (prod.gerenciarEstoque) {
      prod.estoque = (prod.estoque ?? 0) + sinal * i.qtd;
      prod.situacao = prod.estoque > d.config.produtos.estoqueEsgotado ? "em-estoque" : prod.permitirEncomenda ? "encomenda" : "esgotado";
    }
  }
  p.estoqueBaixado = sinal === -1;
}

/** Status que devolvem o estoque ao entrar neles. */
export const DEVOLVE_ESTOQUE: StatusPedido[] = ["cancelado", "reembolsado", "falhou"];

export function mudarStatus(d: DadosLoja, p: Pedido, status: StatusPedido) {
  if (p.status === status) return;
  const antes = p.status;
  p.status = status;
  p.alterado = new Date().toISOString();
  if (DEVOLVE_ESTOQUE.includes(status)) baixarEstoque(d, p, 1);
  else baixarEstoque(d, p, -1);
  if ((status === "processando" || status === "concluido") && !p.pagamento.pagoEm) p.pagamento.pagoEm = p.alterado;
  p.notas.unshift({ id: novoIdLoja(), texto: `Status: ${STATUS_PEDIDO[antes].nome} → ${STATUS_PEDIDO[status].nome}.`, em: p.alterado, paraCliente: false, autor: "sistema" });
}
