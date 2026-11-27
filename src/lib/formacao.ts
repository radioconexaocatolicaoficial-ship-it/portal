/** Áreas de formação (modelo MKTCenter): usadas na página /formacao e na seção da página inicial. */
export type ItemFormacao = { t: string; d: string; u: string; c: string; ic: string };

export const FORMACAO: ItemFormacao[] = [
  { t: "Liturgia diária", d: "Leituras, salmo e Evangelho de cada dia.", u: "/liturgia#leituras", c: "#1aa65a", ic: "M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4zM8 8h6M8 12h6" },
  { t: "Catequese", d: "A fé explicada de forma simples, para todas as idades.", u: "/catequese", c: "#1b5fd1", ic: "M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" },
  { t: "Podcasts", d: "Formação para ouvir no caminho, enquanto navega.", u: "/podcasts", c: "#7a3fb8", ic: "M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3ZM5 10a7 7 0 0 0 14 0M12 17v5M8 22h8" },
  { t: "Espaço do Músico", d: "Cantos da missa de cada domingo e festa.", u: "/musicos", c: "#f5a400", ic: "M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" },
  { t: "Missas", d: "Horários de missas nas paróquias perto de você.", u: "/missas", c: "#e2463b", ic: "M12 2v6M9 5h6M5 22V12l7-4 7 4v10M10 22v-5h4v5" },
  { t: "Pastorais", d: "Encontre sua pastoral e sirva na sua comunidade.", u: "/pastorais", c: "#0b8fa3", ic: "M9 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.2c3 .2 6 1.8 6 5.8M17 5.5a2.5 2.5 0 1 1 0 5" },
  { t: "Espaço Litúrgico", d: "Calendário litúrgico, cores e festas do ano.", u: "/liturgia", c: "#0a2a6e", ic: "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4M12 13v5M9.5 15.5h5" },
  { t: "Bíblia Sagrada", d: "Os 73 livros para ler e buscar passagens.", u: "/biblia/app", c: "#8a5a2b", ic: "M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11M11.5 7v6M9 9.5h5" },
];
