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
        <section id="diocese" className="dio-secao dio-secao-topo" aria-labelledby="bs-t">
          <div className="dio-sua-principal bs-destaque">
            <span className="dio-tipo dio-tipo-claro">Baixada Santista</span>
            <h1 id="bs-t" className="dio-mundo-titulo">
              Diocese de Santos
            </h1>
            <p className="dio-mundo-texto">
              A Igreja no litoral paulista: notícias da Diocese de Santos e as <strong>{lista.length}</strong> paróquias das <strong>{cidades}</strong> cidades da Baixada Santista,
              com endereços, telefones e horários de missas.
            </p>
            <p className="dio-links dio-links-claro">
              <a href={SITE_DIOCESE} target="_blank" rel="noopener">
                Site oficial da diocese
              </a>
              <a href="#paroquias">Encontre a sua paróquia</a>
            </p>
          </div>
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
      </div>
    </main>
  );
}
