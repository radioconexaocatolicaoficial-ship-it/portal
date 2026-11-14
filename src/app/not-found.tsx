import Link from "next/link";
import { MascotFigure } from "@/components/Mascot";

export default function NotFound() {
  return (
    <main className="max-w-site">
      <section className="mt-8 grid items-end overflow-hidden rounded-2xl bg-[var(--noite)] text-white md:grid-cols-[1fr_auto]">
        <div className="p-8 md:p-12">
          <p className="text-sm font-semibold text-[var(--ouro)]">Erro 404</p>
          <h1 className="headline mt-1 text-4xl font-extrabold md:text-5xl">Essa página saiu do ar</h1>
          <p className="mt-3 max-w-[48ch] text-white/80">
            A notícia pode ter saído da lista de recentes ou o endereço mudou. As rádios continuam no ar: veja as últimas notícias ou volte para a capa.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/" className="pill-btn pill-gold">Ir para a capa</Link>
            <Link href="/noticias" className="rounded-full border border-white/30 px-4 py-2 text-sm font-bold hover:bg-white/10">Últimas notícias</Link>
          </div>
        </div>
        <MascotFigure who="sorriso" className="mx-auto h-64 w-auto md:h-96 md:pr-8" />
      </section>
    </main>
  );
}
