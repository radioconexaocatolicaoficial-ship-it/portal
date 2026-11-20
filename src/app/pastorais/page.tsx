import type { Metadata } from "next";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { RowCard } from "@/components/news/Cards";
import { PageHeader } from "@/components/PageHeader";
import { getAllNews } from "@/lib/news";

export const metadata: Metadata = {
  title: "Pastorais: a Igreja a serviço",
  description: "Conheça as pastorais da Igreja Católica, da Criança, Familiar, da Juventude, da Saúde, Carcerária e outras, e acompanhe as notícias do trabalho pastoral.",
  alternates: { canonical: "/pastorais" },
};

const PASTORAIS: { nome: string; texto: string; site?: string }[] = [
  { nome: "Pastoral da Criança", texto: "Acompanha gestantes e crianças até 6 anos, com foco em saúde, nutrição e educação.", site: "https://www.pastoraldacrianca.org.br/" },
  { nome: "Pastoral Familiar", texto: "Prepara noivos e acompanha casais e famílias nas alegrias e dificuldades da vida." },
  { nome: "Pastoral da Juventude", texto: "Reúne os jovens em grupos de oração, formação e serviço na comunidade." },
  { nome: "Pastoral da Saúde", texto: "Visita doentes em casa e em hospitais, levando conforto, oração e a Eucaristia." },
  { nome: "Pastoral da Pessoa Idosa", texto: "Visita e acompanha pessoas idosas, promovendo cuidado, dignidade e convivência.", site: "https://www.pastoraldapessoaidosa.org.br/" },
  { nome: "Pastoral Carcerária", texto: "Presença da Igreja junto às pessoas presas e suas famílias.", site: "https://carceraria.org.br/" },
  { nome: "Pastoral do Dízimo", texto: "Anima a partilha que sustenta a evangelização e as obras da comunidade." },
  { nome: "Pastoral da Comunicação", texto: "A Pascom anuncia o Evangelho pelos meios de comunicação da paróquia." },
];

export default async function PastoraisPage() {
  const news = await getAllNews();
  const noticias = news.filter((a) => /pastora(l|is)|pascom/i.test(`${a.title} ${a.summary}`)).slice(0, 12);

  return (
    <main className="max-w-site pt-8">
      <PageHeader selo="Formação"
        title="Pastorais"
        intro="A Igreja a serviço de todos: conheça as pastorais, procure a da sua paróquia e acompanhe as notícias do trabalho pastoral."
        color="var(--radio)"
      />

      <section aria-labelledby="past-lista" className="mt-10">
        <div className="section-title" style={{ "--ed": "var(--radio)" } as React.CSSProperties}>
          <h2 id="past-lista" className="headline text-[1.6rem] font-extrabold leading-none">
            Conheça as pastorais
          </h2>
          <OuvirSecao />
        </div>
        <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PASTORAIS.map((p) => (
            <li key={p.nome} className="flex flex-col rounded-2xl border border-[var(--linha)] p-5">
              <h3 className="headline text-xl font-extrabold">{p.nome}</h3>
              <p className="mt-1 flex-1 text-[var(--tinta-2)]">{p.texto}</p>
              {p.site && (
                <a href={p.site} target="_blank" rel="noopener" className="mt-3 text-sm font-semibold text-[var(--acento)] underline underline-offset-2">
                  Site oficial
                </a>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-[var(--tinta-2)]">Quer participar? Procure a secretaria da sua paróquia: cada comunidade tem as suas pastorais.</p>
      </section>

      {noticias.length > 0 && (
        <section aria-labelledby="past-noticias" className="mt-12">
          <div className="section-title" style={{ "--ed": "var(--radio)" } as React.CSSProperties}>
            <h2 id="past-noticias" className="headline text-[1.6rem] font-extrabold leading-none">
              Notícias das pastorais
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
