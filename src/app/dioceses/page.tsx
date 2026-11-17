import type { Metadata } from "next";
import Link from "next/link";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { DiocesesMundo } from "@/components/dioceses/DiocesesMundo";
import { RowCard, TopCard } from "@/components/news/Cards";
import { RadioAoVivo } from "@/components/radio/RadioAoVivo";
import { DESTAQUES, DIOCESES, paises, porId } from "@/lib/dioceses";
import { getAllNews } from "@/lib/news";

export const metadata: Metadata = {
  title: "Dioceses do mundo: encontre a sua diocese",
  description:
    "Todas as dioceses e arquidioceses da Igreja Católica Apostólica Romana no mundo: encontre a sua pela localização, cidade, município, estado ou país. Notícias das dioceses de São Miguel Paulista e de Santos.",
  alternates: { canonical: "/dioceses" },
};

const TEXTOS: Record<string, { texto: string; cor: string; noticias?: string; site?: string }> = {
  Q876992: { texto: "Zona Leste de São Paulo. Casa da Rádio Conexão Católica, que nasceu na Catedral de São Miguel Arcanjo.", cor: "#0b2668", noticias: "#sao-miguel", site: "https://www.diocesesaomiguel.org.br/" },
  Q876196: { texto: "Baixada Santista: as comunidades do litoral paulista, acompanhadas pela Web Rádio.", cor: "#0e7490", noticias: "#santos", site: "https://www.diocesedesantos.org.br/" },
  Q1365668: { texto: "Uma das maiores arquidioceses do mundo, com a Catedral da Sé no coração da cidade.", cor: "#7c2d12" },
  Q1364014: { texto: "Casa do Santuário Nacional de Nossa Senhora Aparecida, a Padroeira do Brasil.", cor: "#1e3a8a" },
};

const NOTICIAS = [
  { id: "sao-miguel", nome: "Diocese de São Miguel Paulista", regiao: "Zona Leste de São Paulo", site: "https://www.diocesesaomiguel.org.br/", cor: "var(--manto)", regional: "/noticias/sao-paulo" },
  { id: "santos", nome: "Diocese de Santos", regiao: "Baixada Santista", site: "https://www.diocesedesantos.org.br/", cor: "var(--radio)", regional: "/noticias/litoral" },
];

export default async function DiocesesPage() {
  const news = await getAllNews();
  const destaques = DESTAQUES.map((id) => porId(id))
    .filter((d) => d !== null)
    .map((d) => ({ ...d, ...TEXTOS[d.id] }));
  const totalPaises = paises().length;

  return (
    <main className="pt-4 sm:pt-6">
      <div className="max-w-site">
        <RadioAoVivo />
      </div>

      <DiocesesMundo
        destaques={destaques}
        cabecalho={
          <header className="dio-topo">
            <h1 className="headline">Dioceses do mundo</h1>
            <p>
              As <strong>{DIOCESES.length.toLocaleString("pt-BR")}</strong> dioceses e arquidioceses da Igreja Católica Apostólica Romana, em{" "}
              <strong>{totalPaises}</strong> países. Encontre a sua pela localização, pela cidade, pelo município, pelo estado ou pelo país.
            </p>
          </header>
        }
      >
        <section id="noticias" className="dio-secao" aria-labelledby="noticias-t">
          <h2 id="noticias-t" className="dio-titulo">
            Notícias das nossas dioceses
          </h2>
          <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-14 lg:grid-cols-2">
            {NOTICIAS.map((d) => {
              const itens = news.filter((a) => a.source === d.nome);
              const [top, ...rest] = [...itens.filter((a) => a.image), ...itens.filter((a) => !a.image)];
              return (
                <section key={d.id} id={d.id} className="scroll-mt-48" aria-labelledby={`${d.id}-t`}>
                  <div className="section-title" style={{ "--ed": d.cor } as React.CSSProperties}>
                    <h3 id={`${d.id}-t`} className="headline text-[1.6rem] font-extrabold leading-none">
                      {d.nome}
                    </h3>
                    <OuvirSecao />
                  </div>
                  <p className="text-sm font-semibold text-[var(--tinta-2)]">{d.regiao}</p>
                  <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
                    <a href={d.site} target="_blank" rel="noopener" className="text-[var(--acento)] underline underline-offset-2">
                      Site oficial da diocese
                    </a>
                    <Link href={d.regional} className="text-[var(--acento)] underline underline-offset-2">
                      Notícias da região
                    </Link>
                  </p>
                  {top ? (
                    <div className="mt-5">
                      <TopCard article={top} />
                      <div className="mt-2 divide-y divide-[var(--linha)]">
                        {rest.slice(0, 4).map((a) => (
                          <RowCard key={a.id} article={a} showKicker={false} />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="mt-5 rounded-lg bg-[var(--nevoa)] p-5 text-[var(--tinta-2)]">
                      As notícias desta diocese não carregaram agora. Veja direto no{" "}
                      <a href={d.site} target="_blank" rel="noopener" className="font-semibold text-[var(--acento)] underline">
                        site oficial
                      </a>
                      .
                    </p>
                  )}
                </section>
              );
            })}
          </div>
        </section>
      </DiocesesMundo>
    </main>
  );
}
