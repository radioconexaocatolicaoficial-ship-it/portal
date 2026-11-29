import { preload } from "react-dom";
import { CatalogoFilmes } from "@/components/filmes/CatalogoFilmes";
import { FormacaoCapa } from "@/components/formacao/FormacaoCapa";
import { HeroRadio } from "@/components/home/HeroRadio";
import { AtalhosCelular } from "@/components/home/AtalhosCelular";
import { HojeFaixa } from "@/components/home/HojeFaixa";
import { LojaCapa } from "@/components/home/LojaCapa";
import { EventosSP } from "@/components/home/EventosSP";
import { ColunaBiblia } from "@/components/home/ColunaBiblia";
import { NoticiasMundo } from "@/components/home/NoticiasMundo";
import { type CartaoSP, NoticiasSP } from "@/components/home/NoticiasSP";
import type { NoticiaCapa } from "@/components/home/NoticiasAbas";
import { ProgramacaoHoje } from "@/components/home/ProgramacaoHoje";
import { InfoBar } from "@/components/InfoBar";
import { NewsUpdates } from "@/components/news/NewsUpdates";
import { SuaDiocese } from "@/components/news/SuaDiocese";
import { LitoralBrasil } from "@/components/news/LitoralBrasil";
import { PregadoresSection } from "@/components/PregadoresSection";
import { FILMES_CARDS } from "@/lib/filmes";
import { getIgrejaNaMidia } from "@/lib/igreja-na-midia";
import { getLiturgia, liturgicalColor } from "@/lib/liturgia";
import { getLatestEpisodes, PODCASTS } from "@/lib/podcasts";
import { gradeConexaoBrasil, gradeConexaoMundo } from "@/lib/conexao-mundo";
import { NOTICIAS_INSTAGRAM_SANTOS, noticiasSiteSantos } from "@/lib/conexao-santos";
import { eventosLitoralPaulista } from "@/lib/conexao-litoral";
import { proximosEventosSantos } from "@/lib/eventos-sp";
import { codigoDoPost, EVENTOS_SMP, NOTICIAS_INSTAGRAM_RADIO, NOTICIAS_INSTAGRAM_SMP } from "@/lib/conexao-sp";
import { postsInstagram, type PostInstagram } from "@/lib/instagram";
import { existsSync } from "node:fs";
import path from "node:path";
import { type Article, articleHref, getAllNews } from "@/lib/news";
import { JsonLd, radioStationLd } from "@/lib/seo";
import { STATIONS } from "@/lib/site";
import { metaDe } from "@/lib/seo-paginas";
import { TercoDigital } from "@/components/terco/TercoDigital";
import "./home.css";

export const metadata = metaDe("/");

/** Foto salva do post do Instagram (public/conexao-sp/<código>.jpg/.webp/.png), se existir. */
function fotoDoPost(u: string, pasta = "conexao-sp"): string | null {
  const codigo = codigoDoPost(u);
  if (!codigo) return null;
  for (const ext of ["webp", "jpg", "jpeg", "png"]) {
    if (existsSync(path.join(process.cwd(), "public", pasta, `${codigo}.${ext}`))) return `/${pasta}/${codigo}.${ext}`;
  }
  return null;
}

const DATA_CURTA = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", timeZone: "America/Sao_Paulo" });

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

export default async function Home() {
  // A foto do estúdio é o fundo do topo (maior elemento da primeira tela): baixa primeiro.
  preload("/modelo/estudio.webp", { as: "image", fetchPriority: "high" });
  const [news, lit, igrejaNaMidia, igRadio, igDiocese, siteSantosVivo, agendaSantos, poolMundo, episodios, poolBrasil, agendaLitoral] = await Promise.all([
    getAllNews(),
    getLiturgia(),
    getIgrejaNaMidia(),
    postsInstagram("radio"),
    postsInstagram("diocese"),
    noticiasSiteSantos(),
    proximosEventosSantos().catch(() => []),
    gradeConexaoMundo(),
    getLatestEpisodes(),
    gradeConexaoBrasil(),
    eventosLitoralPaulista().catch(() => []),
  ]);
  // Conexão Litoral: os próximos eventos da Diocese de Santos e, faltando, das outras dioceses do litoral paulista.
  const eventosSantos = [
    ...agendaSantos.map((e) => ({ d: e.d, hora: e.hora, titulo: e.titulo, local: e.local, u: e.u, fonte: e.fonte })),
    ...agendaLitoral,
  ];
  const programas = PODCASTS.map(({ slug, name, author, artwork }) => ({ slug, name, author, artwork }));

  // Conexão São Paulo: sempre as últimas, sem sorteio — 1 Instagram da rádio, 1 do Instagram da diocese e 2 do site da diocese.
  const porData = (a: { date: string }, b: { date: string }) => b.date.localeCompare(a.date);
  const dePost = (p: PostInstagram, fonte: string, f: CartaoSP["f"]): CartaoSP => ({
    id: p.id,
    href: p.u,
    externo: true,
    title: p.title,
    summary: p.summary,
    image: p.image ?? fotoDoPost(p.u),
    when: DATA_CURTA.format(new Date(p.date)).replace(".", ""),
    date: p.date,
    fonte,
    f,
  });
  const comoPost = (lista: { id: string; title: string; summary: string; u: string; date: string }[]) =>
    [...lista].sort(porData).map((n) => ({ id: n.id, title: n.title, summary: n.summary, image: fotoDoPost(n.u), u: n.u, date: new Date(n.date).toISOString() }));
  const postsRadio = igRadio.length > 0 ? [...igRadio].sort(porData) : comoPost(NOTICIAS_INSTAGRAM_RADIO);
  const postsDiocese = igDiocese.length > 0 ? [...igDiocese].sort(porData) : comoPost(NOTICIAS_INSTAGRAM_SMP);
  const siteDiocese = news
    .filter((a) => a.source === "Diocese de São Miguel Paulista")
    .map((a) => ({ ...paraCapa(a, "smp"), externo: false, date: a.date, fonte: "Site da diocese", f: "smp" as const }));
  const gradeSP = [postsRadio[0] ? dePost(postsRadio[0], "Instagram da rádio", "radio") : null, postsDiocese[0] ? dePost(postsDiocese[0], "Instagram da diocese", "smp") : null, siteDiocese[0] ?? null, siteDiocese[1] ?? null].filter((n): n is CartaoSP => n !== null);
  // Conexão Santos: 2 do Instagram da diocese e 2 do site, no mesmo cartão da Conexão São Paulo.
  const postsSantos = [...NOTICIAS_INSTAGRAM_SANTOS]
    .sort(porData)
    .map((n) => ({ id: n.id, title: n.title, summary: n.summary, image: fotoDoPost(n.u, "conexao-santos"), u: n.u, date: new Date(n.date).toISOString() }));
  const siteSantos: CartaoSP[] = siteSantosVivo.length > 0
    ? siteSantosVivo.map((a) => ({
        id: a.id,
        href: a.href,
        externo: true,
        title: a.title,
        summary: a.summary,
        image: a.image,
        when: DATA_CURTA.format(new Date(a.date)).replace(".", ""),
        date: a.date,
        fonte: "Site da diocese",
        f: "santos" as const,
      }))
    : news
        .filter((a) => a.source === "Diocese de Santos")
        .sort(porData)
        .map((a) => ({ ...paraCapa(a, "santos"), externo: false, date: a.date, fonte: "Site da diocese", f: "santos" as const }));
  const gradeSantos = [postsSantos[0] ? dePost(postsSantos[0], "Instagram da diocese", "santos") : null, postsSantos[1] ? dePost(postsSantos[1], "Instagram da diocese", "santos") : null, siteSantos[0] ?? null, siteSantos[1] ?? null].filter((n): n is CartaoSP => n !== null);

  const cor = liturgicalColor(lit?.cor);

  return (
    <main className="nd-home pt-0">
      <JsonLd data={radioStationLd(STATIONS["sao-paulo"])} />
      <NewsUpdates knownIds={news.slice(0, 30).map((a) => a.id)} since={news[0]?.date} />

      <HeroRadio />
      <AtalhosCelular />
      <HojeFaixa liturgia={lit?.liturgia ?? null} cor={cor.label} hex={cor.hex} />
      {/* Barra de informações em tempo real (tempo, liturgia, câmbio, trânsito, metrô, aeroporto, rodoviárias): cada item abre uma janela */}
      <div className="nd-infobar">
        <InfoBar pedirLocalizacao liturgyLabel={lit ? `${lit.liturgia}, cor litúrgica ${cor.label}` : "Tempo litúrgico"} />
      </div>

      {/* Conexão São Paulo: 1 Instagram da rádio, 1 do Instagram da diocese e 2 do site da diocese */}
      {gradeSP.length > 0 && (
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
            <NoticiasSP cartoes={gradeSP} />
            <EventosSP eventos={EVENTOS_SMP} />
              </div>
              {/* Vídeo vertical da rádio: convite para a visita do Núncio Apostólico (05/12, 19h) */}
              <figure className="conexao-video">
                <video
                  src="/videos/convite-padre-radio-conexao-catolica.mp4"
                  poster="/videos/convite-padre-radio-conexao-catolica.webp"
                  controls
                  playsInline
                  preload="metadata"
                  aria-label="Vídeo: convite especial do Papa Leão XIV para a visita do Núncio Apostólico, 5 de dezembro, 19h, na Catedral de São Miguel Arcanjo"
                />
              </figure>
            </div>
          </div>
        </section>
      )}

      {/* Minha diocese: a diocese de quem acessa, pela localização do aparelho */}
      <SuaDiocese />

      {/* Conexão Litoral: Diocese de Santos (2 Instagram da diocese, 2 do site e a Bíblia na coluna da direita) e as dioceses do litoral brasileiro */}
      {gradeSantos.length > 0 && (
        <section className="sec sec-conexao" id="conexao-santos" aria-labelledby="conexao-santos-titulo">
          <div className="max-w-site">
            <div className="sec-head">
              <div>
                <span className="eyebrow">Notícias e eventos</span>
                <h2 id="conexao-santos-titulo">Conexão Litoral</h2>
              </div>
            </div>
            <div className="conexao-grid">
              <div className="conexao-esq">
                <NoticiasSP cartoes={gradeSantos} />
                <EventosSP eventos={eventosSantos} limite={3} />
              </div>
              <ColunaBiblia />
            </div>
            <LitoralBrasil />
          </div>
        </section>
      )}

      {/* Conexão Brasil: CNBB, Aparecida, Canção Nova e RCC Brasil, no formato da Conexão Mundo */}
      {(poolBrasil.destaque || poolBrasil.cartoes.length > 0) && (
        <section className="sec sec-mundo" id="conexao-brasil" aria-labelledby="conexao-brasil-titulo">
          <div className="max-w-site">
            <div className="sec-head">
              <div>
                <span className="eyebrow">Notícias</span>
                <h2 id="conexao-brasil-titulo">Conexão Brasil</h2>
              </div>
            </div>
            <NoticiasMundo destaque={poolBrasil.destaque} cartoes={poolBrasil.cartoes} />
          </div>
        </section>
      )}

      {/* Conexão Mundo: manchete da capa do Vatican News e duas linhas de 3 cards */}
      {(poolMundo.destaque || poolMundo.cartoes.length > 0) && (
        <section className="sec sec-mundo" id="conexao-mundo" aria-labelledby="conexao-mundo-titulo">
          <div className="max-w-site">
            <div className="sec-head">
              <div>
                <span className="eyebrow">Notícias</span>
                <h2 id="conexao-mundo-titulo">Conexão Mundo</h2>
              </div>
            </div>
            <NoticiasMundo destaque={poolMundo.destaque} cartoes={poolMundo.cartoes} />
          </div>
        </section>
      )}

      <LojaCapa />

      <ProgramacaoHoje />

      <section className="sec" id="terco" aria-labelledby="terco-titulo">
        <div className="max-w-site">
          <div className="sec-head">
            <div>
              <span className="eyebrow">Terço digital</span>
              <h2 id="terco-titulo">Reze o terço agora</h2>
              <p className="lead">Conta por conta, com os mistérios do dia. Deixe a voz guiar, reze em dupla ou entre no modo foco: a tela não apaga até o Amém.</p>
            </div>
            <a className="more" href="/terco">
              Abrir em tela própria
            </a>
          </div>
          <TercoDigital id="terco-capa" />
        </div>
      </section>

      <section className="sec sec-alt" id="formacao" aria-labelledby="formacao-titulo">
        <div className="max-w-site">
          <div className="sec-head">
            <div>
              <span className="eyebrow">Formação</span>
              <h2 id="formacao-titulo">Para crescer na fé</h2>
            </div>
          </div>
          <FormacaoCapa episodios={episodios} programas={programas} />
        </div>
      </section>

      {/* Filmes da fé: mantido como estava (decisão do cliente) */}
      {FILMES_CARDS.length > 0 && <CatalogoFilmes filmes={FILMES_CARDS} />}

      <div className="max-w-site">
        <PregadoresSection videos={igrejaNaMidia} />
      </div>

    </main>
  );
}
