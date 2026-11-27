import { cacheLife } from "next/cache";
import { getAgendaSantos } from "@/lib/agenda-santos";
import { EVENTOS_SMP } from "@/lib/conexao-sp";
import { getLiturgia } from "@/lib/liturgia";
import { MATERIAS } from "@/lib/materias";
import { type Article, articleHref, getAllNews } from "@/lib/news";
import { lerProgramacao } from "@/lib/programacao-dados";

/**
 * Dados do app /app: as MESMAS fontes do portal (notícias, agenda, programação e liturgia oficial).
 * Formato igual ao do modelo (data.js): o app só troca as listas fixas por estas.
 */
const IGREJA = /vatican|cnbb|can[cç][aã]o nova|rcc|aleteia|arquidiocese/i;
const DATA = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "America/Sao_Paulo" });
const DIA = new Intl.DateTimeFormat("pt-BR", { weekday: "long", timeZone: "UTC" });
const hora = (h: string) => h.replace(/^0/, "").replace(":00", "h").replace(":", "h");

type F = "smp" | "santos" | "radio" | "igreja";
const noticia = (a: Article, f: F) => ({ f, src: a.source, t: a.title, when: DATA.format(new Date(a.date)), u: articleHref(a), img: a.image });

async function dadosDoApp() {
  "use cache";
  cacheLife({ stale: 120, revalidate: 600, expire: 86400 });
  const [news, agenda, lit] = await Promise.all([getAllNews(), getAgendaSantos(), getLiturgia()]);
  const smp = news.filter((a) => a.source === "Diocese de São Miguel Paulista").slice(0, 6).map((a) => noticia(a, "smp"));
  const santos = news.filter((a) => a.source === "Diocese de Santos").slice(0, 6).map((a) => noticia(a, "santos"));
  const radio = MATERIAS.slice(0, 4).map((a) => noticia(a, "radio"));
  const igreja = news
    .filter((a) => IGREJA.test(a.source) && (a.editoria === "igreja" || a.editoria === "sao-paulo"))
    .slice(0, 6)
    .map((a) => noticia(a, "igreja"));
  // Feed em ordem de foco: dioceses e rádio primeiro, intercaladas; a Igreja no mundo completa.
  const filas = [smp, santos, radio, igreja];
  const feed = [];
  for (let i = 0; i < 6; i++) for (const f of filas) if (f[i]) feed.push(f[i]);

  const eventos = [
    ...agenda.map((e) => ({
      d: `${e.inicio}T${e.hora ?? "09:00"}`,
      who: "Diocese de Santos",
      t: e.titulo,
      when: `${DIA.format(new Date(`${e.inicio}T12:00:00Z`))}${e.hora ? `, ${hora(e.hora)}` : ""}`,
      u: e.link,
    })),
    ...EVENTOS_SMP.map((e) => ({
      d: `${e.d}T${e.hora.replace(/h(\d*)$/, (_, m: string) => `:${m || "00"}`).padStart(5, "0")}`,
      who: "Diocese de São Miguel Paulista",
      t: e.titulo,
      when: `${DIA.format(new Date(`${e.d}T12:00:00Z`))}, ${e.hora} · ${e.local}`,
      u: e.u,
    })),
    {
      d: "2027-03-27T00:00",
      who: "Diocese de São Miguel Paulista",
      t: "Caminhada da Ressurreição 2027",
      when: "Sábado de Aleluia · 13 km da Penha a São Miguel",
      u: "https://www.caminhadadaressurreicao.com/",
    },
  ].sort((a, b) => a.d.localeCompare(b.d));

  return {
    noticias: feed,
    eventos,
    // Programação real do portal; o app escolhe o dia da semana (horário de Brasília).
    programacao: (await lerProgramacao()).map((p) => ({ dia: p.dia, h: p.hora, t: p.nome, d: p.desc })),
    liturgia: lit ? { label: lit.liturgia, cor: lit.cor } : null,
  };
}

export async function GET() {
  return Response.json(await dadosDoApp(), { headers: { "Cache-Control": "public, max-age=120, s-maxage=300, stale-while-revalidate=900" } });
}
