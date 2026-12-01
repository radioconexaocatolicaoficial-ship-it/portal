import LIVROS from "@/lib/biblia-livros.json";

export type Livro = { slug: string; nome: string; abrev: string; testamento: "AT" | "NT"; capitulos: number };
export type Verso = [number, string];
export type LivroJson = { nome: string; capitulos: Verso[][] };

export const livros = LIVROS as Livro[];
export const porSlug = new Map(livros.map((l) => [l.slug, l]));

export type Grupo = { id: string; nome: string; texto: string; cor: string; slugs: string[] };

/** As estantes de cada testamento, na ordem da Bíblia católica. */
export const GRUPOS: Record<"AT" | "NT", Grupo[]> = {
  AT: [
    { id: "pentateuco", nome: "Pentateuco", texto: "A criação, os patriarcas e a Lei", cor: "#9a6b2f", slugs: ["genesis", "exodo", "levitico", "numeros", "deuteronomio"] },
    {
      id: "historicos",
      nome: "Livros históricos",
      texto: "A história do povo de Deus",
      cor: "#1b5fd1",
      slugs: ["josue", "juizes", "rute", "i-samuel", "ii-samuel", "i-reis", "ii-reis", "i-cronicas", "ii-cronicas", "esdras", "neemias", "tobias", "judite", "ester", "i-macabeus", "ii-macabeus"],
    },
    { id: "sapienciais", nome: "Livros sapienciais", texto: "Oração, poesia e sabedoria", cor: "#0e7a5f", slugs: ["jo", "salmos", "proverbios", "eclesiastes", "cantico-dos-canticos", "sabedoria", "eclesiastico"] },
    {
      id: "profeticos",
      nome: "Livros proféticos",
      texto: "A voz dos profetas",
      cor: "#7a3a8f",
      slugs: ["isaias", "jeremias", "lamentacoes", "baruc", "ezequiel", "daniel", "oseias", "joel", "amos", "abdias", "jonas", "miqueias", "naum", "habacuc", "sofonias", "ageu", "zacarias", "malaquias"],
    },
  ],
  NT: [
    { id: "evangelhos", nome: "Evangelhos e Atos", texto: "A vida de Jesus e os primeiros passos da Igreja", cor: "#b8860b", slugs: ["sao-mateus", "sao-marcos", "sao-lucas", "sao-joao", "atos-dos-apostolos"] },
    {
      id: "paulo",
      nome: "Cartas de São Paulo",
      texto: "Às comunidades e aos seus pastores",
      cor: "#1b5fd1",
      slugs: ["romanos", "i-corintios", "ii-corintios", "galatas", "efesios", "filipenses", "colossenses", "i-tessalonicenses", "ii-tessalonicenses", "i-timoteo", "ii-timoteo", "tito", "filemon", "hebreus"],
    },
    {
      id: "catolicas",
      nome: "Cartas católicas e Apocalipse",
      texto: "Para toda a Igreja, até a esperança final",
      cor: "#9b2c3f",
      slugs: ["sao-tiago", "i-sao-pedro", "ii-sao-pedro", "i-sao-joao", "ii-sao-joao", "iii-sao-joao", "sao-judas", "apocalipse"],
    },
  ],
};

export const corDoLivro = (slug: string) => [...GRUPOS.AT, ...GRUPOS.NT].find((g) => g.slugs.includes(slug))?.cor ?? "#1b5fd1";

const cache = new Map<string, Promise<LivroJson>>();
export function carregarLivro(slug: string) {
  if (!cache.has(slug)) {
    const p = fetch(`/biblia/${slug}.json`).then((r) => {
      if (!r.ok) throw new Error("falha");
      return r.json() as Promise<LivroJson>;
    });
    p.catch(() => cache.delete(slug));
    cache.set(slug, p);
  }
  return cache.get(slug)!;
}

/** Forma de comparar: sem acentos, sem espaços, sem "São" e com I, II e III virando 1, 2 e 3. */
const chave = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\bsao\s+/g, "")
    .replace(/^(i{1,3})\s+/, (_, r: string) => String(r.length))
    .replace(/\s/g, "");

const CHAVES = livros.map((l) => ({ livro: l, nome: chave(l.nome), abrev: chave(l.abrev) }));

export type Referencia = { livro: Livro; cap: number | null; verso: number | null };

/** Procura livros pelo nome ou pela sigla; entende referências como "Jo 3,16", "joão 3" ou "1Cor 13". */
export function buscar(texto: string): Referencia[] {
  const m = texto.trim().match(/^(\d?\s*[^\d,.:]+?)\s*(\d+)?(?:\s*[,.:]\s*(\d+))?$/);
  if (!m) return [];
  const q = chave(m[1]);
  const cap = m[2] ? Number(m[2]) : null;
  const verso = m[3] ? Number(m[3]) : null;
  const exata = m[1].replace(/\s/g, "").toLowerCase();
  const nota = (c: (typeof CHAVES)[number]) => (c.livro.abrev.toLowerCase() === exata ? 4 : c.abrev === q ? 3 : c.nome.startsWith(q) ? 2 : c.nome.includes(q) ? 1 : 0);
  const achados = CHAVES.filter((c) => nota(c) > 0).sort((a, b) => nota(b) - nota(a));
  return achados.slice(0, 6).map(({ livro }) => ({
    livro,
    cap: cap && cap <= livro.capitulos ? cap : null,
    verso: cap && cap <= livro.capitulos ? verso : null,
  }));
}
