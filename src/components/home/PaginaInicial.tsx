import { Fragment } from "react";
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
import type { CartaoSP } from "@/components/home/NoticiasSP";
import type { NoticiaCapa } from "@/components/home/NoticiasAbas";
import { ProgramacaoHoje } from "@/components/home/ProgramacaoHoje";
import { InfoBar } from "@/components/InfoBar";
import { NewsUpdates } from "@/components/news/NewsUpdates";
import { Cartao, SuaDiocese } from "@/components/news/SuaDiocese";
import type { CartaoLocal } from "@/lib/sua-diocese";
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
import { codigoDoPost, EVENTOS_SMP, type EventoSP, NOTICIAS_INSTAGRAM_RADIO, NOTICIAS_INSTAGRAM_SMP } from "@/lib/conexao-sp";
import { postsInstagram, type PostInstagram } from "@/lib/instagram";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { type Article, articleHref, getAllNews } from "@/lib/news";
import { JsonLd, radioStationLd } from "@/lib/seo";
import { STATIONS } from "@/lib/site";
import { TercoDigital } from "@/components/terco/TercoDigital";
import { SecaoExtra } from "@/components/home/SecoesExtras";
import { CardsDestaque, ImagemLateral, NoticiaLateral } from "@/components/home/CardsDestaque";
import type { Card, Secao, Site } from "@/lib/editor/tipos";
import { hojeSP, vencido } from "@/lib/validade";
import "@/app/home.css";

/** Foto salva do post do Instagram (public/conexao-sp/<código>.jpg/.webp/.png), se existir. */
function fotoDoPost(u: string, pasta = "conexao-sp"): string | null {
  const codigo = codigoDoPost(u);
  if (!codigo) return null;
  for (const ext of ["webp", "jpg", "jpeg", "png"]) {
    const arquivo = path.join(process.cwd(), "public", pasta, `${codigo}.${ext}`);
    // ?v= muda quando a imagem é trocada (tamanho do arquivo): o navegador não fica com a antiga guardada
    if (existsSync(arquivo)) return `/${pasta}/${codigo}.${ext}?v=${statSync(arquivo).size.toString(36)}`;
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

/** Página inicial montada pelas seções do painel (/admin). Usada por "/" (publicado) e pela prévia do rascunho (/admin/previa). */
export async function PaginaInicial({ site }: { site: Site }) {
  // A foto do estúdio é o fundo do topo (maior elemento da primeira tela): baixa primeiro.
  // (Trocada no painel, a foto nova vem no próprio estilo do banner.)
  preload("/modelo/estudio.webp", { as: "image", fetchPriority: "high" });
  const [news, lit, igrejaNaMidia, igRadio, igDiocese, siteSantosVivo, agendaSantos, poolMundo, episodios, poolBrasil, agendaLitoral, igSantos, igLitoral, hoje] = await Promise.all([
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
    postsInstagram("santos"),
    postsInstagram("litoral"),
    hojeSP(),
  ]);
  // Conexão Litoral: os próximos eventos da Diocese de Santos e, faltando, das outras dioceses do litoral paulista.
  const eventosSantos = [
    ...agendaSantos.map((e) => ({ d: e.d, hora: e.hora, titulo: e.titulo, local: e.local, u: e.u, fonte: e.fonte })),
    ...agendaLitoral,
  ];
  const programas = PODCASTS.map(({ slug, name, author, artwork }) => ({ slug, name, author, artwork }));

  // Conexão São Paulo: sempre as últimas, sem sorteio — 2 do Instagram da rádio, 1 do Instagram da diocese e 1 do site da diocese.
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
  // Card em destaque à direita: o post mais recente do Instagram da diocese
  const postDiocese = postsDiocese[0];
  // Pedido de 24/12/2026: as 6 últimas postagens do Instagram da rádio e um card em destaque
  const gradeSP = postsRadio.slice(0, 6).map((p) => dePost(p, "Instagram da rádio", "radio"));
  const destaqueSP = postDiocese ? dePost(postDiocese, "Instagram da diocese", "smp") : (siteDiocese[0] ?? null);
  // Eventos: o texto completo e a imagem vêm do post do Instagram de cada um (aparecem na janela ao tocar no card)
  const postsComTexto = [...NOTICIAS_INSTAGRAM_RADIO, ...NOTICIAS_INSTAGRAM_SMP];
  const comDetalhes = (lista: EventoSP[]) =>
    lista.map((e) => {
      const codigo = codigoDoPost(e.u);
      const post = codigo ? postsComTexto.find((n) => codigoDoPost(n.u) === codigo) : undefined;
      return { ...e, texto: e.texto ?? post?.summary, imagem: e.imagem ?? fotoDoPost(e.u) };
    });
  // Conexão Santos: 2 do Instagram da diocese e 2 do site, no mesmo cartão da Conexão São Paulo.
  // Com a chave da API (IG_TOKEN_SANTOS), os posts entram sozinhos; sem ela, a lista de src/lib/conexao-santos.ts
  const postsSantos = igSantos.length > 0
    ? [...igSantos].sort(porData)
    : [...NOTICIAS_INSTAGRAM_SANTOS]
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
  // Conexão Litoral: as novidades mais recentes (Instagram da rádio Litoral, Instagram e site da Diocese de Santos), sem repetir
  const novidadesLitoral: Card[] = [
    ...igLitoral.map((p) => dePost(p, "Instagram da Rádio Litoral", "santos")),
    ...postsSantos.slice(0, 6).map((p) => dePost(p, "Instagram da diocese", "santos")),
    ...siteSantos.slice(0, 4),
  ]
    .sort(porData)
    .filter((c, i, todos) => todos.findIndex((o) => o.href === c.href || o.title === c.title) === i)
    .map((c) => ({ id: c.id, imagem: c.image ?? "", titulo: c.title, texto: c.summary, link: c.href, rotulo: `${c.fonte} · ${c.when}` }));
  // Card do painel com data que já passou sai sozinho; o espaço é completado com as novidades
  const textoDoCard = (c: Card) => [c.rotulo, c.titulo, c.texto].filter(Boolean).join("\n");
  const cardsLitoral = (s: Secao) => {
    const validos = (s.cards ?? []).filter((c) => !vencido(textoDoCard(c), hoje));
    return [...validos, ...novidadesLitoral].slice(0, 4);
  };

  const cor = liturgicalColor(lit?.cor);
  const cab = (s: Secao, idTitulo: string) => (
    <div>
      {s.rotulo && <span className="eyebrow">{s.rotulo}</span>}
      <h2 id={idTitulo}>{s.titulo}</h2>
    </div>
  );

  /** Cada seção da página inicial, na ordem e com os textos do painel (/admin). */
  const render = (s: Secao): React.ReactNode => {
    switch (s.tipo) {
      case "hero":
        return <HeroRadio conteudo={s} />;
      case "atalhos":
        return <AtalhosCelular />;
      case "hoje":
        return <HojeFaixa liturgia={lit?.liturgia ?? null} cor={cor.label} hex={cor.hex} />;
      case "infobar":
        // Barra de informações em tempo real (tempo, liturgia, câmbio, trânsito, metrô, aeroporto, rodoviárias): cada item abre uma janela
        return (
          <div className="nd-infobar">
            <InfoBar pedirLocalizacao liturgyLabel={lit ? `${lit.liturgia}, cor litúrgica ${cor.label}` : "Tempo litúrgico"} />
          </div>
        );
      case "conexao-sp": {
        // Conexão São Paulo no estilo da Minha diocese: destaque grande à esquerda (o do painel ou o post mais recente da diocese)
        // e as 6 últimas postagens do Instagram da rádio à direita, com título e 2 linhas; embaixo, os próximos eventos
        if (!gradeSP.length) return null;
        const local = (c: CartaoSP): CartaoLocal => ({ id: c.id, tipo: "noticia", titulo: c.title, resumo: c.summary, href: c.href, externo: c.externo, foto: c.image, fonte: c.fonte, data: c.date });
        const grande: CartaoLocal | null = s.imagem
          ? { id: "destaque-painel", tipo: "noticia", titulo: s.titulo2 || "Destaque", resumo: s.texto ?? "", href: "#conexao-sao-paulo", externo: false, foto: s.imagem, fonte: "Rádio Conexão Católica", data: null }
          : destaqueSP
            ? local(destaqueSP)
            : null;
        return (
          <section className="sec sec-mundo" id="conexao-sao-paulo" aria-labelledby="conexao-sp-titulo">
            <div className="max-w-site">
              <div className="sec-head">
                {cab(s, "conexao-sp-titulo")}
              </div>
              <div className="news-mundo">
                {grande && (
                  <div className="mundo-destaque">
                    <Cartao c={grande} grande />
                  </div>
                )}
                <ul className="mundo-lado">
                  {gradeSP.map((c) => (
                    <li key={c.id}>
                      <Cartao c={local(c)} />
                    </li>
                  ))}
                </ul>
              </div>
              <EventosSP eventos={comDetalhes(s.eventos ?? EVENTOS_SMP)} limite={3} soTitulo />
            </div>
          </section>
        );
      }
      case "sua-diocese":
        // Minha diocese: a diocese de quem acessa, pela localização do aparelho
        return <SuaDiocese aoVivo={s.video ? { url: s.video, diocese: s.rotulo, titulo: s.titulo, ate: s.ate } : null} />;
      case "conexao-litoral":
        // Conexão Litoral: Diocese de Santos (2 Instagram da diocese, 2 do site e a Bíblia na coluna da direita) e as dioceses do litoral brasileiro
        // Cards do painel (eventos com imagem e carrossel); sem eles, as notícias automáticas da diocese
        const grade = cardsLitoral(s);
        const lateralValida = s.imagem && !vencido([s.titulo2, s.texto].filter(Boolean).join("\n"), hoje);
        // Pedido de 24/12/2026: sem imagem do painel, a coluna da direita mostra uma notícia (não a Bíblia)
        const noticiaDireita = novidadesLitoral.find((n) => !grade.some((g) => g.link === n.link));
        if (!grade.length) return null;
        return (
          <section className="sec sec-conexao" id="conexao-santos" aria-labelledby="conexao-santos-titulo">
            <div className="max-w-site">
              <div className="sec-head">{cab(s, "conexao-santos-titulo")}</div>
              <div className="conexao-grid">
                <div className="conexao-esq">
                  <CardsDestaque cards={grade} />
                  <EventosSP eventos={comDetalhes(eventosSantos)} limite={4} />
                </div>
                {lateralValida && s.imagem ? <ImagemLateral imagem={s.imagem} titulo={s.titulo2} texto={s.texto} /> : noticiaDireita ? <NoticiaLateral card={noticiaDireita} /> : <ColunaBiblia />}
              </div>
              <LitoralBrasil />
            </div>
          </section>
        );
      case "conexao-brasil":
      case "conexao-mundo": {
        // Conexão Brasil (CNBB, Aparecida, Canção Nova e RCC) e Conexão Mundo (Vatican News): manchete e duas linhas de 3 cards
        const pool = s.tipo === "conexao-brasil" ? poolBrasil : poolMundo;
        if (!pool.destaque && !pool.cartoes.length) return null;
        return (
          <section className="sec sec-mundo" id={s.tipo} aria-labelledby={`${s.tipo}-titulo`}>
            <div className="max-w-site">
              <div className="sec-head">{cab(s, `${s.tipo}-titulo`)}</div>
              <NoticiasMundo destaque={pool.destaque} cartoes={pool.cartoes} />
            </div>
          </section>
        );
      }
      case "loja":
        return <LojaCapa />;
      case "programacao":
        return <ProgramacaoHoje />;
      case "terco":
        return (
          <section className="sec" id="terco" aria-labelledby="terco-titulo">
            <div className="max-w-site">
              <div className="sec-head">
                <div>
                  {s.rotulo && <span className="eyebrow">{s.rotulo}</span>}
                  <h2 id="terco-titulo">{s.titulo}</h2>
                  {s.texto && <p className="lead">{s.texto}</p>}
                </div>
                {s.botao?.texto && s.botao.link && (
                  <a className="more" href={s.botao.link}>
                    {s.botao.texto}
                  </a>
                )}
              </div>
              <TercoDigital id="terco-capa" />
            </div>
          </section>
        );
      case "formacao":
        return (
          <section className="sec sec-alt" id="formacao" aria-labelledby="formacao-titulo">
            <div className="max-w-site">
              <div className="sec-head">{cab(s, "formacao-titulo")}</div>
              <FormacaoCapa episodios={episodios} programas={programas} />
            </div>
          </section>
        );
      case "filmes":
        // Filmes da fé: mantido como estava (decisão do cliente)
        return FILMES_CARDS.length > 0 ? <CatalogoFilmes filmes={FILMES_CARDS} /> : null;
      case "pregadores":
        return (
          <div className="max-w-site">
            <PregadoresSection videos={igrejaNaMidia} />
          </div>
        );
      default:
        return <SecaoExtra s={s} />;
    }
  };

  return (
    <main className="nd-home pt-0">
      <JsonLd data={radioStationLd(STATIONS["sao-paulo"])} />
      <NewsUpdates knownIds={news.slice(0, 30).map((a) => a.id)} since={news[0]?.date} />
      {site.secoes
        .filter((s) => s.visivel)
        .map((s) => (
          <Fragment key={s.id}>{render(s)}</Fragment>
        ))}
    </main>
  );
}
