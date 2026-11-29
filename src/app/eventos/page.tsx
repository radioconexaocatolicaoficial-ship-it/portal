import type { Metadata } from "next";
import { metaDe } from "@/lib/seo-paginas";
import Link from "next/link";
import { Kicker } from "@/components/news/Cards";
import { TimeAgo } from "@/components/TimeAgo";
import { ContagemCaminhada } from "@/components/caminhada/Caminhada2027";
import { type Article, articleHref, getEvents, fotoAlt } from "@/lib/news";
import { eventosSantosPagina, proximosEventosSP } from "@/lib/eventos-sp";
import { GradeEventos } from "@/components/eventos/GradeEventos";
import { GradeRotativa } from "@/components/eventos/GradeRotativa";
import { SITE } from "@/lib/site";
import { PaginaHero } from "@/components/PaginaHero";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { BuscaEventos } from "@/components/eventos/BuscaEventos";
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

function EventCard({ a, destaque = false }: { a: Article; destaque?: boolean }) {
  return (
    <Link
      href={articleHref(a)}
      className={`card-link group flex flex-col overflow-hidden rounded-xl border border-[var(--linha)] bg-[var(--papel)] ${destaque ? "evp-destaque" : ""}`}
    >
      {a.image ? (
        <ImagemCard src={a.image} alt={fotoAlt(a)} className="evp-capa aspect-[16/9] w-full" />
      ) : (
        /* Sem foto: faixa com a data, em vez de um bloco vazio */
        <div className="event-date evp-capa" aria-hidden="true">
          <span className="headline text-4xl font-extrabold leading-none">{new Date(a.date).toLocaleDateString("pt-BR", { day: "2-digit", timeZone: "America/Sao_Paulo" })}</span>
          <span className="text-sm font-semibold">{new Date(a.date).toLocaleDateString("pt-BR", { month: "long", timeZone: "America/Sao_Paulo" })}</span>
        </div>
      )}
      <div className="flex flex-1 flex-col p-4">
        <Kicker article={a} />
        <h3 className={`headline mt-1.5 font-bold leading-tight text-[var(--tinta)] ${destaque ? "text-[1.4rem]" : "text-[1.05rem]"}`}>{a.title}</h3>
        {a.summary && <p className={`mt-1 text-sm text-[var(--tinta-2)] ${destaque ? "line-clamp-3" : "line-clamp-2"}`}>{a.summary}</p>}
        <p className="mt-auto pt-3 text-xs text-[var(--tinta-3)]">
          Divulgado <TimeAgo iso={a.date} />, por {a.source}
        </p>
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

      <section id="conexao-sao-paulo" className="sec sec-alt scroll-mt-28" aria-labelledby="conexao-sao-paulo-t">
        <GradeEventos
          eventos={eventosSP}
          esquerda={
            <>
              <span className="eyebrow">Diocese de São Miguel Paulista</span>
              <div className="section-title evp-titulo">
                <h2 id="conexao-sao-paulo-t">Eventos em São Paulo</h2>
                <OuvirSecao />
              </div>
              <p className="evp-subtitulo">Conexão São Paulo</p>
              <p className="lead">
                Os próximos encontros, missas e celebrações divulgados pela Diocese de São Miguel Paulista, pela Rádio Conexão Católica e pelo
                Padre PH.
              </p>
              <article className="rd-contagem rd-contagem-card evp-caminhada" aria-labelledby="evp-caminhada-t">
                <span className="evp-caminhada-tag">Evento em destaque</span>
                <img src="/banners/caminhada-logo.webp" alt="" width={160} height={160} />
                <p className="rd-contagem-edicao">43ª edição</p>
                <h3 id="evp-caminhada-t" className="rd-contagem-titulo">Caminhada da Ressurreição</h3>
                <p className="rd-contagem-data">Sábado de Aleluia, 27 de março de 2027, às 23h</p>
                <p className="evp-caminhada-txt">
                  Da Basílica de Nossa Senhora da Penha à Capela de São Miguel Arcanjo, a Capela dos Índios: 13 km de caminhada na madrugada,
                  com bandas católicas, até a Missa do amanhecer.
                </p>
                <p className="rd-contagem-faltam">Faltam</p>
                <ContagemCaminhada />
                <div className="rd-contagem-ctas">
                  <a className="btn btn-gold" href="https://www.caminhadadaressurreicao.com/" target="_blank" rel="noopener">Site da Caminhada</a>
                  <a className="btn btn-glass" href="https://www.instagram.com/caminhadadaressurreicao/" target="_blank" rel="noopener">Instagram</a>
                </div>
              </article>
            </>
          }
        >
          <Convite />
        </GradeEventos>
      </section>

      <section id="conexao-santos" className="sec scroll-mt-28" aria-labelledby="conexao-santos-t">
        <GradeEventos
          eventos={eventosSantos}
          destaque
          esquerda={
            <>
              <span className="eyebrow">Diocese de Santos · Baixada Santista</span>
              <div className="section-title evp-titulo">
                <h2 id="conexao-santos-t">Conexão Santos</h2>
                <OuvirSecao />
              </div>
              <p className="lead">
                Os próximos eventos da Igreja na Baixada Santista: missas, festas de padroeiros e celebrações da agenda da Diocese de Santos e
                do Instagram oficial da diocese.
              </p>
              <p className="evp-meta">
                <b>{santos.proximos.length}</b> {santos.proximos.length === 1 ? "próximo evento" : "próximos eventos"}
                <a href="https://diocesedesantos.org.br/eventos" target="_blank" rel="noopener">Agenda da diocese</a>
                <a href="https://www.instagram.com/diocesedesantossp/" target="_blank" rel="noopener">@diocesedesantossp</a>
              </p>
              {santos.proximos.length < 5 && santos.recentes.length > 0 && (
                <p className="evp-subtitulo">{santos.proximos.length === 0 ? "Sem eventos futuros divulgados agora: veja os mais recentes da diocese." : "E os mais recentes da diocese."}</p>
              )}
              {eventosSantos.length === 0 && (
                <div className="evp-vazio evp-destaque">
                  <p>Nenhum evento na agenda da Diocese de Santos agora. Assim que a diocese divulgar os próximos, eles aparecem aqui.</p>
                </div>
              )}
            </>
          }
        >
          <Convite />
        </GradeEventos>
      </section>

      {REGIONS.map((r) => {
        const list = events.filter((a) => regionOf(a) === r.tag);
        const [principal, ...demais] = list;
        return (
          <section key={r.id} id={r.id} className="sec sec-alt scroll-mt-28" aria-labelledby={`${r.id}-t`}>
            <div className="max-w-site rd-duas evp-duas">
              <div className="rd-col-txt">
                <span className="eyebrow">{r.eyebrow}</span>
                <div className="section-title evp-titulo">
                  <h2 id={`${r.id}-t`}>{r.label}</h2>
                  <OuvirSecao />
                </div>
                <p className="lead">{r.texto}</p>
                <p className="evp-meta">
                  <b>{list.length}</b> {list.length === 1 ? "evento divulgado" : "eventos divulgados"} agora
                  <Link href={r.link.href}>{r.link.label}</Link>
                </p>
                {principal && <EventCard a={principal} destaque />}
              </div>
              {demais.length > 0 ? (
                <GradeRotativa itens={demais.map((a) => <EventCard key={a.id} a={a} />)} completar={<Convite />} />
              ) : (
                <div className="evp-vazio">
                  <p>{list.length === 0 ? "Nenhum evento divulgado nesta região agora." : "Por enquanto, este é o único evento divulgado nesta região."}</p>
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
