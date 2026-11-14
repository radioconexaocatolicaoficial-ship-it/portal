import type { Metadata } from "next";
import Link from "next/link";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { PageHeader } from "@/components/PageHeader";
import { RowCard, TopCard } from "@/components/news/Cards";
import { getAllNews } from "@/lib/news";

export const metadata: Metadata = {
  title: "Dioceses: São Miguel Paulista e Santos",
  description:
    "Notícias, celebrações e eventos da Diocese de São Miguel Paulista (Zona Leste de São Paulo) e da Diocese de Santos (Baixada Santista), atualizados a partir dos sites oficiais.",
  alternates: { canonical: "/dioceses" },
};

const DIOCESES = [
  {
    id: "sao-miguel",
    nome: "Diocese de São Miguel Paulista",
    regiao: "Zona Leste de São Paulo",
    texto: "Casa da Rádio Conexão Católica São Paulo, que nasceu na Catedral de São Miguel Arcanjo.",
    site: "https://www.diocesesaomiguel.org.br/",
    cor: "var(--manto)",
    radio: { href: "/radio/sao-paulo", label: "Rádio São Paulo" },
    regional: "/noticias/sao-paulo",
  },
  {
    id: "santos",
    nome: "Diocese de Santos",
    regiao: "Baixada Santista",
    texto: "As comunidades do litoral paulista, acompanhadas pela Rádio Conexão Católica Litoral.",
    site: "https://www.diocesedesantos.org.br/",
    cor: "var(--radio)",
    radio: { href: "/radio/litoral", label: "Rádio Litoral" },
    regional: "/noticias/litoral",
  },
];

export default async function DiocesesPage() {
  const news = await getAllNews();

  return (
    <main className="max-w-site pt-8">
      <PageHeader
        title="Dioceses"
        intro="O que acontece nas dioceses de São Miguel Paulista e de Santos: notícias, celebrações e eventos, atualizados a partir dos sites oficiais."
      />

      <nav aria-label="Dioceses nesta página" className="mt-6 flex flex-wrap gap-2">
        {DIOCESES.map((d) => (
          <a key={d.id} href={`#${d.id}`} className="chip">
            {d.nome}
          </a>
        ))}
      </nav>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-14 lg:grid-cols-2">
        {DIOCESES.map((d) => {
          const itens = news.filter((a) => a.source === d.nome);
          const [top, ...rest] = [...itens.filter((a) => a.image), ...itens.filter((a) => !a.image)];
          const eventos = itens.filter((a) => a.isEvent).slice(0, 3);
          return (
            <section key={d.id} id={d.id} className="scroll-mt-48" aria-labelledby={`${d.id}-t`}>
              <div className="section-title" style={{ "--ed": d.cor } as React.CSSProperties}>
                <h2 id={`${d.id}-t`} className="headline text-[1.8rem] font-extrabold leading-none">
                  {d.nome}
                </h2>
                <OuvirSecao />
              </div>
              <p className="text-sm font-semibold text-[var(--tinta-2)]">{d.regiao}</p>
              <p className="mt-1 max-w-[56ch] text-[var(--tinta-2)]">{d.texto}</p>
              <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
                <a href={d.site} target="_blank" rel="noopener" className="text-[var(--acento)] underline underline-offset-2">
                  Site oficial da diocese
                </a>
                <Link href={d.radio.href} className="text-[var(--acento)] underline underline-offset-2">
                  {d.radio.label}
                </Link>
                <Link href={d.regional} className="text-[var(--acento)] underline underline-offset-2">
                  Notícias da região
                </Link>
              </p>

              {top ? (
                <div className="mt-5">
                  <TopCard article={top} />
                  <div className="mt-2 divide-y divide-[var(--linha)]">
                    {rest.slice(0, 5).map((a) => (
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

              {eventos.length > 0 && (
                <div className="mt-6 rounded-xl bg-[var(--nevoa)] p-5">
                  <h3 className="headline text-xl font-extrabold">Eventos</h3>
                  <ul className="mt-2 divide-y divide-[var(--linha)]">
                    {eventos.map((a) => (
                      <li key={a.id} className="py-2 font-semibold">
                        {a.title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </main>
  );
}
