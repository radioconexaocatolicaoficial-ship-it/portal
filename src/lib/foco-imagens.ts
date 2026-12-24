/**
 * Parte de cada imagem que aparece no quadro do card (object-position), escolhida imagem por imagem:
 * o quadro é preenchido todo e o que fica de fora é o menos importante (rostos e títulos dos cartazes ficam à vista).
 * Chave: o nome do arquivo sem a extensão (ex.: o código do post do Instagram). Sem entrada, vale o padrão do CSS (perto do topo).
 */
const FOCO: Record<string, string> = {
  DhSeMWJPytZ: "center 12%", // Natal, Dom Mol: o rosto
  DhQU6BjyJde: "center 10%", // Cardeal Dom Sérgio: o rosto e o título
  // Instagram da rádio
  DgkQQzogZfz: "center 6%", // 13 anos: os três rostos e o "13 Anos"
  DgfWuqshnOf: "center 15%", // Festa do Vinho: o título e o santo
  DgfRQX_gkvm: "center 4%", // 5ª Marcha com Maria: o título e o rosto de Maria
  DfBPz8QN8ef: "center 20%",
  DhJW8G5HW31: "center 22%", // ordenação de Dom Sílvio: as cabeças
  DhT2HkVsxOP: "center 40%",
  DhVPoLdK__0: "center 40%",
  DgIO5MyRZLI: "center 25%", // Cerco de Jericó: o título
  // Instagram da Diocese de São Miguel
  "DhJKMWDm-7_": "center 4%", // Dom Sílvio: a mitra e o rosto
  DgAR9yhBbMK: "center 15%", // Cantata de Natal: o título
  DgbP2wvBuCx: "center 18%", // Ordenação Episcopal: a foto do bispo e o título
  Dfrvtl7pr18: "center 8%", // Visita do Núncio: o título e a Santa Missa
  Df2D45JMmK_: "center 0%", // Ordenação Presbiteral: o título
  DfUh2ZFMa19: "center 30%", // 31 anos de Dom Algacir: o rosto
  "DenHCj3D-D9": "center 40%",
  // Diocese de Santos
  "DgH569mQ2-a": "center 40%",
  DgIjHHDFQUr: "center 50%",
};

/** Foco da imagem pelo nome do arquivo (ignora pasta, extensão e ?v=). */
export function focoDe(src: string): string | undefined {
  const nome = src.split("?")[0].split("/").pop()?.replace(/\.\w{3,4}$/, "");
  return nome ? FOCO[nome] : undefined;
}
