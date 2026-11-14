import Link from "next/link";
import type { Metadata } from "next";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { RowCard } from "@/components/news/Cards";
import { PageHeader } from "@/components/PageHeader";
import { PlayButton } from "@/components/player/PlayButton";
import { getAllNews } from "@/lib/news";
import { SCHEDULE_GROUPS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Missas: ao vivo na rádio, horários e notícias",
  description: "Santas Missas transmitidas ao vivo pela Rádio Conexão Católica, horários de missa da Catedral de São Miguel Arcanjo e notícias sobre a Eucaristia.",
  alternates: { canonical: "/missas" },
};

/** Horários da Catedral de São Miguel Arcanjo (Diocese de São Miguel Paulista). */
const CATEDRAL = [
  "Domingo: 8h, 10h e 19h",
  "Segunda a sábado: 12h",
  "Segunda e sexta: 16h",
  "Quarta: 19h30",
  "Quinta e sábado: 18h (Capela dos Índios)",
];

const TEMA = /\bmissa|eucarist|santíssimo|adoração|celebração eucarística/i;

export default async function MissasPage() {
  const news = await getAllNews();
  const noticias = news.filter((a) => TEMA.test(`${a.title} ${a.summary}`)).slice(0, 12);
  const naRadio = SCHEDULE_GROUPS.map((g) => ({ dia: g.label, itens: g.items.filter((p) => /missa/i.test(p.nome)) })).filter((g) => g.itens.length);

  return (
    <main className="max-w-site pt-8">
      <PageHeader
        title="Missas"
        intro="Participe da Santa Missa ao vivo pela rádio, veja os horários da Catedral de São Miguel Arcanjo e acompanhe as notícias sobre a Eucaristia."
        color="var(--lit)"
      />

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-2">
        <section aria-labelledby="missa-radio" className="rounded-2xl bg-[var(--manto)] p-6 text-white">
          <h2 id="missa-radio" className="headline text-[1.7rem] font-extrabold leading-tight">
            Missa ao vivo na rádio
          </h2>
          <OuvirSecao className="text-white" />
          <p className="mt-2 text-white/90">Acompanhe pela Rádio Conexão Católica, de onde estiver.</p>
          <ul className="mt-4 space-y-3">
            {naRadio.map((g) => (
              <li key={g.dia} className="rounded-xl bg-white/10 p-3">
                <p className="text-sm font-bold text-[var(--ouro)]">{g.dia}</p>
                {g.itens.map((p) => (
                  <p key={p.hora + p.nome} className="mt-1">
                    <strong className="tabular-nums">{p.hora}</strong> {p.nome}
                    {p.desc && <span className="text-white/85">, {p.desc.charAt(0).toLowerCase() + p.desc.slice(1)}</span>}
                  </p>
                ))}
              </li>
            ))}
          </ul>
          <PlayButton variant="pill" label="Ouvir a rádio agora" className="pill-gold mt-5" />
        </section>

        <section aria-labelledby="missa-catedral" className="rounded-2xl border border-[var(--linha)] p-6">
          <h2 id="missa-catedral" className="headline text-[1.7rem] font-extrabold leading-tight">
            Catedral de São Miguel Arcanjo
          </h2>
          <OuvirSecao />
          <p className="mt-2 text-[var(--tinta-2)]">Praça Padre Aleixo Monteiro Mafra, 11, São Miguel Paulista, São Paulo.</p>
          <ul className="mt-4 divide-y divide-[var(--linha)]">
            {CATEDRAL.map((h) => (
              <li key={h} className="py-2 font-semibold">
                {h}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-[var(--tinta-2)]">Confissões: quarta, das 17h às 19h; quinta a sábado, das 9h às 11h30.</p>
          <a href="https://wa.me/5511999089747" className="pill-btn mt-4">
            WhatsApp da Catedral
          </a>
        </section>
      </div>

      <section aria-labelledby="missa-cantos" className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[var(--manto)] p-6 text-white">
        <div>
          <h2 id="missa-cantos" className="headline text-[1.5rem] font-extrabold">
            Espaço do Músico
          </h2>
          <p className="mt-1 max-w-[60ch] text-white/90">Cantos sugeridos para cada celebração, com letra, cifra que muda de tom e vídeo.</p>
        </div>
        <Link href="/musicas" className="pill-btn pill-gold">
          Abrir o app de músicas
        </Link>
      </section>

      <section aria-labelledby="missa-perto" className="mt-10 rounded-2xl bg-[var(--nevoa)] p-6">
        <h2 id="missa-perto" className="headline text-[1.5rem] font-extrabold">
          Missa perto de você
        </h2>
        <p className="mt-1 max-w-[60ch] text-[var(--tinta-2)]">
          Os horários de cada paróquia ficam com a própria paróquia e a diocese. Veja as igrejas católicas mais próximas do seu aparelho no mapa.
        </p>
        <a href="https://www.google.com/maps/search/igreja+cat%C3%B3lica/" target="_blank" rel="noopener" className="pill-btn mt-4">
          Igrejas católicas perto de mim
        </a>
      </section>

      {noticias.length > 0 && (
        <section aria-labelledby="missa-noticias" className="mt-12">
          <div className="section-title" style={{ "--ed": "var(--lit)" } as React.CSSProperties}>
            <h2 id="missa-noticias" className="headline text-[1.6rem] font-extrabold leading-none">
              Notícias sobre a Santa Missa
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
