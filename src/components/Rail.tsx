import Link from "next/link";
import type { Liturgia } from "@/lib/liturgia";
import { liturgicalColor } from "@/lib/liturgia";
import { truncate } from "@/lib/text";
import { RadiosCard as RadiosCardClient } from "./radio/RadiosCard";
import { ScheduleToday } from "./ScheduleToday";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";

export function LiturgiaCard({ lit }: { lit: Liturgia | null }) {
  if (!lit)
    return (
      <section className="rounded-lg bg-[var(--nevoa)] p-5">
        <h2 className="headline text-xl font-extrabold">Liturgia diária</h2>
        <OuvirSecao />
        <p className="mt-2 text-sm text-[var(--tinta-2)]">As leituras de hoje não carregaram. Abra a página da liturgia para tentar de novo.</p>
        <Link href="/liturgia" className="mt-3 inline-block text-sm font-semibold text-[var(--acento)] hover:underline">Abrir liturgia</Link>
      </section>
    );
  const color = liturgicalColor(lit.cor);
  const ev = lit.leituras.evangelho[0];
  const salmo = lit.leituras.salmo[0];
  return (
    <section className="overflow-hidden rounded-lg border border-[var(--linha)]">
      <div className="px-5 py-4 text-white" style={{ background: "var(--lit)" }}>
        <p className="text-sm text-white">Liturgia de {lit.data}</p>
        <h2 className="headline mt-1 text-[1.45rem] font-extrabold leading-tight">{lit.liturgia}</h2>
        <OuvirSecao />
        <p className="mt-1 text-sm text-white">Cor litúrgica {color.label}</p>
      </div>
      <div className="space-y-4 p-5">
        {salmo?.refrao && (
          <blockquote className="reading text-[1.05rem] italic text-[var(--tinta)]">“{salmo.refrao}”</blockquote>
        )}
        {ev && (
          <div>
            <p className="text-sm font-bold text-[var(--tinta)]">Evangelho, {ev.referencia}</p>
            <p className="reading mt-1 text-[0.98rem] text-[var(--tinta-2)]">{truncate(ev.texto.replace(/\d{1,3}(?=\S)/g, ""), 220)}</p>
          </div>
        )}
        <Link href="/liturgia" className="pill-btn">Ler as leituras do dia</Link>
      </div>
    </section>
  );
}

export function ScheduleCard() {
  return (
    <section>
      <div className="section-title" style={{ "--ed": "var(--ouro-2)" } as React.CSSProperties}>
        <h2 className="headline text-[1.4rem] font-extrabold">Programação</h2>
        <OuvirSecao />
        <Link href="/radio#programacao" className="text-sm font-semibold text-[var(--acento)] hover:underline">Semana completa</Link>
      </div>
      <ScheduleToday compact />
    </section>
  );
}

export function LitoralCard() {
  return (
    <Link href="/radio/litoral" className="group relative block overflow-hidden rounded-lg bg-[var(--noite)] text-white">
      <img src="/brand/litoral-banner.jpg" alt="Pôr do sol sobre a orla de Santos, com uma cruz em primeiro plano" className="h-40 w-full object-cover opacity-60 transition-opacity group-hover:opacity-75" />
      <div className="absolute inset-0 flex flex-col justify-end p-5">
        <span className="w-fit rounded bg-[var(--ouro)] px-2 py-0.5 text-xs font-bold text-[var(--noite)]">Rádio Litoral</span>
        <p className="headline mt-2 text-2xl font-extrabold leading-tight">Conexão Católica na Baixada Santista</p>
        <p className="text-sm text-white/85">Notícias da Diocese de Santos, eventos e a rádio do litoral.</p>
      </div>
    </Link>
  );
}

/** Rádios na coluna lateral (tablet, notebook e desktop). */
export function RadiosCard() {
  return (
    <div className="hidden md:block">
      <RadiosCardClient media="(min-width: 768px)" />
    </div>
  );
}

const SHORTCUTS = [
  { href: "/liturgia", label: "Liturgia", dot: "var(--lit)" },
  { href: "/eventos", label: "Eventos", dot: "var(--radio)" },
  { href: "/loja", label: "Loja", dot: "var(--ouro-2)" },
];

/** Celular: rádios e atalhos em formato de app, logo abaixo da manchete. */
export function MobileRadioCard() {
  return (
    <section className="space-y-3 md:hidden" aria-label="Rádio e atalhos">
      <RadiosCardClient media="(max-width: 767px)" compact />
      <nav aria-label="Atalhos" className="grid grid-cols-3 gap-2">
        {SHORTCUTS.map((s) => (
          <Link key={s.href} href={s.href} className="flex flex-col items-center gap-1.5 rounded-xl bg-[var(--nevoa)] py-3 text-sm font-semibold text-[var(--tinta)] active:bg-[var(--linha)]">
            <span className="size-3 rounded-full" style={{ background: s.dot }} />
            {s.label}
          </Link>
        ))}
      </nav>
    </section>
  );
}
