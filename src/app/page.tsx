import Link from "next/link";
import { preload } from "react-dom";
import { CatalogoFilmes } from "@/components/filmes/CatalogoFilmes";
import { FormacaoGrid } from "@/components/formacao/FormacaoGrid";
import { AppSecao } from "@/components/home/AppSecao";
import { type EventoItem, EventosCapa } from "@/components/home/EventosCapa";
import { HeroRadio } from "@/components/home/HeroRadio";
import { HojeFaixa } from "@/components/home/HojeFaixa";
import { EventosSP } from "@/components/home/EventosSP";
import { type FiltroNoticia, type NoticiaCapa, NoticiasAbas } from "@/components/home/NoticiasAbas";
import { ProgramacaoHoje } from "@/components/home/ProgramacaoHoje";
import { InfoBar } from "@/components/InfoBar";
import { NewsUpdates } from "@/components/news/NewsUpdates";
import { PregadoresSection } from "@/components/PregadoresSection";
import { getAgendaSantos } from "@/lib/agenda-santos";
import { FILMES_CARDS } from "@/lib/filmes";
import { getIgrejaNaMidia } from "@/lib/igreja-na-midia";
import { getLiturgia, liturgicalColor } from "@/lib/liturgia";
import { brl, PRODUTOS } from "@/lib/loja";
import { MATERIAS } from "@/lib/materias";
import { codigoDoPost, EVENTOS_SMP, NOTICIAS_INSTAGRAM_SMP } from "@/lib/conexao-sp";
import { existsSync } from "node:fs";
import path from "node:path";
import { type Article, articleHref, getAllNews } from "@/lib/news";
import { JsonLd, radioStationLd } from "@/lib/seo";
import { STATIONS } from "@/lib/site";
import "./home.css";

/** Foto salva do post do Instagram (public/conexao-sp/<código>.jpg/.webp/.png), se existir. */
function fotoDoPost(u: string): string | null {
  const codigo = codigoDoPost(u);
  if (!codigo) return null;
  for (const ext of ["webp", "jpg", "jpeg", "png"]) {
    if (existsSync(path.join(process.cwd(), "public", "conexao-sp", `${codigo}.${ext}`))) return `/conexao-sp/${codigo}.${ext}`;
  }
  return null;
}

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
  // A foto do estúdio é o fundo do topo (maior elemento da primeira tela): baixa primeiro.
  preload("/modelo/estudio.webp", { as: "image", fetchPriority: "high" });
  const [news, lit, igrejaNaMidia, agendaSantos] = await Promise.all([
    getAllNews(),
    getLiturgia(),
    getIgrejaNaMidia(),
    getAgendaSantos(),
  ]);

  // Notícias: foco nas Dioceses de São Miguel Paulista e de Santos e na rádio; depois a Igreja no mundo.
  const smp = news.filter((a) => a.source === "Diocese de São Miguel Paulista").map((a) => paraCapa(a, "smp"));
  // Conexão São Paulo: as notícias mais recentes da Diocese de São Miguel Paulista (site oficial e Instagram)
  // e da própria rádio, da mais nova para a mais antiga.
  type CartaoSP = { id: string; href: string; externo: boolean; title: string; image: string | null; when: string; date: string; fonte: string; f: "smp" | "radio" };
  const recentesSP: CartaoSP[] = [
    ...news
      .filter((a) => a.source === "Diocese de São Miguel Paulista")
      .map((a) => ({ ...paraCapa(a, "smp"), externo: false, date: a.date, fonte: "São Miguel Paulista", f: "smp" as const })),
    ...MATERIAS.map((a) => ({ ...paraCapa(a, "radio"), externo: false, date: a.date, fonte: "Rádio Conexão Católica", f: "radio" as const })),
    ...NOTICIAS_INSTAGRAM_SMP.map((n) => ({
      id: n.id,
      href: n.u,
      externo: true,
      title: n.title,
      image: fotoDoPost(n.u),
      when: DATA_CURTA.format(new Date(n.date)).replace(".", ""),
      date: new Date(n.date).toISOString(),
      fonte: "São Miguel Paulista",
      f: "smp" as const,
    })),
  ];
  const smpDestaque = recentesSP.sort((x, y) => new Date(y.date).getTime() - new Date(x.date).getTime()).slice(0, 4);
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
    ...EVENTOS_SMP.map((e) => ({
      key: `smp-${e.d}-${e.titulo}`,
      href: e.u,
      externo: true,
      d: e.d,
      who: "Diocese de São Miguel Paulista",
      title: e.titulo,
      when: `${DIA_EVENTO.format(new Date(`${e.d}T12:00:00Z`))}, ${e.hora} · ${e.local}`,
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
    <main className="nd-home pt-0">
      <JsonLd data={radioStationLd(STATIONS["sao-paulo"])} />
      <NewsUpdates knownIds={news.slice(0, 30).map((a) => a.id)} since={news[0]?.date} />

      <HeroRadio />
      <HojeFaixa liturgia={lit?.liturgia ?? null} cor={cor.label} hex={cor.hex} />
      {/* Barra de informações em tempo real (tempo, liturgia, câmbio, trânsito, metrô, aeroporto, rodoviárias): cada item abre uma janela */}
      <div className="nd-infobar">
        <InfoBar pedirLocalizacao liturgyLabel={lit ? `${lit.liturgia}, cor litúrgica ${cor.label}` : "Tempo litúrgico"} />
      </div>

      {/* Conexão São Paulo: as 5 notícias principais da Diocese de São Miguel Paulista (com foto primeiro) */}
      {smpDestaque.length > 0 && (
        <section className="sec sec-conexao" id="conexao-sao-paulo" aria-labelledby="conexao-sp-titulo">
          <div className="max-w-site">
            <div className="sec-head">
              <div>
                <span className="eyebrow">Notícias</span>
                <h2 id="conexao-sp-titulo">Conexão São Paulo</h2>
              </div>
            </div>
            <div className="conexao-grid">
              <div className="conexao-esq">
            <ul className="news4">
              {smpDestaque.map((n, i) => (
                <li key={n.id}>
                  <Link className="n-card" href={n.href} {...(n.externo ? { target: "_blank", rel: "noopener" } : {})}>
                    <div className={`n-cover ${n.f}${n.image ? " foto" : ""}`}>
                      {n.image ? (
                        <img src={n.image} alt="" loading={i < 2 ? "eager" : "lazy"} referrerPolicy="no-referrer" />
                      ) : (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M12 2v6M9 5h6M5 22V12l7-4 7 4v10M10 22v-5h4v5" />
                        </svg>
                      )}
                    </div>
                    <div className="n-body">
                      <h3>{n.title}</h3>
                      <time>{n.fonte} · {n.when}</time>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
            <EventosSP eventos={EVENTOS_SMP} />
              </div>
              {/* Vídeo vertical da rádio: convite para a visita do Núncio Apostólico (05/12, 19h) */}
              <figure className="conexao-video">
                <video
                  src="/videos/convite-padre-radio-conexao-catolica.mp4"
                  poster="/videos/convite-padre-radio-conexao-catolica.jpg"
                  controls
                  muted
                  autoPlay
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="Vídeo: convite especial do Papa Leão XIV para a visita do Núncio Apostólico, 5 de dezembro, 19h, na Catedral de São Miguel Arcanjo"
                />
                <figcaption>Convite especial · Rádio Conexão Católica</figcaption>
              </figure>
            </div>
          </div>
        </section>
      )}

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
              <p>Notícias, agenda, o bispo e a Catedral de Nossa Senhora do Rosário, sede da diocese.</p>
              <span className="dio-go">Ver notícias e a catedral</span>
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

    </main>
  );
}
