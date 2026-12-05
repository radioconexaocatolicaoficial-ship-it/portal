import "server-only";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { cacheLife } from "next/cache";
import type { MateriaExterna } from "@/components/news/PaginaConexao";
import { codigoDoPost, NOTICIAS_INSTAGRAM_RADIO, NOTICIAS_INSTAGRAM_SMP } from "@/lib/conexao-sp";
import { type EventoCartao, proximosEventosSantos, proximosEventosSP } from "@/lib/eventos-sp";
import { postsInstagram } from "@/lib/instagram";
import { materiasSantos } from "@/lib/materias-santos";
import type { Article } from "@/lib/news";

const SMP = ["Diocese de São Miguel Paulista", "Rádio Conexão Católica"];
const base = { slug: "", body: [], author: null, externo: true as const };

function fotoDoPost(u: string): string | null {
  const codigo = codigoDoPost(u);
  if (!codigo) return null;
  for (const ext of ["webp", "jpg", "jpeg", "png"]) {
    const arquivo = path.join(process.cwd(), "public", "conexao-sp", `${codigo}.${ext}`);
    // ?v= muda quando a imagem é trocada (tamanho do arquivo): o navegador não fica com a antiga guardada
    if (existsSync(arquivo)) return `/conexao-sp/${codigo}.${ext}?v=${statSync(arquivo).size.toString(36)}`;
  }
  return null;
}

const deEvento = (e: EventoCartao, fonte: string, editoria: string): MateriaExterna => ({
  ...base,
  id: `ev-${e.d}-${e.titulo.slice(0, 40)}`,
  title: e.titulo,
  summary: [e.hora, e.local].filter(Boolean).join(" · "),
  image: e.foto,
  link: e.u,
  source: fonte,
  editoria,
  tags: [editoria],
  isEvent: true,
  date: new Date(`${e.d}T12:00:00-03:00`).toISOString(),
});

/** Posts do Instagram (da API oficial ou, sem a chave, os cadastrados em conexao-sp.ts) como matérias. */
async function doInstagram(conta: "radio" | "diocese", fonte: string): Promise<MateriaExterna[]> {
  const vivos = await postsInstagram(conta).catch(() => []);
  const lista = vivos.length > 0 ? vivos : (conta === "radio" ? NOTICIAS_INSTAGRAM_RADIO : NOTICIAS_INSTAGRAM_SMP).map((n) => ({ ...n, image: null }));
  return lista.map((p) => ({
    ...base,
    id: `ig-${p.id}`,
    title: p.title,
    summary: p.summary,
    image: p.image ?? fotoDoPost(p.u),
    link: p.u,
    source: fonte,
    editoria: "sao-paulo",
    tags: ["sao-paulo"],
    isEvent: false,
    date: new Date(p.date).toISOString(),
  }));
}

/** Matérias que não estão na lista geral do portal: posts da rádio e da diocese, agendas de SP e de Santos. */
export async function extrasConexaoNoticias(): Promise<MateriaExterna[]> {
  const [eventosSP, eventosSantos, radio, smp, santos] = await Promise.all([
    proximosEventosSP(),
    proximosEventosSantos(),
    doInstagram("radio", "Rádio Conexão Católica"),
    doInstagram("diocese", "Diocese de São Miguel Paulista"),
    materiasSantos(),
  ]);
  return [
    ...eventosSP.filter((e) => !SMP.includes(e.fonte)).map((e) => deEvento(e, "Agenda de São Paulo", "sao-paulo")),
    ...eventosSP.filter((e) => SMP.includes(e.fonte)).map((e) => deEvento(e, "Agenda da Conexão Católica", "sao-paulo")),
    ...eventosSantos.map((e) => deEvento(e, "Agenda da Diocese de Santos", "litoral")),
    ...radio,
    ...smp,
    ...santos,
  ];
}

/** Hora de agora com o mesmo cache das notícias (a página é pré-renderizada). */
export async function agora() {
  "use cache";
  cacheLife({ stale: 30, revalidate: 120, expire: 3600 });
  return Date.now();
}

/**
 * A manchete é a notícia mais nova com foto; nos cards, as notícias se revezam entre as fontes
 * e os próximos eventos (do mais perto ao mais longe) entram intercalados.
 */
export function misturar(lista: Article[], agora: number): Article[] {
  // Nas agendas a data é a do evento; nos feeds, a da publicação: anúncio antigo fica de fora.
  const ontem = new Date(agora - 86_400_000).toISOString();
  lista = lista.filter((a) => !a.isEvent || a.date >= ontem);
  const eventos = lista.filter((a) => a.isEvent).sort((a, b) => a.date.localeCompare(b.date));
  // O revezamento entre as fontes vale para os últimos 45 dias; as mais antigas só completam a seção.
  const recente = new Date(agora - 45 * 86_400_000).toISOString();
  const todas = lista.filter((a) => !a.isEvent).sort((a, b) => b.date.localeCompare(a.date));
  const novas = todas.filter((a) => a.date >= recente);
  const porFonte = new Map<string, Article[]>();
  for (const a of novas) porFonte.set(a.source, [...(porFonte.get(a.source) ?? []), a]);
  const noticias: Article[] = [];
  for (let i = 0; noticias.length < novas.length; i++) for (const l of porFonte.values()) if (l[i]) noticias.push(l[i]);
  noticias.push(...todas.filter((a) => a.date < recente));
  const manchete = noticias.find((a) => a.image) ?? noticias[0];
  const resto = noticias.filter((a) => a !== manchete);
  const saida: Article[] = manchete ? [manchete] : [];
  while (resto.length || eventos.length) {
    if (eventos.length) saida.push(eventos.shift() as Article);
    if (resto.length) saida.push(resto.shift() as Article);
  }
  return saida;
}
