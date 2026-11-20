import type { Metadata } from "next";
import Link from "next/link";
import { Kicker } from "@/components/news/Cards";
import { TimeAgo } from "@/components/TimeAgo";
import { type Article, articleHref, getEvents, fotoAlt } from "@/lib/news";
import { MascotAvatar } from "@/components/Mascot";
import { SITE } from "@/lib/site";
import { PageHeader } from "@/components/PageHeader";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { BuscaEventos } from "@/components/eventos/BuscaEventos";

export const metadata: Metadata = {
  title: "Eventos católicos",
  description:
    "Agenda católica: retiros, encontros, festas, romarias e celebrações em São Paulo, na Baixada Santista e no Brasil, reunidos da Canção Nova, RCC, Vatican News e das dioceses.",
  alternates: { canonical: "/eventos" },
};

const REGIONS = [
  { key: "sao-paulo", label: "São Paulo" },
  { key: "litoral", label: "Diocese de Santos" },
  { key: "outros", label: "Brasil e mundo" },
];

function regionOf(a: Article) {
  if (a.tags.includes("litoral")) return "litoral";
  if (a.tags.includes("sao-paulo")) return "sao-paulo";
  return "outros";
}

function EventCard({ a }: { a: Article }) {
  return (
    <Link href={articleHref(a)} className="card-link group flex flex-col overflow-hidden rounded-xl border border-[var(--linha)] bg-[var(--papel)]">
      {a.image ? (
        <img src={a.image} alt={fotoAlt(a)} loading="lazy" referrerPolicy="no-referrer" className="aspect-[16/9] w-full object-cover" />
      ) : (
        /* Sem foto: faixa com a data, em vez de um bloco vazio */
        <div className="event-date" aria-hidden="true">
          <span className="headline text-4xl font-extrabold leading-none">{new Date(a.date).toLocaleDateString("pt-BR", { day: "2-digit", timeZone: "America/Sao_Paulo" })}</span>
          <span className="text-sm font-semibold">{new Date(a.date).toLocaleDateString("pt-BR", { month: "long", timeZone: "America/Sao_Paulo" })}</span>
        </div>
      )}
      <div className="flex flex-1 flex-col p-4">
        <Kicker article={a} />
        <h3 className="headline mt-1.5 text-[1.15rem] font-bold leading-tight text-[var(--tinta)]">{a.title}</h3>
        {a.summary && <p className="mt-1 line-clamp-2 text-sm text-[var(--tinta-2)]">{a.summary}</p>}
        <p className="mt-auto pt-3 text-xs text-[var(--tinta-3)]">
          Divulgado <TimeAgo iso={a.date} />, por {a.source}
        </p>
      </div>
    </Link>
  );
}

export default async function EventosPage() {
  const events = await getEvents();
  return (
    <main className="max-w-site pt-8">
      <PageHeader selo="Agenda"
        title="Eventos católicos"
        intro="Retiros, encontros, festas, romarias e celebrações divulgados pela Canção Nova São Paulo, RCC Brasil, Vatican News e pelas dioceses de São Miguel Paulista e de Santos."
        color="var(--lit)"
      />

      <BuscaEventos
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

      <nav aria-label="Regiões" className="scroll-x mt-6 flex gap-2">
        {REGIONS.map((r) => (
          <a key={r.key} href={`#${r.key}`} className="chip">{r.label}</a>
        ))}
      </nav>

      {REGIONS.map((r) => {
        const list = events.filter((a) => regionOf(a) === r.key);
        return (
          <section key={r.key} id={r.key} className="mt-10 scroll-mt-28">
            <div className="section-title">
              <h2 className="headline text-[1.6rem] font-extrabold">{r.label}</h2>
              <OuvirSecao />
            </div>
            {list.length === 0 ? (
              <p className="py-4 text-[var(--tinta-2)]">Nenhum evento divulgado nesta região agora.</p>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                {list.slice(0, 12).map((a) => (
                  <EventCard key={a.id} a={a} />
                ))}
              </div>
            )}
          </section>
        );
      })}

      <aside className="mt-12 flex flex-col gap-4 rounded-xl bg-[var(--manto)] p-6 text-white md:flex-row md:items-center">
        <MascotAvatar who="sorriso" className="size-20" />
        <div className="flex-1">
          <h2 className="headline text-2xl font-extrabold">Sua paróquia tem um evento?</h2>
          <OuvirSecao />
          <p className="mt-1 text-white/80">Envie a data, o local e o cartaz. A rádio divulga na programação e aqui no portal.</p>
        </div>
        <a href={SITE.whatsapp} className="pill-btn pill-gold">Enviar pelo WhatsApp</a>
      </aside>
    </main>
  );
}
