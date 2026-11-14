import type { Metadata } from "next";
import { Suspense } from "react";
import { RowCard } from "@/components/news/Cards";
import { searchNews } from "@/lib/news";

export const metadata: Metadata = { title: "Busca", robots: { index: false } };

export default function BuscaPage({ searchParams }: PageProps<"/busca">) {
  return (
    <main className="mx-auto max-w-[900px] px-4 pt-8">
      <Suspense fallback={<p className="text-[var(--tinta-3)]">Buscando…</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/busca">["searchParams"] }) {
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim() ?? "";
  const results = q ? await searchNews(q) : [];

  return (
    <>
      <form action="/busca" role="search" className="flex gap-2">
        <label className="sr-only" htmlFor="q">Buscar no portal</label>
        <input
          id="q"
          name="q"
          defaultValue={q}
          placeholder="Ex.: Papa Leão, Advento, São José"
          className="min-w-0 flex-1 rounded-full border border-[var(--linha)] px-5 py-3 text-lg outline-none focus:border-[var(--manto)]"
        />
        <button className="pill-btn px-6">Buscar</button>
      </form>

      <h1 className="headline mt-8 text-2xl font-extrabold">
        {q ? `${results.length} ${results.length === 1 ? "resultado" : "resultados"} para “${q}”` : "Busque nas notícias do portal"}
      </h1>
      {q && results.length === 0 && (
        <p className="mt-2 text-[var(--tinta-2)]">Nada encontrado nas notícias recentes. Tente uma palavra mais curta ou o nome de um santo.</p>
      )}
      {results.length > 0 && <h2 className="sr-only">Resultados</h2>}
      <div className="mt-4 divide-y divide-[var(--linha)]">
        {results.map((a) => (
          <RowCard key={a.id} article={a} />
        ))}
      </div>
    </>
  );
}
