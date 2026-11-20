import Link from "next/link";
import { CaminhadaBanner } from "@/components/caminhada/Caminhada2027";
import { CatalogoFilmes } from "@/components/filmes/CatalogoFilmes";
import { FormacaoGrid } from "@/components/formacao/FormacaoGrid";
import { AppSecao } from "@/components/home/AppSecao";
import { type EventoItem, EventosCapa } from "@/components/home/EventosCapa";
import { HeroRadio } from "@/components/home/HeroRadio";
import { HojeFaixa } from "@/components/home/HojeFaixa";
import { type FiltroNoticia, type NoticiaCapa, NoticiasAbas } from "@/components/home/NoticiasAbas";
import { ProgramacaoHoje } from "@/components/home/ProgramacaoHoje";
import { NewsUpdates } from "@/components/news/NewsUpdates";
import { EpisodeTile } from "@/components/podcasts/EpisodeCard";
import { PregadoresSection } from "@/components/PregadoresSection";
import { YouTubeSection } from "@/components/YouTubeSection";
import { getAgendaSantos } from "@/lib/agenda-santos";
import { FILMES_CARDS } from "@/lib/filmes";
import { getIgrejaNaMidia } from "@/lib/igreja-na-midia";
import { getLiturgia, liturgicalColor } from "@/lib/liturgia";
import { brl, PRODUTOS } from "@/lib/loja";
import { MATERIAS } from "@/lib/materias";
import { type Article, articleHref, getAllNews } from "@/lib/news";
import { getLatestEpisodes } from "@/lib/podcasts";
import { getLatestVideos } from "@/lib/youtube";
import "./home.css";

const QUANTAS = 8; // 1 manchete grande + 7 cartões (fecha as linhas de 3 colunas)
const DATA_CURTA = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", timeZone: "America/Sao_Paulo" });
const DIA_EVENTO = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

const IGREJA = /vatican|cnbb|can[cç][aã]o nova|rcc|aleteia|arquidiocese/i;

function paraCapa(a: Article, f: NoticiaCapa["f"]): NoticiaCapa {
  return {
    id: a.id,
    href: articleHref(a),
    title: a.title,
    summary: a.summary,
    image: a.image,
    src: /S[aã]o Miguel/.test(a.source) ? "Diocese de São Miguel" : a.source,
    when: DATA_CURTA.format(new Date(a.date)).replace(".", ""),
    f,
  };
}

/** A primeira com foto vira a manchete grande. */
function comFotoNaFrente(l: NoticiaCapa[]) {
  const i = l.findIndex((n) => n.image);
  return i > 0 ? [l[i], ...l.slice(0, i), ...l.slice(i + 1)] : l;
}

export default async function Home() {
  const [news, lit, episodes, videos, igrejaNaMidia, agendaSantos] = await Promise.all([
    getAllNews(),
    getLiturgia(),
    getLatestEpisodes(),
    getLatestVideos(4),
    getIgrejaNaMidia(),
    getAgendaSantos(),
  ]);

  // Notícias: foco nas Dioceses de São Miguel Paulista e de Santos e na rádio; depois a Igreja no mundo.
  const smp = news.filter((a) => a.source === "Diocese de São Miguel Paulista").map((a) => paraCapa(a, "smp"));
  const santos = news.filter((a) => a.source === "Diocese de Santos").map((a) => paraCapa(a, "santos"));
  const radio = MATERIAS.map((a) => paraCapa(a, "radio"));
  const igreja = news.filter((a) => IGREJA.test(a.source) && (a.editoria === "igreja" || a.editoria === "sao-paulo")).map((a) => paraCapa(a, "igreja"));
  // "Todas": as dioceses e a rádio primeiro, intercaladas; a Igreja no mundo completa.
  const ORDEM = [smp, santos, radio, smp, santos, igreja, smp, igreja, santos, igreja, igreja];
  const pos = new Map<NoticiaCapa[], number>();
  const todas: NoticiaCapa[] = [];
  for (const fila of ORDEM) {
    if (todas.length >= QUANTAS) break;
    const i = pos.get(fila) ?? 0;
    const n = fila[i];
    pos.set(fila, i + 1);
    if (n) todas.push(n);
  }
  for (const n of igreja) if (todas.length < QUANTAS && !todas.includes(n)) todas.push(n);
  const grupos: Record<FiltroNoticia, NoticiaCapa[]> = {
    all: comFotoNaFrente(todas),
    smp: comFotoNaFrente(smp.slice(0, QUANTAS)),
    santos: comFotoNaFrente(santos.slice(0, QUANTAS)),
    radio: comFotoNaFrente(radio.slice(0, QUANTAS)),
    igreja: comFotoNaFrente(igreja.slice(0, QUANTAS)),
  };

  // Agenda: eventos com data da Diocese de Santos e a Caminhada (os que já passaram somem no navegador).
  const eventos: EventoItem[] = [
    ...agendaSantos.map((e) => ({
      key: `santos-${e.inicio}-${e.titulo}`,
      href: e.link,
      externo: true,
      d: e.inicio,
      who: "Diocese de Santos",
      title: e.titulo,
      when: `${DIA_EVENTO.format(new Date(`${e.inicio}T12:00:00Z`))}${e.hora ? `, ${e.hora.replace(/^0/, "").replace(":00", "h").replace(":", "h")}` : ""}`,
    })),
    {
      key: "caminhada-2027",
      href: "https://www.caminhadadaressurreicao.com/",
      externo: true,
      d: "2027-03-27",
      who: "Diocese de São Miguel Paulista",
      title: "Caminhada da Ressurreição 2027",
      when: "Sábado de Aleluia · 13 km da Penha a São Miguel",
    },
  ].sort((a, b) => a.d.localeCompare(b.d));

  const cor = liturgicalColor(lit?.cor);
  const produtos = [...PRODUTOS.filter((p) => p.destaque), ...PRODUTOS.filter((p) => !p.destaque)].slice(0, 4);

  return (
    <main className="nd-home pt-0" data-cam-inline="">
      <CaminhadaBanner />
      <NewsUpdates knownIds={news.slice(0, 30).map((a) => a.id)} since={news[0]?.date} />

      <HeroRadio />
      <HojeFaixa liturgia={lit?.liturgia ?? null} cor={cor.label} hex={cor.hex} />

      <section className="sec" id="noticias" aria-labelledby="noticias-titulo">
        <div className="max-w-site">
          <div className="sec-head">
            <div>
              <span className="eyebrow">Notícias</span>
              <h2 id="noticias-titulo">Nossas dioceses e a Igreja</h2>
            </div>
            <Link className="more" href="/noticias">
              Todas as notícias
            </Link>
          </div>
          <NoticiasAbas grupos={grupos} />
        </div>
      </section>

      <ProgramacaoHoje />

      <EventosCapa eventos={eventos} />

      <section className="sec sec-alt" id="formacao" aria-labelledby="formacao-titulo">
        <div className="max-w-site">
          <div className="sec-head">
            <div>
              <span className="eyebrow">Formação</span>
              <h2 id="formacao-titulo">Para crescer na fé</h2>
            </div>
            <Link className="more" href="/formacao">
              Ver tudo
            </Link>
          </div>
          <FormacaoGrid />
        </div>
      </section>

      {/* Filmes da fé: mantido como estava (decisão do cliente) */}
      {FILMES_CARDS.length > 0 && <CatalogoFilmes filmes={FILMES_CARDS} />}

      <div className="max-w-site">
        {episodes.length > 0 && (
          <section className="on-dark -mx-4 mt-14 bg-[var(--manto)] px-4 py-10 sm:mx-0 sm:rounded-[22px] sm:px-8" aria-labelledby="podcasts-titulo">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h2 id="podcasts-titulo" className="headline text-[1.9rem] font-extrabold leading-none text-white">
                  Podcasts para ouvir agora
                </h2>
                <p className="mt-2 text-sm text-white/70">O episódio continua tocando enquanto você lê o portal.</p>
              </div>
              <Link href="/podcasts" className="shrink-0 text-sm font-semibold text-[var(--ouro)] hover:underline">
                Todos os podcasts
              </Link>
            </div>
            <div className="scroll-x mt-6 flex gap-5 sm:grid sm:grid-cols-3 lg:grid-cols-6">
              {episodes.map((e) => (
                <EpisodeTile key={e.id} episode={e} />
              ))}
            </div>
          </section>
        )}

        <PregadoresSection videos={igrejaNaMidia} />
      </div>

      <section className="sec" id="dioceses" aria-labelledby="dioceses-titulo">
        <div className="max-w-site">
          <div className="sec-head">
            <div>
              <span className="eyebrow">Dioceses</span>
              <h2 id="dioceses-titulo">Onde a Conexão está presente</h2>
            </div>
          </div>
          <div className="dio-grid">
            <Link className="dio smp" href="/dioceses">
              <span className="dio-tag">Zona Leste de São Paulo</span>
              <h3>Diocese de São Miguel Paulista</h3>
              <p>Notícias, missas, pastorais e a Caminhada da Ressurreição: o coração da história da rádio.</p>
              <span className="dio-go">Ver notícias e paróquias</span>
            </Link>
            <Link className="dio santos" href="/baixada-santista">
              <span className="dio-tag">Baixada Santista</span>
              <h3>Diocese de Santos</h3>
              <p>Agenda, formação e a vida das comunidades do litoral, com a Conexão Católica Litoral.</p>
              <span className="dio-go">Ver notícias e paróquias</span>
            </Link>
          </div>
        </div>
      </section>

      <AppSecao />

      <section className="sec" id="loja" aria-labelledby="loja-titulo">
        <div className="max-w-site">
          <div className="sec-head">
            <div>
              <span className="eyebrow">Loja da rádio</span>
              <h2 id="loja-titulo">Cada compra mantém a evangelização no ar</h2>
            </div>
            <Link className="more" href="/loja">
              Ver a loja
            </Link>
          </div>
          <div className="shop">
            {produtos.map((p) => (
              <Link key={p.slug} className="p-card" href={`/loja#${p.slug}`}>
                <span className="p-img">
                  <img src={p.imagem} alt="" loading="lazy" />
                </span>
                <small>{p.categoria}</small>
                <h3>{p.nome}</h3>
                <span className="price">{p.preco === null ? "Sob consulta" : brl(p.preco)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-site pb-6">
        <YouTubeSection videos={videos} />
      </div>
    </main>
  );
}
