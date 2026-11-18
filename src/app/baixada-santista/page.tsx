import type { Metadata } from "next";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { type Clerigo, type Paroquia, Padres, Paroquias, SubMenuBaixada } from "@/components/baixada/BaixadaSantista";
import { ConteudoBaixada } from "@/components/baixada/ConteudoBaixada";
import { TopCard } from "@/components/news/Cards";
import { RadioAoVivo } from "@/components/radio/RadioAoVivo";
import { getAgendaSantos } from "@/lib/agenda-santos";
import clero from "@/lib/clero-santos.json";
import { getAllNews } from "@/lib/news";
import paroquias from "@/lib/paroquias-santos.json";

export const metadata: Metadata = {
  title: "Diocese de Santos: notícias e paróquias da Baixada Santista",
  description:
    "Notícias da Diocese de Santos e todas as paróquias da Baixada Santista: Santos, São Vicente, Guarujá, Praia Grande, Cubatão, Bertioga, Itanhaém, Mongaguá e Peruíbe, com endereços e horários de missas.",
  alternates: { canonical: "/baixada-santista" },
};

const SITE_DIOCESE = "https://www.diocesedesantos.org.br/";

export default async function BaixadaSantistaPage() {
  const [news, agenda] = await Promise.all([getAllNews(), getAgendaSantos()]);
  const hora = (h: string) => h.replace(/^0/, "").replace(":00", "h").replace(":", "h");
  const santos = news.filter((a) => a.source === "Diocese de Santos");
  const comFoto = [...santos.filter((a) => a.image), ...santos.filter((a) => !a.image)];
  const cards = comFoto.slice(0, comFoto.length >= 8 ? 8 : comFoto.length >= 4 ? 4 : comFoto.length);
  const lista = paroquias as Paroquia[];
  const cidades = new Set(lista.map((p) => p.cidade)).size;

  return (
    <main>
      <SubMenuBaixada extras={[{ id: "avisos", label: "Avisos" }]} />
      <RadioAoVivo larguraTotal />

      <div className="max-w-site">
        <h1 className="sr-only">
          Diocese de Santos: notícias e as {lista.length} paróquias das {cidades} cidades da Baixada Santista
        </h1>

        {/* Bispo diocesano: texto à esquerda e foto à direita */}
        <section id="bispo" className="dio-secao dio-secao-topo bs-bispo" aria-labelledby="bs-bispo-t">
          <div className="bs-bispo-texto">
            <p className="bs-bispo-cargo">Bispo diocesano de Santos</p>
            <h2 id="bs-bispo-t">Dom Joaquim Giovani Mol Guimarães</h2>
            <p className="bs-bispo-lema">“Porque Deus é Amor” (1Jo 4,8b)</p>
            <p>
              Nomeado pelo Papa Leão XIV em 5 de novembro de 2025, é o 7º bispo a conduzir a Diocese de Santos, onde já servia como bispo coadjutor desde fevereiro de 2025,
              ao lado de Dom Tarcísio Scaramussa.
            </p>
            <p>
              Mineiro de Ponte Nova, nasceu em 1960 e foi ordenado padre em 1988. Foi bispo auxiliar de Belo Horizonte por quase vinte anos, professor de Teologia da PUC Minas e
              presidente das comissões de Cultura e Educação e de Comunicação da CNBB.
            </p>
            <dl className="bs-bispo-dados">
              <div>
                <dt>Ordenação presbiteral</dt>
                <dd>16 de julho de 1988</dd>
              </div>
              <div>
                <dt>Ordenação episcopal</dt>
                <dd>25 de março de 2006</dd>
              </div>
            </dl>
            <p className="dio-links">
              <a href="https://www.diocesedesantos.org.br/diocese/bispos/bispo-diocesano" target="_blank" rel="noopener">
                Biografia completa
              </a>
              <a href={SITE_DIOCESE} target="_blank" rel="noopener">
                Site da diocese
              </a>
            </p>
          </div>
          <img src="/destaques/dom-joaquim-mol.webp" alt="Dom Joaquim Giovani Mol Guimarães, bispo diocesano de Santos, de batina e solidéu" width={900} height={820} className="bs-bispo-foto" />
        </section>

        {/* Agenda da diocese */}
        <section id="eventos" className="dio-secao" aria-labelledby="bs-eventos-t">
          <div className="section-title" style={{ "--ed": "#0e7490" } as React.CSSProperties}>
            <h2 id="bs-eventos-t" className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">
              Eventos da Diocese de Santos
            </h2>
            <OuvirSecao />
            <a href="https://www.diocesedesantos.org.br/agenda" target="_blank" rel="noopener" className="ml-auto whitespace-nowrap text-sm font-semibold text-[var(--acento)] hover:underline">
              Agenda completa
            </a>
          </div>
          {agenda.length ? (
            <ul className="bs-eventos">
              {agenda.slice(0, 8).map((e) => {
                const d = new Date(`${e.inicio}T12:00:00`);
                return (
                  <li key={e.titulo + e.inicio}>
                    <a href={e.link} target="_blank" rel="noopener" className="bs-evento">
                      <span className="bs-evento-data" aria-hidden="true">
                        <strong>{d.getDate()}</strong>
                        {d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}
                      </span>
                      <span className="min-w-0">
                        <span className="bs-evento-titulo">{e.titulo}</span>
                        <span className="bs-evento-quando">
                          {d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
                          {e.fim && ` a ${new Date(`${e.fim}T12:00:00`).toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}`}
                          {e.hora && `, ${hora(e.hora)}`}
                          {e.horaFim && ` às ${hora(e.horaFim)}`}
                        </span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="dio-vazio">
              A agenda não carregou agora. Veja direto na{" "}
              <a href="https://www.diocesedesantos.org.br/agenda" target="_blank" rel="noopener" className="font-semibold underline">
                agenda da diocese
              </a>
              .
            </p>
          )}
        </section>

        <ConteudoBaixada />

        <section id="noticias" className="dio-secao" aria-labelledby="bs-noticias-t">
          <div className="section-title" style={{ "--ed": "#0e7490" } as React.CSSProperties}>
            <h2 id="bs-noticias-t" className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">
              Notícias da Diocese de Santos
            </h2>
            <OuvirSecao />
          </div>
          {cards.length ? (
            <ul className="dio-noticias-grade">
              {cards.map((a) => (
                <li key={a.id}>
                  <TopCard article={a} rotulo={{ nome: "Diocese de Santos", cor: "#0e7490" }} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="dio-vazio">
              As notícias da diocese não carregaram agora. Veja direto no{" "}
              <a href={SITE_DIOCESE} target="_blank" rel="noopener" className="font-semibold underline">
                site oficial
              </a>
              .
            </p>
          )}
        </section>

        <section id="paroquias" className="dio-secao" aria-labelledby="bs-paroquias-t">
          <div className="section-title" style={{ "--ed": "#0e7490" } as React.CSSProperties}>
            <h2 id="bs-paroquias-t" className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">
              Paróquias da Diocese de Santos
            </h2>
            <OuvirSecao />
          </div>
          <p className="text-sm text-[var(--tinta-3)]">Dados do site oficial da Diocese de Santos. Confirme os horários com a paróquia, que podem mudar em feriados e festas.</p>
          <Paroquias paroquias={lista} />
        </section>

        <section id="padres" className="dio-secao" aria-labelledby="bs-padres-t">
          <div className="section-title" style={{ "--ed": "#0e7490" } as React.CSSProperties}>
            <h2 id="bs-padres-t" className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">
              Padres e diáconos da Diocese de Santos
            </h2>
            <OuvirSecao />
          </div>
          <p className="text-sm text-[var(--tinta-3)]">Clero da diocese e as paróquias onde cada um atua, conforme o site oficial da Diocese de Santos.</p>
          <Padres clero={clero as Clerigo[]} />
        </section>
      </div>
    </main>
  );
}
