import Link from "next/link";
import { SectionTitle, TitleCard, TopCard } from "@/components/news/Cards";
import { BibleCard } from "@/components/biblia/BibleCard";
import { EspacoLiturgicoCard } from "@/components/liturgico/EspacoLiturgicoCard";
import { MusicasCard } from "@/components/musicas/MusicasCard";
import { getCalendario } from "@/lib/musicas";
import { EnfFeature } from "@/components/destaques/EnfFeature";
import { RadioFeature } from "@/components/destaques/RadioFeature";
import { MateriaVideoFeature } from "@/components/destaques/MateriaVideoFeature";
import { MATERIA_DESTAQUE } from "@/lib/materias";
import { CnbbBanner } from "@/components/destaques/CnbbBanner";
import { Carrossel } from "@/components/destaques/Carrossel";
import { RedesFaixa } from "@/components/RedesFaixa";
import { ShopShowcase } from "@/components/loja/ShopShowcase";
import { RadioAoVivo } from "@/components/radio/RadioAoVivo";
import { SintoniaBanner } from "@/components/SintoniaBanner";
import { CatalogoFilmes } from "@/components/filmes/CatalogoFilmes";
import { FILMES_CARDS } from "@/lib/filmes";
import { PromoBanner, PROMOS } from "@/components/PromoBanner";
import { FitToColumn } from "@/components/news/FitToColumn";
import { NewsUpdates } from "@/components/news/NewsUpdates";
import { EpisodeTile } from "@/components/podcasts/EpisodeCard";
import { MobileRadioCard, ScheduleCard } from "@/components/Rail";
import { BannerRobertoPires } from "@/components/BannersRodape";
import { getLiturgia } from "@/lib/liturgia";
import { getAgendaSantos } from "@/lib/agenda-santos";
import { CardEvento, type EventoCapa } from "@/components/news/CardEvento";
import { type Article, articleHref, editoriaOf, getAllNews } from "@/lib/news";
import { getLatestEpisodes } from "@/lib/podcasts";
import { getLatestVideos } from "@/lib/youtube";
import { YouTubeSection } from "@/components/YouTubeSection";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";

/** Editorias em destaque na capa, na ordem em que aparecem. */
const HOME_BLOCKS = ["igreja", "brasil", "mundo", "sao-paulo", "litoral", "esporte", "saude", "educacao"];

/** Assuntos intercalados em "Últimas notícias", nesta ordem. */
const LATEST_TOPICS = ["entretenimento", "esporte", "cinema", "saude"];

export default async function Home() {
  const [news, lit, episodes, videos, calendarioMusicas, agendaSantos] = await Promise.all([
    getAllNews(),
    getLiturgia(),
    getLatestEpisodes(),
    getLatestVideos(4),
    getCalendario(),
    getAgendaSantos(),
  ]);
  // Carrossel de destaque: o ENF 2027 e as três notícias mais recentes da CNBB com foto.
  const cnbb = news.filter((a) => a.source === "CNBB" && a.image).slice(0, 3);
  const cnbbIds = new Set(cnbb.map((a) => a.id));
  // A matéria do banner de vídeo não se repete nas manchetes do topo (continua nas listas de notícias)
  const withImage = news.filter((a) => a.image && !cnbbIds.has(a.id) && a.id !== MATERIA_DESTAQUE.id);

  // Capa: manchetes de editorias diferentes, para a primeira tela ser variada.
  const seenEd = new Set<string>();
  const cover: Article[] = [];
  for (const a of withImage) {
    if (seenEd.has(a.editoria)) continue;
    seenEd.add(a.editoria);
    cover.push(a);
    if (cover.length === 7) break;
  }
  const [lead, ...side] = cover;
  // Carrossel: a notícia mais recente com foto de cada diocese (os cartões ao lado agora são os apps de músicos e leitores).
  const proximaDe = (source: string, jaUsada?: Article) =>
    news.find((a) => a.source === source && a.image && a.id !== jaUsada?.id && !cnbbIds.has(a.id));
  const destaqueSaoMiguel = proximaDe("Diocese de São Miguel Paulista");
  const destaqueSantos = proximaDe("Diocese de Santos");
  const destaquesDioceses = [
    destaqueSaoMiguel && { a: destaqueSaoMiguel, selo: "Diocese de São Miguel Paulista" },
    destaqueSantos && { a: destaqueSantos, selo: "Diocese de Santos" },
  ].filter((x): x is { a: Article; selo: string } => Boolean(x));
  // Manchetes exibidas no topo: o líder e as três seguintes (fileira de baixo), sem repetir as das dioceses.
  const idsDioceses = new Set(destaquesDioceses.map((d) => d.a.id));
  // Card de destaque da Diocese de Santos (Baixada Santista), sem repetir a notícia do carrossel.
  const cardSantos = proximaDe("Diocese de Santos", destaqueSantos) ?? destaqueSantos;
  const topRow = [MATERIA_DESTAQUE, cardSantos, ...[lead, ...side].filter((a) => a && !idsDioceses.has(a.id) && a.id !== cardSantos?.id)]
    .filter((a): a is Article => Boolean(a))
    .slice(0, 4);
  const used = new Set([...topRow, ...cnbb, ...destaquesDioceses.map((d) => d.a)].filter((a): a is Article => Boolean(a)).map((a) => a.id));
  const latest = news.filter((a) => !used.has(a.id));

  // "Últimas notícias": uma de cada assunto por vez (entretenimento, esporte, cinema, saúde),
  // da mais recente para a mais antiga. O selo mostra o assunto pelo qual a notícia entrou.
  const pools = LATEST_TOPICS.map((t) => latest.filter((a) => a.tags.includes(t)).map((a) => ({ ...a, editoria: t })));
  const mixed: Article[] = [];
  const taken = new Set<string>();
  for (let i = 0; mixed.length < 24 && pools.some((p) => p.length > i); i++) {
    for (const pool of pools) {
      const a = pool[i];
      if (a && !taken.has(a.id)) {
        taken.add(a.id);
        mixed.push(a);
      }
    }
  }
  // Se os quatro assuntos tiverem poucas notícias, completa com as últimas gerais.
  for (const a of latest) {
    if (mixed.length >= 24) break;
    if (!taken.has(a.id)) {
      taken.add(a.id);
      mixed.push(a);
    }
  }
  // "Últimas notícias" em grade de 4: a 1ª linha traz São Miguel, Santos, Vaticano e RCC Brasil, nesta ordem.
  const FONTES_DESTAQUE = [
    { fonte: "Diocese de São Miguel Paulista", rotulo: { nome: "Diocese de São Miguel", cor: "#0b2668" } },
    { fonte: "Diocese de Santos", rotulo: { nome: "Diocese de Santos", cor: "#0e7490" } },
    { fonte: "Vatican News", rotulo: { nome: "Vaticano", cor: "#a37b1c" } },
    { fonte: "RCC Brasil", rotulo: { nome: "RCC Brasil", cor: "#c2410c" } },
  ];
  const ultimasDestaque = FONTES_DESTAQUE.map(({ fonte, rotulo }) => {
    const a = latest.find((x) => x.source === fonte && x.image) ?? latest.find((x) => x.source === fonte);
    return a ? { a, rotulo } : null;
  }).filter((x): x is { a: Article; rotulo: { nome: string; cor: string } } => Boolean(x));
  const idsUltimas = new Set(ultimasDestaque.map((x) => x.a.id));
  const demais = mixed.filter((a) => !idsUltimas.has(a.id));
  // Na grade só entram notícias com foto (as linhas ficam alinhadas); as outras seguem na lista de baixo.
  const gradeUltimas = demais.filter((a) => a.image).slice(0, 8);
  const idsGrade = new Set(gradeUltimas.map((a) => a.id));
  const listaAbaixo = demais.filter((a) => !idsGrade.has(a.id));
  // Grade da parte 2: Vatican News, Canção Nova, CNBB e RCC Brasil, uma de cada vez,
  // sem repetir notícia nem foto que já apareceu na página (a mesma foto em outro tamanho conta como repetida).
  const chaveFoto = (u: string) =>
    u
      .split("?")[0]
      .toLowerCase()
      .replace(/-\d{2,4}x\d{2,4}(?=\.\w+$)/, "")
      .replace(/-(scaled|\d)(?=\.\w+$)/, "");
  const jaNaCapa = new Set([...idsUltimas, ...idsGrade]);
  const fotosUsadas = new Set(
    [...topRow, ...cnbb, ...destaquesDioceses.map((d) => d.a), ...ultimasDestaque.map((x) => x.a), ...gradeUltimas]
      .filter((a): a is Article => Boolean(a?.image))
      .map((a) => chaveFoto(a.image!)),
  );
  const FONTES_PARTE2 = [/vatican/i, /can[cç][aã]o nova|cancaonova/i, /^cnbb$/i, /rcc/i];
  const filas = FONTES_PARTE2.map((re) => latest.filter((a) => a.image && re.test(a.source) && !jaNaCapa.has(a.id)));
  const gradeParte2: Article[] = [];
  for (let i = 0; gradeParte2.length < 40 && filas.some((f) => f.length > i); i++) {
    for (const f of filas) {
      const a = f[i];
      if (!a || gradeParte2.length >= 40) continue;
      const chave = chaveFoto(a.image!);
      if (fotosUsadas.has(chave) || gradeParte2.some((b) => b.id === a.id)) continue;
      fotosUsadas.add(chave);
      gradeParte2.push(a);
    }
  }
  // Os blocos por editoria (mais abaixo) não repetem as notícias das grades.
  for (const a of [...ultimasDestaque.map((x) => x.a), ...gradeUltimas, ...gradeParte2]) used.add(a.id);
  // Eventos católicos: agenda da Diocese de Santos, eventos da Diocese de São Miguel Paulista e da RCC Brasil, intercalados.
  const eventoNoticia = (fonte: RegExp) => {
    const daFonte = news.filter((a) => fonte.test(a.source));
    const lista = [...daFonte.filter((a) => a.isEvent), ...daFonte.filter((a) => !a.isEvent)];
    return lista.slice(0, 8).map((a): EventoCapa => ({ tipo: "noticia", a }));
  };
  const filasEventos: EventoCapa[][] = [
    agendaSantos.slice(0, 8).map((e): EventoCapa => ({ tipo: "agenda", e })),
    eventoNoticia(/S[aã]o Miguel Paulista/),
    eventoNoticia(/^RCC/),
  ];
  const eventosCapa: EventoCapa[] = [];
  for (let i = 0; i < 8; i++) for (const f of filasEventos) if (f[i]) eventosCapa.push(f[i]);

  if (!lead) {
    return (
      <main className="max-w-site py-16">
        <h1 className="headline text-3xl font-extrabold">As notícias estão sendo atualizadas</h1>
        <p className="mt-2 text-[var(--tinta-2)]">Não conseguimos carregar as fontes agora. As rádios continuam no ar: aperte o play.</p>
      </main>
    );
  }

  return (
    <main className="pt-0 sm:pt-6">
      <div className="max-w-site">
      <h1 className="sr-only">conexão+: portal católico com notícias, rádios ao vivo, eventos, Bíblia e podcasts</h1>
      <NewsUpdates knownIds={news.slice(0, 30).map((a) => a.id)} since={news[0]?.date} />

      {/* Capa: destaque do ENF 2027 no banner grande da esquerda, duas manchetes à direita */}
      <section className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[1.9fr_1fr]">
        <Carrossel
          // O banner da rádio (o primeiro) fica 7 minutos; os outros trocam a cada 8 segundos.
          tempos={{ 0: 7 * 60_000 }}
          rotulos={[
            "Rádio Conexão Católica ao vivo",
            `Rádio Conexão Católica: ${MATERIA_DESTAQUE.title}`,
            "ENF 2027",
            ...cnbb.slice(0, 1).map((a) => `CNBB: ${a.title}`),
            ...destaquesDioceses.map((d) => `${d.selo}: ${d.a.title}`),
            ...cnbb.slice(1).map((a) => `CNBB: ${a.title}`),
          ]}
        >
          <RadioFeature />
          <MateriaVideoFeature article={MATERIA_DESTAQUE} />
          <EnfFeature />
          {cnbb.slice(0, 1).map((a) => (
            <CnbbBanner key={a.id} article={a} />
          ))}
          {destaquesDioceses.map((d) => (
            <CnbbBanner key={d.a.id} article={d.a} selo={d.selo} />
          ))}
          {cnbb.slice(1).map((a) => (
            <CnbbBanner key={a.id} article={a} />
          ))}
        </Carrossel>
        <MobileRadioCard />
        <div className="snap-row sm:grid-cols-2 sm:gap-6 lg:grid-cols-1 lg:grid-rows-2">
          <MusicasCard dias={calendarioMusicas} />
          <EspacoLiturgicoCard lit={lit} />
        </div>
      </section>

      <div className="mt-8">
        <RedesFaixa id="redes-capa-titulo" dentroDoSite />
      </div>

      {/* A manchete principal abre a fileira de baixo enquanto o ENF ocupa o banner grande */}
      {topRow.length > 0 && (
        <section className="snap-row mt-8 border-t border-[var(--linha)] pt-6 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {topRow.map((a) => (
            <TopCard key={a.id} article={a} rotulo={a.id === cardSantos?.id ? { nome: "Diocese de Santos", cor: "#0e7490" } : undefined} />
          ))}
        </section>
      )}

      {/* Últimas notícias (grade de 4 cards por linha, a 1ª com as dioceses, o Vaticano e a RCC) + Roberto Pires e Bíblia */}
      <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[1fr_340px] 2xl:grid-cols-[1fr_380px]">
        <section aria-label="Últimas notícias">
          <SectionTitle title="Últimas notícias" href="/noticias" />
          <p className="-mt-1 mb-1 text-sm text-[var(--tinta-3)]">Das nossas dioceses, do Vaticano, da RCC e de todo o mundo católico.</p>
          <ul className="grade-4 grade-4-compacta">
            {ultimasDestaque.map(({ a, rotulo }) => (
              <li key={a.id}>
                <TopCard article={a} rotulo={rotulo} />
              </li>
            ))}
            {gradeUltimas.map((a) => (
              <li key={a.id}>
                <TopCard article={a} />
              </li>
            ))}
          </ul>
        </section>

        <aside className="space-y-10 md:grid md:grid-cols-2 md:gap-8 md:space-y-0 lg:flex lg:flex-col lg:gap-10" aria-label="Roberto Pires e Bíblia">
          <BannerRobertoPires className="banner-rp-card" />
          <BibleCard className="bible-card-esticado" />
        </aside>
      </div>
      </div>

      {/* Banner "a sintonia de vida no ar": depois do 5º card, largura total, foto de fundo fixa */}
      <SintoniaBanner />

      {/* Filmes da fé: catálogo de filmes e séries sobre Jesus, Maria, os apóstolos e os santos */}
      {FILMES_CARDS.length > 0 && <CatalogoFilmes filmes={FILMES_CARDS} />}

      <div className="max-w-site">
      {/* Corpo, parte 2: continuação das notícias + liturgia, programação e patrocinadores */}
      <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[1fr_340px] 2xl:grid-cols-[1fr_380px]">
        <section aria-labelledby="eventos-capa-t">
          <div className="section-title" style={{ "--ed": "var(--lit)" } as React.CSSProperties}>
            <h2 id="eventos-capa-t" className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">
              Eventos católicos
            </h2>
            <OuvirSecao />
            <Link href="/eventos" className="ml-auto whitespace-nowrap text-sm font-semibold text-[var(--acento)] hover:underline">
              Agenda completa
            </Link>
          </div>
          {/* No computador, a lista vai até o fim do banner da Pousada, na coluna ao lado */}
          <FitToColumn siblingSelector="#home-aside .promo-pousada" mobileCount={6} grade className="ev-capa">
            {eventosCapa.map((ev) => (
              <CardEvento key={ev.tipo === "agenda" ? `ag-${ev.e.titulo}-${ev.e.inicio}` : ev.a.id} ev={ev} />
            ))}
          </FitToColumn>
        </section>

        <aside id="home-aside" className="space-y-10 md:grid md:grid-cols-2 md:gap-8 md:space-y-0 lg:block lg:space-y-10" aria-label="Programação e patrocinadores">
          <ScheduleCard />
          <PromoBanner promo={PROMOS.pousada} className="promo-pousada" />
        </aside>
      </div>

      <RadioAoVivo className="mt-14" />

      {/* Loja */}
      <section className="mt-14">
        <SectionTitle title="Loja da rádio" href="/loja" action="Ver a loja" color="var(--ouro-2)" />
        <div className="mt-4">
          <ShopShowcase />
        </div>
      </section>

      {/* Podcasts */}
      {episodes.length > 0 && (
        <section className="on-dark -mx-4 mt-14 bg-[var(--manto)] px-4 py-10 sm:mx-0 sm:rounded-xl sm:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <h2 className="headline text-[1.9rem] font-extrabold leading-none text-white">Podcasts para ouvir agora</h2>
              <OuvirSecao className="text-white" />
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

      {/* Mais notícias: grade de 4 cards por linha */}
      {gradeParte2.length > 0 && (
        <section className="mt-14" aria-label="Mais notícias">
          <SectionTitle title="Mais notícias" href="/noticias" />
          <ul className="grade-4 grade-4-compacta grade-sem-rotulo">
            {gradeParte2.slice(0, 16).map((a) => (
              <li key={a.id}>
                <TopCard article={a} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Editorias */}
      <div className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-12 md:grid-cols-2 xl:grid-cols-3">
        {HOME_BLOCKS.map((slug) => {
          const ed = editoriaOf(slug);
          const items = news.filter((a) => a.tags.includes(slug) && !used.has(a.id));
          if (!items.length) return null;
          const top = items.find((a) => a.image && !fotosUsadas.has(chaveFoto(a.image))) ?? items.find((a) => a.image) ?? items[0];
          if (top.image) fotosUsadas.add(chaveFoto(top.image));
          const rest = items.filter((a) => a.id !== top.id);
          return (
            <section key={slug}>
              <SectionTitle title={ed.name} href={`/noticias/${slug}`} color={ed.color} action="Ver mais" />
              <div className="mt-3">
                <TopCard article={top} />
                <div className="mt-2 divide-y divide-[var(--linha)]">
                  {rest.slice(0, 3).map((a) => (
                    <TitleCard key={a.id} article={a} />
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Vídeos do YouTube da rádio: 4 vídeos na largura do site */}
      <YouTubeSection videos={videos} />

      </div>
    </main>
  );
}
