import Link from "next/link";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { BibliaInicio } from "@/components/biblia/leitor/BibliaInicio";
import { AtalhosEvangelhos, DestaqueNT } from "@/components/biblia/leitor/DestaqueNT";
import { Estante } from "@/components/biblia/leitor/Estante";
import { VerseOfDay } from "@/components/biblia/VerseOfDay";
import { FormacaoAbas } from "@/components/formacao/FormacaoAbas";
import { CatequeseRecursos, Sacramentos } from "@/components/formacao/catequese/CatequeseTopo";
import { SalaCatequese } from "@/components/formacao/catequese/SalaCatequese";
import { Devocionario } from "@/components/formacao/devocionario/Devocionario";
import { FormacaoMusicos } from "@/components/formacao/musicos/FormacaoMusicos";
import { EntenderAFe, type ProgramaFe } from "@/components/formacao/podcasts/EntenderAFe";
import { EspacoLiturgico } from "@/components/liturgico/EspacoLiturgico";
import { DiocesesDestaque } from "@/components/missas/DiocesesDestaque";
import { NovenasDoCalendario } from "@/components/missas/NovenasDoCalendario";
import { Busca } from "@/components/musicas/Busca";
import { PaginaHero } from "@/components/PaginaHero";
import { TercoDigital } from "@/components/terco/TercoDigital";
import { EpisodeRow } from "@/components/podcasts/EpisodeCard";
import { articleHref, getAllNews } from "@/lib/news";
import { getAgendaSantos } from "@/lib/agenda-santos";
import { montarDiocese, PADRAO } from "@/lib/dioceses-destaque";
import { FORMACAO, getLatestEpisodes, getPodcast, PODCASTS } from "@/lib/podcasts";
import "../../app/home.css";


const ICONES = {
  liturgia: "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4M12 13v5M9.5 15.5h5",
  biblia: "M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11M11.5 7v6M9 9.5h5",
  missas: "M7 3h10c0 4-2 7-5 7S7 7 7 3ZM12 10v8M8 21h8M10 18h4",
  catequese: "M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5c-3-.5-6 0-8 1.5ZM12 6v14.5",
  podcasts: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3",
  musico: "M9 18V6l11-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
};

const CATEQUESE = /catequ|catecismo|crisma|primeira eucaristia|catecúmen|iniciação cristã|iniciação à vida cristã/i;
const NOVENA = /\bnovenas?\b/i;
const WHATSAPP_RADIO = "https://wa.me/5511961605164";

function Cabecalho({ id, eyebrow, titulo, texto }: { id: string; eyebrow: string; titulo: string; texto: string }) {
  return (
    <div className="mp-cab">
      <span className="eyebrow">{eyebrow}</span>
      <h2 id={id}>{titulo}</h2>
      <p className="lead">{texto}</p>
    </div>
  );
}

function Titulo({ id, eyebrow, children }: { id: string; eyebrow: string; children: React.ReactNode }) {
  return (
    <>
      <span className="eyebrow">{eyebrow}</span>
      <div className="section-title evp-titulo">
        <h2 id={id}>{children}</h2>
        <OuvirSecao />
      </div>
    </>
  );
}

function ConviteNovena() {
  return (
    <li>
      <a href={`${WHATSAPP_RADIO}?text=${encodeURIComponent("Olá! Quero divulgar a novena da minha paróquia no portal Conexão Católica.")}`} target="_blank" rel="noopener" className="mi-novena mi-novena-convite">
        <span className="mi-novena-titulo">Sua paróquia vai fazer uma novena?</span>
        <span className="mi-novena-quando">Mande o nome, as datas e os horários pelo WhatsApp da rádio que a gente divulga aqui.</span>
        <span className="mi-novena-cta">Divulgar a novena</span>
      </a>
    </li>
  );
}

/** Formação: todas as áreas (antes nos submenus) numa só página, cada seção em duas colunas. */
/** Endereço de cada aba da Formação (cada um abre a página com aquela aba aberta). */
export const ROTAS_FORMACAO = {
  "liturgia-do-dia": "/liturgiadiaria",
  biblia: "/bibliacatolica",
  missas: "/missascatedrais",
  catequese: "/catequese",
  podcasts: "/podcasts",
  "formacao-musicos": "/formacaomusicos",
} as const;
export type AbaId = keyof typeof ROTAS_FORMACAO;

/** Página Formação. Em /formacao abre na primeira aba; nos endereços de ROTAS_FORMACAO, na aba daquele endereço. */
export async function PaginaFormacao({ aba }: { aba?: AbaId } = {}) {
  const [news, episodios, agenda, [saoMiguel, santos], programas] = await Promise.all([
    getAllNews(),
    getLatestEpisodes(),
    getAgendaSantos(),
    Promise.all(PADRAO.map((id) => montarDiocese(id, null))),
    Promise.all(FORMACAO.map((s) => getPodcast(s, s.doComeco ? 400 : 6))),
  ]);

  const quando = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "short", timeZone: "America/Sao_Paulo" }).replace(".", "");
  const formacao: ProgramaFe[] = FORMACAO.map((s, i) => {
    const pod = programas[i];
    const lista = s.doComeco ? [...pod.episodes].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6) : pod.episodes.slice(0, 6);
    return {
      slug: s.slug,
      nome: s.name,
      autor: s.author,
      tema: s.tema,
      porque: s.porque,
      descricao: pod.description,
      capa: lista[0]?.artwork || s.artwork,
      episodios: lista.map((e) => ({ id: e.id, titulo: e.title, resumo: e.summary, audio: e.audio, data: quando(e.date), duracao: e.duration, capa: e.artwork })),
    };
  });

  const noticiasCatequese = news.filter((a) => CATEQUESE.test(`${a.title} ${a.summary}`)).slice(0, 3);
  const novenas = agenda
    .filter((e) => NOVENA.test(e.titulo))
    .slice(0, 3)
    .map((e) => {
      const d = new Date(`${e.inicio}T12:00:00`);
      const fim = e.fim ? new Date(`${e.fim}T12:00:00`) : null;
      return {
        titulo: e.titulo,
        onde: "Diocese de Santos",
        quando: `${d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}${fim ? ` a ${fim.toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}` : ""}`,
        link: e.link,
      };
    });

  return (
    <main className="nd-home rd-pagina mp-pagina fm-pagina pt-0">
      <PaginaHero
        selo="Conexão Católica"
        titulo="Formação"
        intro="Para rezar, estudar e servir: a liturgia de cada dia, a Bíblia, as missas, a catequese, as pastorais, os podcasts e os cantos da missa, tudo nesta página."
      />

      <FormacaoAbas
        inicial={aba}
        abas={[
          {
            id: "liturgia-do-dia",
            rota: ROTAS_FORMACAO["liturgia-do-dia"],
            rotulo: "Liturgia diária",
            descricao: "As leituras, o santo do dia, o terço e as orações",
            d: ICONES.liturgia,
            ancoras: ["liturgia-do-dia", "devocionario"],
            conteudo: <EspacoLiturgico soLeituras />,
            depois: <Devocionario />,
          },
          {
            id: "biblia",
            rota: ROTAS_FORMACAO["biblia"],
            link: "/biblia/app",
            rotulo: "Bíblia",
            descricao: "Os 73 livros para ler, ouvir e compartilhar",
            d: ICONES.biblia,
            ancoras: ["biblia", "novo-testamento"],
            conteudo: (
              <section className="sec scroll-mt-28" id="biblia" aria-labelledby="fm-biblia-t">
                <div className="max-w-site">
                  <div className="rd-duas fm-duas">
                    <div className="rd-col-txt">
                      <Titulo id="fm-biblia-t" eyebrow="Palavra de Deus">
                        Bíblia Sagrada
                      </Titulo>
                      <p className="lead">
                        Os 73 livros da Bíblia católica, na tradução Ave-Maria, num leitor feito para ler com calma: letra de livro, fundo claro, sépia ou noite, leitura em voz alta e versículos para compartilhar. O
                        portal lembra onde você parou.
                      </p>
                      <BibliaInicio />
                    </div>
                    <div className="bl-lado">
                      <VerseOfDay tone="dark" modal />
                      <p className="fm-nota">Texto bíblico: tradução Ave-Maria, a partir do projeto aberto bibliaAveMariaJSON.</p>
                    </div>
                  </div>
                  <div className="bl-testamento">
                    <div className="bl-testamento-cab">
                      <span className="eyebrow">46 livros</span>
                      <h3>Antigo Testamento</h3>
                      <p>A aliança de Deus com o seu povo, da criação aos profetas que anunciam o Messias.</p>
                    </div>
                    <Estante testamento="AT" />
                  </div>
                </div>
              </section>
            ),
            depois: (
              <section className="sec bl-nt" id="novo-testamento" aria-labelledby="fm-nt-t">
                <div className="max-w-site">
                  <div className="rd-duas fm-duas">
                    <div className="rd-col-txt">
                      <Titulo id="fm-nt-t" eyebrow="27 livros">
                        Novo Testamento
                      </Titulo>
                      <p className="lead">
                        A Boa-Nova de Jesus Cristo: os quatro Evangelhos, os Atos dos Apóstolos, as cartas às primeiras comunidades e o Apocalipse. Toque num livro e ele abre aqui mesmo, numa janela de leitura.
                      </p>
                      <AtalhosEvangelhos />
                    </div>
                    <div className="bl-lado">
                      <DestaqueNT />
                    </div>
                  </div>
                  <div className="bl-testamento">
                    <Estante testamento="NT" />
                  </div>
                </div>
              </section>
            ),
          },
          {
            id: "missas",
            rota: ROTAS_FORMACAO["missas"],
            rotulo: "Missas",
            descricao: "Catedrais de São Miguel e de Santos e novenas",
            d: ICONES.missas,
            ancoras: ["missas", "missas-santos"],
            conteudo: (
              <section className="sec scroll-mt-28" id="missas" aria-labelledby="fm-missas-t">
                <div className="max-w-site">
                  <div className="rd-duas fm-duas">
                    <div className="rd-col-txt">
                      <Titulo id="fm-missas-t" eyebrow="Diocese de São Miguel Paulista">
                        Missas na Catedral
                      </Titulo>
                      <p className="lead">Horários das missas e confissões na Catedral de São Miguel Arcanjo, sede da Diocese de São Miguel Paulista, e as novenas do mês.</p>
                      <h3 className="fm-sub">Novenas</h3>
                      <ul className="mi-novenas fm-novenas">
                        <NovenasDoCalendario quantas={3} />
                        <ConviteNovena />
                      </ul>
                    </div>
                    <div className="fm-col">{saoMiguel && <DiocesesDestaque fixa inicial={[saoMiguel]} />}</div>
                  </div>
                </div>
              </section>
            ),
            depois: santos && (
              <section className="sec" id="missas-santos" aria-labelledby="fm-missas-santos-t">
                <div className="max-w-site">
                  <div className="rd-duas fm-duas">
                    <div className="rd-col-txt">
                      <Titulo id="fm-missas-santos-t" eyebrow="Diocese de Santos">
                        Missas na Catedral de Santos
                      </Titulo>
                      <p className="lead">Horários das missas na Catedral Nossa Senhora do Rosário, sede da Diocese de Santos, e as novenas da agenda diocesana.</p>
                      <h3 className="fm-sub">Novenas na Diocese de Santos</h3>
                      <ul className="mi-novenas fm-novenas">
                        {novenas.map((n) => (
                          <li key={n.titulo + n.quando}>
                            <a href={n.link} target="_blank" rel="noopener" className="mi-novena">
                              <span className="mi-novena-selo">Novena</span>
                              <span className="mi-novena-titulo">{n.titulo}</span>
                              <span className="mi-novena-quando">{n.quando}</span>
                              <span className="mi-novena-onde">{n.onde}</span>
                            </a>
                          </li>
                        ))}
                        {novenas.length < 2 && (
                          <li>
                            <a href="https://diocesedesantos.org.br/agenda" target="_blank" rel="noopener" className="mi-novena mi-novena-convite">
                              <span className="mi-novena-titulo">Agenda da Diocese de Santos</span>
                              <span className="mi-novena-quando">Novenas, festas dos padroeiros e celebrações nas paróquias da Baixada Santista.</span>
                              <span className="mi-novena-cta">Ver a agenda</span>
                            </a>
                          </li>
                        )}
                        <ConviteNovena />
                      </ul>
                    </div>
                    <div className="fm-col">
                      <DiocesesDestaque fixa inicial={[santos]} />
                    </div>
                  </div>
                </div>
              </section>
            ),
          },
          {
            id: "catequese",
            rota: ROTAS_FORMACAO["catequese"],
            rotulo: "Catequese",
            descricao: "Sacramentos, Catecismo e a sala de catequese",
            d: ICONES.catequese,
            ancoras: ["catequese", "sala-catequese", "terco-catequese"],
            conteudo: (
              <section className="sec scroll-mt-28" id="catequese" aria-labelledby="fm-catequese-t">
                <div className="max-w-site rd-duas fm-duas">
                  <div className="rd-col-txt">
                    <Titulo id="fm-catequese-t" eyebrow="Catequese">
                      Formação na fé
                    </Titulo>
                    <p className="lead">Para todas as idades: os sete sacramentos, o Catecismo da Igreja Católica e a Palavra de Deus. Toque em um sacramento para ver como se preparar.</p>
                    <CatequeseRecursos
                      noticias={noticiasCatequese.map((a) => ({
                        id: a.id,
                        titulo: a.title,
                        resumo: a.summary.length > 420 ? `${a.summary.slice(0, 420).trimEnd()}…` : a.summary,
                        fonte: a.source,
                        link: articleHref(a),
                        imagem: a.image,
                        data: new Date(a.date).toLocaleDateString("pt-BR", { day: "numeric", month: "short", timeZone: "America/Sao_Paulo" }).replace(".", ""),
                      }))}
                    />
                  </div>
                  <Sacramentos />
                </div>
              </section>
            ),
            depois: (
              <>
                <SalaCatequese />
                <section className="sec scroll-mt-28" id="terco-catequese" aria-labelledby="fm-terco-cat-t">
                  <div className="max-w-site">
                    <div className="sec-head">
                      <div>
                        <Titulo id="fm-terco-cat-t" eyebrow="Rezar juntos">
                          Terço digital
                        </Titulo>
                        <p className="lead">Para rezar com a turma da catequese ou em família: o terço conta por conta, com a voz guiando, em dupla ou em silêncio.</p>
                      </div>
                    </div>
                    <TercoDigital id="terco-catequese-digital" />
                  </div>
                </section>
              </>
            ),
          },
          {
            id: "podcasts",
            rota: ROTAS_FORMACAO["podcasts"],
            rotulo: "Podcasts",
            descricao: "Pregações, terço e meditações para ouvir",
            d: ICONES.podcasts,
            ancoras: ["podcasts", "entender-a-fe"],
            conteudo: (
              <section className="sec scroll-mt-28" id="podcasts" aria-labelledby="fm-podcasts-t">
                <div className="max-w-site rd-duas fm-duas">
                  <div className="rd-col-txt">
                    <Titulo id="fm-podcasts-t" eyebrow="Podcasts">
                      Para ouvir quando quiser
                    </Titulo>
                    <p className="lead">Pregações, meditações, terço e catequese. Aperte o play e continue navegando: o episódio não para.</p>
                    <h3 className="fm-sub">Episódios novos</h3>
                    <ul className="fm-episodios">
                      {episodios.slice(0, 4).map((e) => (
                        <EpisodeRow key={e.id} episode={e} />
                      ))}
                    </ul>
                  </div>
                  <ul className="fm-pods">
                    {PODCASTS.map((p) => (
                      <li key={p.slug}>
                        <Link href={`/podcasts/${p.slug}`} className="card-link group block">
                          <img src={p.artwork} alt={`Capa do podcast ${p.name}`} loading="lazy" className="aspect-square w-full rounded-xl object-cover" />
                          <h3>{p.name}</h3>
                          <p>{p.author}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            ),
            depois: <EntenderAFe programas={formacao} />,
          },
          {
            id: "formacao-musicos",
            rota: ROTAS_FORMACAO["formacao-musicos"],
            rotulo: "Espaço do Músico",
            descricao: "Formação litúrgica para músicos",
            d: ICONES.musico,
            ancoras: ["formacao-musicos", "buscar"],
            conteudo: <FormacaoMusicos />,
            depois: (
              <section className="sec sec-alt scroll-mt-28" id="buscar" aria-labelledby="busca-t">
                <div className="max-w-site">
                  <Busca cabecalho={<Cabecalho id="busca-t" eyebrow="Biblioteca" titulo="Buscar música" texto="Mais de 5 mil cantos com letra e cifra. Busque pelo nome ou filtre pelo momento da missa." />} />
                </div>
              </section>
            ),
          },
        ]}
      />
    </main>
  );
}
