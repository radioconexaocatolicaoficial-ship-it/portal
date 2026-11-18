import lista from "./filmes-catolicos.json";
import { THE_CHOSEN } from "./the-chosen";

/**
 * Catálogo "Filmes da fé": vem da pasta filmes-catolicos/ do repositório (um arquivo por filme,
 * com o link do YouTube). O script scripts/filmes-catolicos.mjs lê a pasta antes de cada build
 * e gera filmes-catolicos.json. Para pôr ou tirar um filme, basta mexer na pasta (veja o LEIA-ME.txt de lá).
 */
export type Completo = { yt: string; rotulo: string; canal: string };

export type Filme = {
  id: string;
  titulo: string;
  ano: string;
  direcao: string;
  formato: "Filme" | "Série" | "Minissérie" | "Animação" | "Documentário";
  tema: "Jesus" | "Maria" | "Apóstolos" | "Santos" | "Igreja";
  sinopse: string;
  /** Vídeo usado para a capa */
  yt: string;
  /** A capa do YouTube em alta resolução existe? Nem todo vídeo tem; sem ela usamos a menor. */
  max: boolean;
  completo?: Completo[];
  /** Séries: temporadas com os episódios (assistidos no site oficial ou, quando houver, no YouTube oficial) */
  temporadas?: Temporada[];
  /** Site oficial para assistir */
  site?: string;
  /** Card de uma temporada só (as séries aparecem uma temporada por card) */
  temporada?: number;
  /** Capa própria (ex.: capa oficial da temporada), no lugar da imagem do YouTube */
  capa?: string;
  /** Texto do selo do card, no lugar do tema */
  selo?: string;
};

export type Episodio = { n: number; titulo: string; duracao: string; link: string; yt?: string };
export type Temporada = { n: number; episodios: Episodio[]; aviso?: string };

type DaPasta = Omit<Filme, "max" | "completo"> & { canal: string };

// Cada arquivo da pasta é um filme para assistir inteiro no site; The Chosen vem logo depois do primeiro
const DA_PASTA: Filme[] = (lista as DaPasta[]).map(({ canal, ...f }) => ({
  ...f,
  max: false,
  completo: [{ yt: f.yt, rotulo: f.formato === "Filme" ? "Filme completo" : `${f.formato} completo`, canal: canal || "YouTube" }],
}));

export const FILMES: Filme[] = [...DA_PASTA.slice(0, 1), THE_CHOSEN, ...DA_PASTA.slice(1)];

/** Ano de estreia de cada temporada de The Chosen. */
const ANO_TEMPORADA: Record<string, Record<number, string>> = {
  "the-chosen": { 1: "2019", 2: "2021", 3: "2022", 4: "2024", 5: "2025" },
};

/**
 * Cards do catálogo: cada temporada de uma série vira um card próprio (com só os episódios dela),
 * para a seção não ficar com poucos cards.
 */
export const FILMES_CARDS: Filme[] = FILMES.flatMap((f) => {
  if (!f.temporadas || f.temporadas.length < 2) return [f];
  return f.temporadas.map((t) => {
    const ytEpisodio = t.episodios.find((e) => e.yt)?.yt;
    return {
      ...f,
      id: `${f.id}-t${t.n}`,
      titulo: `${f.titulo}, ${t.n}ª temporada`,
      ano: ANO_TEMPORADA[f.id]?.[t.n] ?? f.ano,
      temporadas: [t],
      temporada: t.n,
      selo: f.id === "the-chosen" ? "The Chosen" : undefined,
      // Capa oficial de cada temporada (arte dos DVDs da loja oficial da série)
      capa: f.id === "the-chosen" ? `/filmes/the-chosen-t${t.n}.webp` : undefined,
      // Só a temporada com episódios no YouTube oficial passa completa dentro do portal.
      completo: ytEpisodio ? f.completo : undefined,
      yt: ytEpisodio ?? f.yt,
      max: ytEpisodio ? false : f.max,
    };
  });
});
