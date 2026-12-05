import Link from "next/link";
import { Fragment } from "react";
import { LojaCapa } from "@/components/home/LojaCapa";
import { type CartaoSP, NoticiasSP } from "@/components/home/NoticiasSP";
import { NewsUpdates } from "@/components/news/NewsUpdates";
import { NoticiasCarrossel } from "@/components/news/NoticiasCarrossel";
import { PaginaHero } from "@/components/PaginaHero";
import { HojeFaixa } from "@/components/home/HojeFaixa";
import { InfoBar } from "@/components/InfoBar";
import { SuaDiocese } from "@/components/news/SuaDiocese";
import { DestaqueAoVivo } from "@/components/news/DestaqueAoVivo";
import { liveDoPainel } from "@/lib/aovivo-canais";
import { getLiturgia, liturgicalColor } from "@/lib/liturgia";
import { cacheLife } from "next/cache";
import { datasDoEvento, diaSP } from "@/lib/data-evento";
import { type Article, articleHref, getAllNews } from "@/lib/news";
import { getPageMeta } from "@/lib/page-meta";
import "../../app/home.css";
import { ImagemCard } from "@/components/ImagemCard";

const DATA_CURTA = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "short",
  timeZone: "America/Sao_Paulo",
});

/** Dia de hoje em São Paulo (AAAA-MM-DD), com o mesmo cache das notícias, para tirar eventos que já passaram. */
async function hojeEmSP() {
  "use cache";
  cacheLife({ stale: 30, revalidate: 120, expire: 3600 });
  return diaSP(Date.now());
}

export type SecaoConexao = {
  id: string;
  eyebrow: string;
  titulo: string;
  fontes: string[];
  /** Link no topo da seção (sem ele, a seção fica só com as notícias). */
  site?: string;
  rotuloSite?: string;
  /** Seção em foco: duas linhas de cards em vez de uma. */
  foco?: boolean;
  /** Uma linha de 4 cards em carrossel, com setas para as outras matérias. */
  carrossel?: boolean;
  /** Fontes que aparecem antes das outras na seção, mesmo sendo mais antigas. */
  primeiro?: string[];
  /** Tira da seção as matérias de eventos cuja data (lida no texto) já passou. */
  semEventosPassados?: boolean;
  /** Quantas matérias examinar atrás da foto (seções que juntam várias dioceses precisam de mais). */
  candidatas?: number;
  /** Uma matéria grande e 6 cards ao lado, como os destaques. */
  destaque?: boolean;
  /** Diocese de Santos: destaque maior, 3 cards em pé (4:5, só o título) em cima e 3 cards 16:9 com título e 2 linhas embaixo. */
  santos?: boolean;
};

/** Matérias que não estão na lista geral do portal (ex.: lidas direto do site da diocese): abrem no site de origem. */
export type MateriaExterna = Article & { externo: true };

const LADO = 6;
/** Quantas matérias de cada fonte são examinadas atrás da foto original. */
const CANDIDATAS = 16;

// Endereço completo de uma foto, ou foto guardada no próprio portal ("/conexao-santos/…").
const fotoValida = (u: string | null | undefined) =>
  u &&
  (/^https?:\/\/[^/]+\/.+[^/]$/.test(u) || /^\/[\w-]+\/.+\.\w{3,4}$/.test(u))
    ? u
    : null;

/**
 * Foto original de cada matéria: a do feed ou, sem ela, a imagem da própria página da matéria (og:image).
 * A mesma imagem em 2 ou mais matérias da mesma fonte é o logo/imagem padrão do site, não a foto da notícia: fica de fora.
 */
async function comFotoOriginal(lista: Article[]): Promise<Article[]> {
  const resolvidas = await Promise.all(
    lista.map(async (a) => {
      if (fotoValida(a.image)) return a;
      const meta = await getPageMeta(a.link).catch(() => null);
      return {
        ...a,
        image: fotoValida(meta?.image),
        imageAlt: meta?.imageAlt ?? null,
      };
    }),
  );
  const usos = new Map<string, number>();
  for (const a of resolvidas)
    if (a.image)
      usos.set(
        `${a.source}|${a.image}`,
        (usos.get(`${a.source}|${a.image}`) ?? 0) + 1,
      );
  // Evento fica mesmo sem foto ou com a foto do lugar repetida (a agenda usa a da igreja).
  return resolvidas.filter(
    (a) => a.isEvent || (a.image && (usos.get(`${a.source}|${a.image}`) ?? 0) < 2),
  );
}

const cartao = (a: Article): CartaoSP => {
  const externo = "externo" in a && a.externo === true;
  return {
    id: a.id,
    href: externo ? a.link : articleHref(a),
    externo,
    title: a.title,
    summary: a.summary,
    image: a.image,
    when: DATA_CURTA.format(new Date(a.date)).replace(".", ""),
    date: a.date,
    fonte: a.source,
    f: "smp",
  };
};

/** Card de notícia. `modal`: só a imagem (4:5) e o título, o resto abre na janela; sem ele, título e descrição à vista (como na página inicial). */
function Card({ n, destaque, modal = true }: { n: CartaoSP; destaque?: boolean; modal?: boolean }) {
  return (
    <Link
      className={`n-card${modal ? " cartao-modal" : ""}${destaque ? " destaque" : ""}`}
      href={n.href}
      {...(n.externo ? { target: "_blank", rel: "noopener" } : {})}
    >
      <div className={`n-cover ${n.f}${n.image ? " foto" : ""}`}>
        {n.image ? (
<ImagemCard src={n.image} loading={destaque ? "eager" : "lazy"} />
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4" />
          </svg>
        )}
      </div>
      <div className={`n-body${modal ? " cm-texto" : ""}`}>
        <h3>{n.title}</h3>
        {n.summary && <p>{n.summary}</p>}
        <time>
          {n.fonte} · {n.when}
        </time>
      </div>
    </Link>
  );
}

const normTitulo = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/**
 * Página de notícias de uma Conexão (São Paulo, Litoral, Santos, Brasil, Mundo): a diocese de quem acessa, destaques do dia e uma linha de cards por fonte
 * (duas linhas nas fontes em foco), no visual da página inicial. Só matérias com a foto original; as fontes
 * são relidas a cada 2 minutos e a página se atualiza sozinha.
 */
export async function PaginaConexao({
  selo,
  intro,
  secoes: SECOES,
  manchetePrimeiro,
  lojaDepoisDe,
  extras = [],
  ajustar,
  destaques = true,
  aoVivo = false,
}: {
  selo: string;
  intro: string;
  secoes: SecaoConexao[];
  /** Seção cuja notícia mais recente vira a manchete, quando ela tiver notícia. */
  manchetePrimeiro?: string;
  /** Seção depois da qual entra a Conexão Shop. */
  lojaDepoisDe?: string;
  /** Matérias que não estão na lista geral (somadas às da fonte com o mesmo nome). */
  extras?: MateriaExterna[];
  /** Reordena as matérias de uma seção (ex.: lançamentos de música antes das aulas). */
  ajustar?: (id: string, lista: Article[]) => Article[];
  /** Bloco "Destaques de hoje" antes das seções. */
  destaques?: boolean;
  /** Missa ao vivo da diocese no lugar do destaque de cada seção, enquanto houver transmissão. */
  aoVivo?: boolean;
}) {
  const [news, hoje, lit, livePainel] = await Promise.all([getAllNews(), hojeEmSP(), getLiturgia().catch(() => null), aoVivo ? liveDoPainel() : null]);
  const cor = liturgicalColor(lit?.cor);
  const FONTES = SECOES.flatMap((s) => s.fontes);

  const porFonte = new Map<string, Article[]>(
    await Promise.all(
      SECOES.map(async (s) => {
        const vistos = new Set<string>();
        const recente = new Date(Date.parse(`${hoje}T00:00:00Z`) - 45 * 86_400_000).toISOString().slice(0, 10);
        const daFonte = [
          ...extras.filter((a) => s.fontes.includes(a.source)),
          ...news.filter((a) => s.fontes.includes(a.source)),
        ]
          .filter((a) => {
            const k = normTitulo(a.title);
            if (vistos.has(k)) return false;
            vistos.add(k);
            return true;
          })
          // Anúncio de evento que já aconteceu não entra (a data vem do texto: "15 de março", "25/04"...).
          // A reportagem sobre o evento (publicada no dia ou depois) fica, se for recente.
          .filter((a) => {
            if (!s.semEventosPassados) return true;
            const d = datasDoEvento(a);
            if (!d || d.fim >= hoje) return true;
            const pub = diaSP(a.date);
            return pub >= d.inicio && pub >= recente;
          })
          .sort((a, b) => Number(Boolean(s.primeiro?.includes(b.source))) - Number(Boolean(s.primeiro?.includes(a.source))) || b.date.localeCompare(a.date))
          .slice(0, s.candidatas ?? CANDIDATAS);
        const comFoto = await comFotoOriginal(daFonte);
        return [s.id, ajustar ? ajustar(s.id, comFoto) : comFoto] as const;
      }),
    ),
  );

  // Destaques: a mais recente de cada fonte; a manchete é a da seção preferida (ou a mais nova de todas).
  const maisNova = (l: Article[] | undefined) => (l?.length ? [...l].sort((a, b) => b.date.localeCompare(a.date))[0] : undefined);
  const primeiras = SECOES.map((s) => maisNova(porFonte.get(s.id)))
    .filter((a): a is Article => Boolean(a))
    .sort((a, b) => b.date.localeCompare(a.date));
  const preferida = manchetePrimeiro ? maisNova(porFonte.get(manchetePrimeiro))
    : undefined;
  const manchete = destaques ? (preferida ?? primeiras[0] ?? null) : null;
  const resto = [...porFonte.values()]
    .flat()
    .sort((a, b) => b.date.localeCompare(a.date));
  const lado = [
    ...primeiras.filter((a) => a !== manchete),
    ...resto.filter((a) => a !== manchete && !primeiras.includes(a)),
  ].slice(0, manchete ? LADO : 0);
  const usadas = new Set(
    [manchete, ...lado]
      .filter((a): a is Article => Boolean(a))
      .map((a) => a.id),
  );

  const secoes = SECOES.map((s) => ({
    ...s,
    cartoes: (porFonte.get(s.id) ?? [])
      .filter((a) => !usadas.has(a.id))
      .slice(0, s.carrossel ? 12 : s.destaque ? LADO + 1 : s.foco ? 8 : 4)
      .map(cartao),
  })).filter((s) => s.cartoes.length > 0);

  const vistas = [...porFonte.values()].flat();

  return (
    <main className="nd-home pt-0">
      <NewsUpdates
        knownIds={vistas.map((a) => a.id)}
        since={resto.find((a) => !a.isEvent)?.date}
        fontes={FONTES}
      />
      <PaginaHero selo={selo} titulo="Notícias" intro={intro} />
      {/* Como na página inicial: os cards de hoje sobre o banner e a barra de tempo, câmbio e trânsito */}
      <HojeFaixa liturgia={lit?.liturgia ?? null} cor={cor.label} hex={cor.hex} />
      <div className="nd-infobar">
        <InfoBar pedirLocalizacao liturgyLabel={lit ? `${lit.liturgia}, cor litúrgica ${cor.label}` : "Tempo litúrgico"} />
      </div>

      <SuaDiocese aoVivo={livePainel} />

      {manchete && (
        <section
          className="sec sec-mundo"
          id="destaques"
          aria-labelledby="destaques-titulo"
        >
          <div className="max-w-site">
            <div className="sec-head">
              <div>
                <span className="eyebrow">Notícias</span>
                <h2 id="destaques-titulo">Destaques de hoje</h2>
              </div>
            </div>
            <div className="news-mundo">
              <div className="mundo-destaque">
                <Card n={cartao(manchete)} destaque />
              </div>
              <ul className="mundo-lado">
                {lado.map((a) => (
                  <li key={a.id}>
                    <Card n={cartao(a)} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {secoes.map((s) => (
        <Fragment key={s.id}>
          <section
            className={`sec ${s.destaque ? "sec-mundo" : "sec-conexao"} sec-fonte`}
            id={s.id}
            aria-labelledby={`${s.id}-titulo`}
          >
            <div className="max-w-site">
              {s.destaque ? (
                <>
                  <div className="sec-head">
                    <div>
                      <span className="eyebrow">{s.eyebrow}</span>
                      <h2 id={`${s.id}-titulo`}>{s.titulo}</h2>
                    </div>
                    {s.site && (
                      <a className="more" href={s.site} {...(s.site.startsWith("/") ? {} : { target: "_blank", rel: "noopener" })}>
                        {s.rotuloSite}
                      </a>
                    )}
                  </div>
                  {/* Como na página inicial: destaque à esquerda (ou a missa ao vivo da diocese, enquanto houver) e cards com título e 2 linhas à direita */}
                  <div className={`news-mundo${s.santos ? " santos-layout" : ""}`}>
                    <div className="mundo-destaque">
                      {aoVivo ? (
                        <DestaqueAoVivo secao={s.id}>
                          <Card n={s.cartoes[0]} destaque modal={false} />
                        </DestaqueAoVivo>
                      ) : (
                        <Card n={s.cartoes[0]} destaque modal={false} />
                      )}
                    </div>
                    {s.santos ? (
                      <div className="santos-lado">
                        <ul className="santos-topo">
                          {s.cartoes.slice(1, 4).map((n) => (
                            <li key={n.id}>
                              <Card n={n} />
                            </li>
                          ))}
                        </ul>
                        <ul className="santos-baixo">
                          {s.cartoes.slice(4, 7).map((n) => (
                            <li key={n.id}>
                              <Card n={n} modal={false} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <ul className="mundo-lado">
                        {s.cartoes.slice(1).map((n) => (
                          <li key={n.id}>
                            <Card n={n} modal={false} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              ) : s.carrossel ? (
                <NoticiasCarrossel
                  id={s.id}
                  eyebrow={s.eyebrow}
                  titulo={s.titulo}
                  site={s.site}
                  rotuloSite={s.rotuloSite}
                  cartoes={s.cartoes}
                />
              ) : (
                <>
                  <div className="sec-head">
                    <div>
                      <span className="eyebrow">{s.eyebrow}</span>
                      <h2 id={`${s.id}-titulo`}>{s.titulo}</h2>
                    </div>
                    {s.site && (
                      <a className="more" href={s.site} {...(s.site.startsWith("/") ? {} : { target: "_blank", rel: "noopener" })}>
                        {s.rotuloSite}
                      </a>
                    )}
                  </div>
                  <NoticiasSP cartoes={s.cartoes} />
                </>
              )}
            </div>
          </section>
          {s.id === lojaDepoisDe && <LojaCapa />}
        </Fragment>
      ))}

      {vistas.length === 0 && (
        <section className="sec">
          <div className="max-w-site">
            <p className="news-vazio">
              As notícias não carregaram agora. Elas são atualizadas a cada
              poucos minutos: tente de novo daqui a pouco.
            </p>
          </div>
        </section>
      )}
    </main>
  );
}
