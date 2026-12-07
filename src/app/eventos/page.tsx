import type { Metadata } from "next";
import { metaDe } from "@/lib/seo-paginas";
import Link from "next/link";
import { TimeAgo } from "@/components/TimeAgo";
import { ContagemCaminhada } from "@/components/caminhada/Caminhada2027";
import { type Article, articleHref, getEvents, fotoAlt } from "@/lib/news";
import { eventosSantosPagina, proximosEventosSP } from "@/lib/eventos-sp";
import { GradeEventos } from "@/components/eventos/GradeEventos";
import { SITE } from "@/lib/site";
import { PaginaHero } from "@/components/PaginaHero";
import { BuscaEventos } from "@/components/eventos/BuscaEventos";
import { ColunaBiblia } from "@/components/home/ColunaBiblia";
import { CardTerco } from "@/components/home/CardTerco";
import "../home.css";
import { ImagemCard } from "@/components/ImagemCard";

export const metadata: Metadata = metaDe("/eventos");

/** `tag` é a editoria usada nas matérias; `id` é a âncora da seção. */
const REGIONS = [
  {
    id: "brasil-e-mundo",
    tag: "outros",
    label: "Brasil e mundo",
    eyebrow: "Canção Nova · RCC Brasil · Vatican News",
    texto: "Romarias, congressos, encontros de jovens e grandes celebrações da Igreja no Brasil e no mundo.",
    link: { href: "/noticias", label: "Todas as notícias" },
  },
];

const PASSOS = [
  { t: "Data e horário", d: "Quando começa e, se for mais de um dia, quando termina." },
  { t: "Local", d: "Paróquia ou espaço, com endereço e cidade." },
  { t: "Cartaz ou foto", d: "A arte do evento, para ilustrar a divulgação." },
];

function regionOf(a: Article) {
  if (a.tags.includes("litoral")) return "litoral";
  if (a.tags.includes("sao-paulo")) return "sao-paulo";
  return "outros";
}

function Convite() {
  return (
    <a href="#divulgue" className="evp-convite">
      <b>Sua paróquia também tem um evento?</b>
      <span>Mande pelo WhatsApp e a rádio divulga na programação e aqui na agenda.</span>
      <i className="btn btn-gold">Divulgar meu evento</i>
    </a>
  );
}

/** Card no formato da página inicial (Conexão Brasil e Mundo): foto, título e 2 linhas de descrição. */
function EventCard({ a, destaque = false }: { a: Article; destaque?: boolean }) {
  return (
    <Link href={articleHref(a)} className={`n-card${destaque ? " destaque" : ""}`}>
      <div className={`n-cover${a.image ? " foto" : ""}`}>
        {a.image ? (
          <ImagemCard src={a.image} alt={fotoAlt(a)} loading={destaque ? "eager" : "lazy"} />
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4" />
          </svg>
        )}
      </div>
      <div className="n-body">
        <h3>{a.title}</h3>
        {a.summary && <p>{a.summary}</p>}
        <time>
          {a.source} · <TimeAgo iso={a.date} />
        </time>
      </div>
    </Link>
  );
}

export default async function EventosPage() {
  const [events, eventosSP, santos] = await Promise.all([getEvents(), proximosEventosSP(), eventosSantosPagina()]);
  // Os próximos primeiro; faltando, os mais recentes do site e do Instagram da diocese (a seção nunca fica vazia).
  const eventosSantos = [...santos.proximos, ...santos.recentes].slice(0, 5);
  return (
    <main className="nd-home rd-pagina evp-pagina pt-0">
      <PaginaHero
        selo="Agenda"
        titulo="Eventos católicos"
        intro="Retiros, encontros, festas, romarias e celebrações divulgados pela Canção Nova São Paulo, RCC Brasil, Vatican News e pelas dioceses de São Miguel Paulista e de Santos."
      />

      <section className="sec evp-sec-busca" aria-labelledby="busca-ev-t">
        <div className="max-w-site">
          <BuscaEventos
            acoes={
              <>
                <a href="#conexao-sao-paulo" className="btn btn-soft">Conexão São Paulo</a>
                <a href="#conexao-santos" className="btn btn-soft">Conexão Santos</a>
                {REGIONS.map((r) => (
                  <a key={r.id} href={`#${r.id}`} className="btn btn-soft">{r.label}</a>
                ))}
                <a href="#divulgue" className="btn btn-gold">Divulgue seu evento</a>
              </>
            }
            eventos={events.map((a) => ({
              id: a.id,
              href: articleHref(a),
              titulo: a.title,
              resumo: a.summary,
              texto: a.body.join(" ").slice(0, 1500),
              imagem: a.image,
              data: a.date,
              fonte: a.source,
              tags: a.tags,
            }))}
          />
        </div>
      </section>

      <section id="conexao-sao-paulo" className="sec sec-conexao scroll-mt-28" aria-labelledby="conexao-sao-paulo-t">
        <GradeEventos
          eventos={eventosSP}
          limite={6}
          extras={[<ColunaBiblia key="biblia" />, <CardTerco key="terco" />]}
          cabecalho={
            <>
              <div>
                <span className="eyebrow">Diocese de São Miguel Paulista</span>
                <h2 id="conexao-sao-paulo-t">Conexão São Paulo</h2>
              </div>
              <a className="more" href="#divulgue">Divulgue seu evento</a>
            </>
          }
          lateral={
            <article className="rd-contagem rd-contagem-card evp-caminhada" aria-labelledby="evp-caminhada-t">
              <span className="evp-caminhada-tag">Evento em destaque</span>
              <img src="/banners/caminhada-logo.webp" alt="" width={160} height={160} />
              <p className="rd-contagem-edicao">43ª edição</p>
              <h3 id="evp-caminhada-t" className="rd-contagem-titulo">Caminhada da Ressurreição</h3>
              <p className="rd-contagem-data">Sábado de Aleluia, 27 de março de 2027, às 23h</p>
              <p className="rd-contagem-faltam">Faltam</p>
              <ContagemCaminhada />
              <div className="rd-contagem-ctas">
                <a className="btn btn-gold" href="https://www.caminhadadaressurreicao.com/" target="_blank" rel="noopener">Site da Caminhada</a>
                <a className="btn btn-glass" href="https://www.instagram.com/caminhadadaressurreicao/" target="_blank" rel="noopener">Instagram</a>
              </div>
            </article>
          }
        >
          {eventosSP.length === 0 && <Convite />}
        </GradeEventos>
      </section>

      <section id="conexao-santos" className="sec sec-conexao scroll-mt-28" aria-labelledby="conexao-santos-t">
        <GradeEventos
          eventos={eventosSantos}
          limite={4}
          cabecalho={
            <>
              <div>
                <span className="eyebrow">Diocese de Santos · Baixada Santista</span>
                <h2 id="conexao-santos-t">Conexão Litoral</h2>
              </div>
              <a className="more" href="https://diocesedesantos.org.br/eventos" target="_blank" rel="noopener">Agenda da diocese</a>
            </>
          }
        >
          {eventosSantos.length === 0 && (
            <div className="evp-vazio">
              <p>Nenhum evento na agenda da Diocese de Santos agora. Assim que a diocese divulgar os próximos, eles aparecem aqui.</p>
            </div>
          )}
        </GradeEventos>
      </section>

      {REGIONS.map((r) => {
        const list = events.filter((a) => regionOf(a) === r.tag);
        const [principal, ...demais] = list;
        return (
          <section key={r.id} id={r.id} className="sec sec-mundo scroll-mt-28" aria-labelledby={`${r.id}-t`}>
            <div className="max-w-site">
              <div className="sec-head">
                <div>
                  <span className="eyebrow">{r.eyebrow}</span>
                  <h2 id={`${r.id}-t`}>{r.label}</h2>
                </div>
                <Link className="more" href={r.link.href}>{r.link.label}</Link>
              </div>
              {principal ? (
                <div className="news-mundo">
                  <div className="mundo-destaque">
                    <EventCard a={principal} destaque />
                  </div>
                  <ul className="mundo-lado">
                    {demais.slice(0, 6).map((a) => (
                      <li key={a.id}>
                        <EventCard a={a} />
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="evp-vazio">
                  <p>Nenhum evento divulgado nesta região agora.</p>
                  <a href="#divulgue" className="btn btn-soft">Divulgue o evento da sua paróquia</a>
                </div>
              )}
            </div>
          </section>
        );
      })}

      <section id="divulgue" className="sec scroll-mt-28" aria-labelledby="divulgue-t">
        <div className="max-w-site rd-duas evp-duas">
          <div className="rd-col-txt">
            <span className="eyebrow">Divulgue na rádio e no portal</span>
            <h2 id="divulgue-t">Sua paróquia tem um evento?</h2>
            <p className="lead">
              Envie pelo WhatsApp e a equipe da Rádio Conexão Católica divulga na programação, no Conexão São Paulo, no Conexão Santos e aqui
              na agenda do portal.
            </p>
            <ol className="evp-passos">
              {PASSOS.map((p, n) => (
                <li key={p.t}>
                  <span>{n + 1}</span>
                  <div>
                    <b>{p.t}</b>
                    <p>{p.d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="evp-cta">
              <a href={SITE.whatsapp} className="btn btn-gold">Enviar pelo WhatsApp</a>
              <span>{SITE.whatsappLabel}</span>
            </div>
          </div>
          <figure className="rd-equipe evp-equipe">
            <img
              src="/radio/equipe.webp"
              alt="Aurélio Batista, Roberto Pires e Vanessa Castelão, da Rádio Conexão Católica"
              width={1024}
              height={853}
              loading="lazy"
            />
            <figcaption>
              <span><b>Aurélio Batista</b>sócio e jornalista</span>
              <span><b>Roberto Pires</b>CEO da rádio</span>
              <span><b>Vanessa Castelão</b>jornalista · Conexão Santos</span>
            </figcaption>
          </figure>
        </div>
      </section>
    </main>
  );
}
