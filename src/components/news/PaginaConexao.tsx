import Link from "next/link";
import { Fragment } from "react";
import { LojaCapa } from "@/components/home/LojaCapa";
import { type CartaoSP, NoticiasSP } from "@/components/home/NoticiasSP";
import { NewsUpdates } from "@/components/news/NewsUpdates";
import { NoticiasCarrossel } from "@/components/news/NoticiasCarrossel";
import { PaginaHero } from "@/components/PaginaHero";
import { HojeFaixa } from "@/components/home/HojeFaixa";
import { InfoBar } from "@/components/InfoBar";
import { getLiturgia, liturgicalColor } from "@/lib/liturgia";
import { cacheLife } from "next/cache";
import { datasDoEvento, diaSP } from "@/lib/data-evento";
import { type Article, articleHref, getAllNews } from "@/lib/news";
import { getPageMeta } from "@/lib/page-meta";
import "../../app/home.css";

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
  site: string;
  rotuloSite: string;
  /** Seção em foco: duas linhas de cards em vez de uma. */
  foco?: boolean;
  /** Uma linha de 4 cards em carrossel, com setas para as outras matérias. */
  carrossel?: boolean;
  /** Fontes que aparecem antes das outras na seção, mesmo sendo mais antigas. */
  primeiro?: string[];
  /** Tira da seção as matérias de eventos cuja data (lida no texto) já passou. */
  semEventosPassados?: boolean;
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
  return resolvidas.filter(
    (a) => a.image && (usos.get(`${a.source}|${a.image}`) ?? 0) < 2,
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

function Card({ n, destaque }: { n: CartaoSP; destaque?: boolean }) {
  return (
    <Link
      className={`n-card${destaque ? " destaque" : ""}`}
      href={n.href}
      {...(n.externo ? { target: "_blank", rel: "noopener" } : {})}
    >
      <div className={`n-cover ${n.f} foto`}>
        <img
          src={n.image ?? ""}
          alt=""
          loading={destaque ? "eager" : "lazy"}
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="n-body">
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
 * Página de notícias de uma Conexão (São Paulo, Santos): destaques do dia e uma linha de cards por fonte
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
}) {
  const [news, hoje, lit] = await Promise.all([getAllNews(), hojeEmSP(), getLiturgia().catch(() => null)]);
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
          .slice(0, CANDIDATAS);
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
  const manchete = preferida ?? primeiras[0] ?? null;
  const resto = [...porFonte.values()]
    .flat()
    .sort((a, b) => b.date.localeCompare(a.date));
  const lado = [
    ...primeiras.filter((a) => a !== manchete),
    ...resto.filter((a) => a !== manchete && !primeiras.includes(a)),
  ].slice(0, LADO);
  const usadas = new Set(
    [manchete, ...lado]
      .filter((a): a is Article => Boolean(a))
      .map((a) => a.id),
  );

  const secoes = SECOES.map((s) => ({
    ...s,
    cartoes: (porFonte.get(s.id) ?? [])
      .filter((a) => !usadas.has(a.id))
      .slice(0, s.carrossel ? 12 : s.foco ? 8 : 4)
      .map(cartao),
  })).filter((s) => s.cartoes.length > 0);

  const vistas = [...porFonte.values()].flat();

  return (
    <main className="nd-home pt-0">
      <NewsUpdates
        knownIds={vistas.map((a) => a.id)}
        since={resto[0]?.date}
        fontes={FONTES}
      />
      <PaginaHero selo={selo} titulo="Notícias" intro={intro} />
      {/* Como na página inicial: os cards de hoje sobre o banner e a barra de tempo, câmbio e trânsito */}
      <HojeFaixa liturgia={lit?.liturgia ?? null} cor={cor.label} hex={cor.hex} />
      <div className="nd-infobar">
        <InfoBar pedirLocalizacao liturgyLabel={lit ? `${lit.liturgia}, cor litúrgica ${cor.label}` : "Tempo litúrgico"} />
      </div>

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
            className="sec sec-conexao sec-fonte"
            id={s.id}
            aria-labelledby={`${s.id}-titulo`}
          >
            <div className="max-w-site">
              {s.carrossel ? (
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
                    <a
                      className="more"
                      href={s.site}
                      target="_blank"
                      rel="noopener"
                    >
                      {s.rotuloSite}
                    </a>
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
