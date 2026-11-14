import type { Metadata } from "next";
import { getLiturgia, liturgicalColor, verses } from "@/lib/liturgia";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";

export const metadata: Metadata = {
  title: "Liturgia diária",
  description: "As leituras da missa de hoje: primeira leitura, salmo, segunda leitura e Evangelho.",
};

function Reading({ label, r }: { label: string; r: { referencia: string; titulo?: string; texto: string; refrao?: string } }) {
  return (
    <section className="border-t border-[var(--linha)] pt-6">
      <h2 className="headline text-2xl font-extrabold">
        {label} <span className="font-semibold text-[var(--lit-texto)]">{r.referencia}</span>
      </h2>
      <OuvirSecao />
      {r.titulo && <p className="mt-1 text-sm text-[var(--tinta-3)]">{r.titulo}</p>}
      {r.refrao && <p className="reading mt-4 font-semibold text-[var(--tinta)]">R. {r.refrao}</p>}
      <p className="reading mt-4 whitespace-pre-line text-[var(--tinta)]">
        {verses(r.texto).map((v, i) => (
          <span key={i}>
            {v.v && <sup className="verse">{v.v}</sup>}
            {v.t}
          </span>
        ))}
      </p>
    </section>
  );
}

export default async function LiturgiaPage() {
  const lit = await getLiturgia();
  if (!lit)
    return (
      <main className="mx-auto max-w-[760px] px-4 py-16">
        <h1 className="headline text-3xl font-extrabold">Liturgia diária</h1>
        <p className="mt-3 text-[var(--tinta-2)]">As leituras de hoje não carregaram. Recarregue a página em alguns minutos.</p>
      </main>
    );
  const color = liturgicalColor(lit.cor);
  const { primeiraLeitura, salmo, segundaLeitura, evangelho } = lit.leituras;

  return (
    <main>
      <header className="text-white" style={{ background: "var(--lit)" }}>
        <div className="mx-auto max-w-[760px] px-4 py-12">
          <p className="text-white">Liturgia diária, {lit.data}</p>
          <h1 className="headline mt-2 text-[2.4rem] font-extrabold leading-[1] text-balance sm:text-[3.2rem]">{lit.liturgia}</h1>
          <p className="mt-3 text-white">Cor litúrgica {color.label}. Nesta data, todo o portal acompanha essa cor.</p>
        </div>
      </header>

      <div className="mx-auto max-w-[760px] space-y-10 px-4 pt-10">
        {lit.antifonas?.entrada && (
          <p className="reading italic text-[var(--tinta-2)]">
            <span className="font-semibold not-italic text-[var(--tinta)]">Antífona de entrada.</span> {lit.antifonas.entrada}
          </p>
        )}
        {primeiraLeitura[0] && <Reading label="Primeira leitura" r={primeiraLeitura[0]} />}
        {salmo[0] && <Reading label="Salmo" r={salmo[0]} />}
        {segundaLeitura[0] && <Reading label="Segunda leitura" r={segundaLeitura[0]} />}
        {evangelho[0] && <Reading label="Evangelho" r={evangelho[0]} />}
        {lit.oracoes?.coleta && (
          <section className="rounded-lg bg-[var(--nevoa)] p-6">
            <h2 className="headline text-xl font-extrabold">Oração do dia</h2>
            <OuvirSecao />
            <p className="reading mt-2">{lit.oracoes.coleta}</p>
          </section>
        )}
      </div>
    </main>
  );
}
