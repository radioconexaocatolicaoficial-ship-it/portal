import "server-only";
import { porId } from "@/lib/dioceses";

export type DioceseDestaque = {
  id: string;
  nome: string;
  catedral: string;
  sede: string | null;
  estado: string | null;
  pais: string;
  site: string | null;
  km: number | null;
  endereco: string | null;
  horarios: string[];
  confissoes: string | null;
};

/** Dados que o portal já tem das catedrais das dioceses que acompanha. */
const CONHECIDAS: Record<string, { catedral: string; endereco: string; horarios: string[]; confissoes?: string }> = {
  Q876992: {
    catedral: "Catedral de São Miguel Arcanjo",
    endereco: "Praça Padre Aleixo Monteiro Mafra, 11, São Miguel Paulista, São Paulo",
    horarios: ["Domingo: 8h, 10h e 19h", "Segunda a sábado: 12h", "Segunda e sexta: 16h", "Quarta: 19h30", "Quinta e sábado: 18h (Capela dos Índios)"],
    confissoes: "Quarta, das 17h às 19h; quinta a sábado, das 9h às 11h30",
  },
  Q876196: {
    catedral: "Catedral de Santos",
    endereco: "Praça Patriarca José Bonifácio, Centro, Santos",
    horarios: ["Domingo: 7h, 9h, 11h e 19h", "Segunda a sexta: 7h e 18h30", "Sábado: 8h e 18h"],
    confissoes: "Antes das missas",
  },
};

/** Dados da diocese para o destaque (sem rede: tudo vem da base local). */
export async function montarDiocese(id: string, km: number | null): Promise<DioceseDestaque | null> {
  const d = porId(id);
  if (!d) return null;
  const extra = CONHECIDAS[id];
  const catedral = extra?.catedral ?? d.catedral ?? `Catedral de ${d.sede ?? d.nome.replace(/^(Arqui)?[Dd]iocese de /, "")}`;
  return {
    id,
    nome: d.nome,
    catedral,
    sede: d.sede,
    estado: d.estado,
    pais: d.pais,
    site: d.site,
    km,
    endereco: extra?.endereco ?? [d.sede, d.estado, d.pais].filter(Boolean).join(", "),
    horarios: extra?.horarios ?? [],
    confissoes: extra?.confissoes ?? null,
  };
}

export const PADRAO = ["Q876992", "Q876196"];
