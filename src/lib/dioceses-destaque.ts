import "server-only";
import { porId } from "@/lib/dioceses";
import { fotoCommons, fotoPerto, fotoWikipedia, palavrasDoNome } from "@/lib/fotos";

export type DioceseDestaque = {
  id: string;
  nome: string;
  catedral: string;
  sede: string | null;
  estado: string | null;
  pais: string;
  site: string | null;
  km: number | null;
  foto: string | null;
  endereco: string | null;
  horarios: string[];
  confissoes: string | null;
};

/** Dados que o portal já tem das catedrais das dioceses que acompanha. */
const CONHECIDAS: Record<string, { catedral: string; endereco: string; horarios: string[]; confissoes?: string; foto?: string; lat?: number; lon?: number }> = {
  Q876992: {
    catedral: "Catedral de São Miguel Arcanjo",
    endereco: "Praça Padre Aleixo Monteiro Mafra, 11, São Miguel Paulista, São Paulo",
    horarios: ["Domingo: 8h, 10h e 19h", "Segunda a sábado: 12h", "Segunda e sexta: 16h", "Quarta: 19h30", "Quinta e sábado: 18h (Capela dos Índios)"],
    confissoes: "Quarta, das 17h às 19h; quinta a sábado, das 9h às 11h30",
    lat: -23.4936,
    lon: -46.4392,
    foto: "https://upload.wikimedia.org/wikipedia/commons/e/ee/Catedral_de_S%C3%A3o_Miguel_Paulista.jpg",
  },
  Q876196: {
    catedral: "Catedral de Santos",
    endereco: "Praça Patriarca José Bonifácio, Centro, Santos",
    horarios: ["Domingo: 7h, 9h, 11h e 19h", "Segunda a sexta: 7h e 18h30", "Sábado: 8h e 18h"],
    confissoes: "Antes das missas",
  },
};

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Nome da catedral sem o nome da cidade ("Catedral de São Miguel Arcanjo", sede São Paulo -> "Catedral de Miguel Arcanjo"). */
function semCidade(catedral: string, sede: string | null) {
  const cidade = norm(sede ?? "").split(/\s+/);
  return catedral
    .split(/\s+/)
    .filter((p) => !cidade.includes(norm(p)))
    .join(" ");
}

export async function montarDiocese(id: string, km: number | null): Promise<DioceseDestaque | null> {
  const d = porId(id);
  if (!d) return null;
  const extra = CONHECIDAS[id];
  const catedral = extra?.catedral ?? d.catedral ?? `Catedral de ${d.sede ?? d.nome.replace(/^(Arqui)?[Dd]iocese de /, "")}`;
  const lat = extra?.lat ?? d.lat;
  const lon = extra?.lon ?? d.lon;
  // Palavras que identificam a catedral; quando ela só leva o nome da cidade ("Catedral de Santos"), a cidade.
  let identifica = semCidade(catedral, d.sede);
  const soCidade = !palavrasDoNome(identifica).length;
  if (soCidade) identifica = d.sede ?? "";
  const busca = `${catedral} ${d.sede ?? ""}`.trim();
  const foto =
    extra?.foto ??
    (await fotoCommons(busca, palavrasDoNome(identifica), soCidade ? (d.sede ?? undefined) : undefined)) ??
    (lat !== null && lon !== null ? await fotoPerto(lat, lon, catedral, 250) : null) ??
    (await fotoWikipedia(busca, identifica));
  return {
    id,
    nome: d.nome,
    catedral,
    sede: d.sede,
    estado: d.estado,
    pais: d.pais,
    site: d.site,
    km,
    foto,
    endereco: extra?.endereco ?? [d.sede, d.estado, d.pais].filter(Boolean).join(", "),
    horarios: extra?.horarios ?? [],
    confissoes: extra?.confissoes ?? null,
  };
}

export const PADRAO = ["Q876992", "Q876196"];
