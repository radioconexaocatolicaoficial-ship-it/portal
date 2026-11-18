import type { Metadata } from "next";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { type Paroquia, Paroquias, SubMenuBaixada } from "@/components/baixada/BaixadaSantista";
import { ConteudoBaixada } from "@/components/baixada/ConteudoBaixada";
import { TopCard } from "@/components/news/Cards";
import { RadioAoVivo } from "@/components/radio/RadioAoVivo";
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
  const news = await getAllNews();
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

        <ConteudoBaixada />

        <section id="noticias" className="dio-secao dio-secao-topo" aria-labelledby="bs-noticias-t">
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
      </div>
    </main>
  );
}
