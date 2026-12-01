import type { Faixa } from "@/components/terco/TrilhaMariana";
import { ESTANTES } from "./estantes";

/* ---------- músicas para ouvir a Palavra (domínio público e CC0, Wikimedia Commons) ---------- */

export const FAIXAS_BIBLIA: Faixa[] = [
  {
    arquivo: "/biblia/trilhas/air-bach-cordas.mp3",
    titulo: "Air",
    detalhe: "J. S. Bach · cordas",
    credito: "Air Force Strings, Banda da Força Aérea dos EUA",
    licenca: "Domínio público",
    fonte: "https://commons.wikimedia.org/wiki/File:Air_-_Air_Force_Strings_-_United_States_Air_Force_Band.mp3",
  },
  {
    arquivo: "/biblia/trilhas/jesus-alegria-bach.mp3",
    titulo: "Jesus, alegria dos homens",
    detalhe: "J. S. Bach · BWV 147",
    credito: "Orchestra Gli Armonici",
    licenca: "CC0",
    fonte: "https://commons.wikimedia.org/wiki/File:Bach,_BWV_147,_10._Jesus_bleibet_meine_Freude.ogg",
  },
  {
    arquivo: "/biblia/trilhas/adagio-albinoni-oboe.mp3",
    titulo: "Adagio",
    detalhe: "Tomaso Albinoni · oboé e cordas",
    credito: "Gravação CC0",
    licenca: "CC0",
    fonte: "https://commons.wikimedia.org/wiki/File:Albinoni,_Concerto_for_Oboe_and_Strings_No._2_in_D_minor,_Op._9,_II._Adagio.ogg",
  },
  {
    arquivo: "/biblia/trilhas/panis-angelicus-franck.mp3",
    titulo: "Panis Angelicus",
    detalhe: "César Franck",
    credito: "Mentxuwiki",
    licenca: "CC0",
    fonte: "https://commons.wikimedia.org/wiki/File:Panis_Angelicus_Cesar_Frank.webm",
  },
];

/** A harmonia da trilha da capela muda com o tipo de livro que se ouve. */
export const HARMONIA: Record<string, [string, string]> = {
  pentateuco: ["gozosos", "Em tom de criação e aliança"],
  historicos: ["gloriosos", "Em tom de caminho e promessa"],
  sapienciais: ["luminosos", "Em tom de salmo e sabedoria"],
  "profetas-maiores": ["dolorosos", "Em tom de profecia e esperança"],
  "profetas-menores": ["misericordia", "Em tom de conversão"],
  evangelhos: ["gloriosos", "Em tom de Evangelho"],
  atos: ["luminosos", "Em tom de Pentecostes"],
  paulo: ["gozosos", "Em tom de carta à comunidade"],
  catolicas: ["misericordia", "Em tom de exortação"],
  apocalipse: ["gloriosos", "Em tom de esperança final"],
};
export const estanteDe = (slug: string) => [...ESTANTES.AT, ...ESTANTES.NT].find((e) => e.slugs.includes(slug));

/** Modo da trilha da capela e a frase do tom, conforme o livro. */
export const harmoniaDe = (slug: string): [string, string] => HARMONIA[estanteDe(slug)?.id ?? "evangelhos"] ?? HARMONIA.evangelhos;
