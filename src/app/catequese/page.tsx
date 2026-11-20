import type { Metadata } from "next";
import Link from "next/link";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { RowCard } from "@/components/news/Cards";
import { PageHeader } from "@/components/PageHeader";
import { getAllNews } from "@/lib/news";

export const metadata: Metadata = {
  title: "Catequese: formação na fé",
  description: "Catequese para crianças, jovens e adultos: Catecismo da Igreja Católica, Bíblia, liturgia diária e notícias sobre catequese, Primeira Eucaristia e Crisma.",
  alternates: { canonical: "/catequese" },
};

const TEMA = /catequ|catecismo|crisma|primeira eucaristia|catecúmen|iniciação cristã|iniciação à vida cristã/i;

const ETAPAS = [
  { nome: "Batismo", texto: "A porta de entrada da vida cristã. Na paróquia há encontros de preparação para pais e padrinhos." },
  { nome: "Primeira Eucaristia", texto: "Catequese para crianças, em geral a partir dos 9 anos, até receber Jesus na Eucaristia pela primeira vez." },
  { nome: "Crisma", texto: "A Confirmação: preparação para jovens e adultos que desejam confirmar a fé recebida no Batismo." },
  { nome: "Catequese de adultos", texto: "Para quem deseja conhecer a fé ou receber os sacramentos de iniciação já na idade adulta." },
];

export default async function CatequesePage() {
  const news = await getAllNews();
  const noticias = news.filter((a) => TEMA.test(`${a.title} ${a.summary}`)).slice(0, 12);

  return (
    <main className="max-w-site pt-8">
      <PageHeader selo="Formação"
        title="Catequese"
        intro="Formação na fé para todas as idades: os sacramentos, o Catecismo da Igreja Católica, a Palavra de Deus e as notícias da catequese."
      />

      <section aria-labelledby="cat-etapas" className="mt-10">
        <div className="section-title">
          <h2 id="cat-etapas" className="headline text-[1.6rem] font-extrabold leading-none">
            Caminho dos sacramentos
          </h2>
          <OuvirSecao />
        </div>
        <ol className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ETAPAS.map((e, i) => (
            <li key={e.nome} className="rounded-2xl border border-[var(--linha)] p-5">
              <span className="headline text-3xl font-extrabold text-[var(--acento)]">{i + 1}</span>
              <h3 className="headline mt-1 text-xl font-extrabold">{e.nome}</h3>
              <p className="mt-1 text-[var(--tinta-2)]">{e.texto}</p>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-[var(--tinta-2)]">Inscrições e horários da catequese são feitos na secretaria da sua paróquia.</p>
      </section>

      <section aria-labelledby="cat-estudar" className="mt-12 grid gap-4 md:grid-cols-3">
        <h2 id="cat-estudar" className="sr-only">
          Para estudar
        </h2>
        <a href="https://www.vatican.va/archive/cathechism_po/index_new/prima-pagina-cic_po.html" target="_blank" rel="noopener" className="card-link rounded-2xl bg-[var(--manto)] p-6 text-white">
          <h3 className="headline text-xl font-extrabold">Catecismo da Igreja Católica</h3>
          <p className="mt-1 text-white/90">O texto completo, em português, no site do Vaticano.</p>
        </a>
        <Link href="/biblia" className="card-link rounded-2xl bg-[var(--nevoa)] p-6">
          <h3 className="headline text-xl font-extrabold">Bíblia Sagrada</h3>
          <p className="mt-1 text-[var(--tinta-2)]">Os 73 livros, para ler e ouvir no portal.</p>
        </Link>
        <Link href="/liturgia" className="card-link rounded-2xl bg-[var(--nevoa)] p-6">
          <h3 className="headline text-xl font-extrabold">Liturgia diária</h3>
          <p className="mt-1 text-[var(--tinta-2)]">As leituras e o Evangelho de cada dia.</p>
        </Link>
      </section>

      {noticias.length > 0 && (
        <section aria-labelledby="cat-noticias" className="mt-12">
          <div className="section-title">
            <h2 id="cat-noticias" className="headline text-[1.6rem] font-extrabold leading-none">
              Notícias da catequese
            </h2>
            <OuvirSecao />
          </div>
          <div className="divide-y divide-[var(--linha)]">
            {noticias.map((a) => (
              <RowCard key={a.id} article={a} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
