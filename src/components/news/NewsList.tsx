import Link from "next/link";
import { type Article, EDITORIAS } from "@/lib/news";
import { ScheduleCard } from "../Rail";
import { RowCard } from "./Cards";
import { NewsUpdates } from "./NewsUpdates";
import { PageHeader } from "../PageHeader";
import { editoriaHref } from "@/lib/rotas";

export function NewsList({
  title,
  intro,
  items,
  active,
  color,
}: {
  title: string;
  intro: string;
  items: Article[];
  active: string | null;
  color?: string;
}) {
  return (
    <main className="max-w-site pt-8">
      <NewsUpdates knownIds={items.slice(0, 30).map((a) => a.id)} since={items[0]?.date} editoria={active ?? undefined} />
      <PageHeader selo="Notícias" title={title} intro={intro} color={color} />

      <nav aria-label="Editorias" className="scroll-x mt-6 flex gap-2">
        <Link href="/noticias" aria-current={active === null ? "page" : undefined} className="chip">
          Todas
        </Link>
        {EDITORIAS.map((e) => (
          <Link key={e.slug} href={editoriaHref(e.slug)} aria-current={active === e.slug ? "page" : undefined} className="chip">
            {e.name}
          </Link>
        ))}
      </nav>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[1fr_320px]">
        <section className="divide-y divide-[var(--linha)]" aria-label="Lista de notícias">
          <h2 className="sr-only">Lista de notícias</h2>
          {items.length === 0 && (
            <p className="py-10 text-[var(--tinta-2)]">Nenhuma notícia carregada agora. Recarregue a página em alguns minutos.</p>
          )}
          {items.map((a) => (
            <RowCard key={a.id} article={a} showKicker={active === null} />
          ))}
        </section>
        <aside className="space-y-10">
          <ScheduleCard />
        </aside>
      </div>
    </main>
  );
}
