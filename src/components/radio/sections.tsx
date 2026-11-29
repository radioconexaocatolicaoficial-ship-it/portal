import type { Liturgia } from "@/lib/liturgia";
import { SITE, type Station } from "@/lib/site";
import { BibleCard } from "../biblia/BibleCard";
import { LiturgiaCard } from "../Rail";
import { Weather } from "./Weather";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";

/** Título de seção da landing de rádio. */
export function SectionHead({ id, title, intro, color }: { id: string; title: string; intro?: string; color?: string }) {
  return (
    <header id={id} className="radio-section-head scroll-mt-32">
      <div className="section-title" style={color ? ({ "--ed": color } as React.CSSProperties) : undefined}>
        <h2 className="headline text-[1.8rem] font-extrabold leading-none">{title}</h2>
        <OuvirSecao />
      </div>
      {intro && <p className="max-w-[62ch] text-[var(--tinta-2)]">{intro}</p>}
    </header>
  );
}

/** Menu fixo com as seções da rádio, como o menu do site da rádio. */
export function SectionNav({ items, color }: { items: { id: string; label: string }[]; color: string }) {
  return (
    <nav aria-label="Seções da rádio" className="radio-nav" style={{ "--ed": color } as React.CSSProperties}>
      <ul className="scroll-x flex max-w-site gap-1 py-2">
        {items.map((i) => (
          <li key={i.id} className="shrink-0">
            <a href={`#${i.id}`} className="radio-nav-link">{i.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export type Video = { id: string; title: string };
export type Photo = { src: string; alt: string };

/** Vídeos (abrem no YouTube) e fotos das redes da rádio. */
export function MediaSection({ station, videos, photos }: { station: Station; videos: Video[]; photos: Photo[] }) {
  return (
    <div className="space-y-8">
      {videos.length > 0 && (
        <div>
          <h3 className="headline text-xl font-extrabold">Vídeos</h3>
          <ul className="snap-row mt-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {videos.map((v) => (
              <li key={v.id}>
                <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener" className="card-link group block">
                  <span className="relative block overflow-hidden rounded-xl bg-[var(--noite)]">
                    <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt={`Capa do vídeo: ${v.title}`} loading="lazy" className="aspect-video w-full object-cover opacity-90 transition-opacity group-hover:opacity-100" />
                    <span className="absolute inset-0 grid place-items-center">
                      <span className="grid size-12 place-items-center rounded-full bg-[#ff0033] text-white shadow-lg">
                        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.04-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" /></svg>
                      </span>
                    </span>
                  </span>
                  <h4 className="mt-2 text-sm font-semibold leading-snug">{v.title}</h4>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {photos.length > 0 && (
        <div>
          <h3 className="headline text-xl font-extrabold">Fotos</h3>
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {photos.map((p) => (
              <li key={p.src}>
                <a href={station.instagram} target="_blank" rel="noopener" className="block overflow-hidden rounded-lg">
                  <img src={p.src} alt={p.alt} loading="lazy" className="aspect-square w-full object-cover transition-transform duration-300 hover:scale-105" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {[
          ["Instagram", station.instagram],
          ["YouTube", SITE.social.youtube],
          ["Facebook", SITE.social.facebook],
          ["TikTok", SITE.social.tiktok],
          ["X", SITE.social.x],
        ].map(([n, h]) => (
          <a key={n} href={h} target="_blank" rel="noopener" className="chip">{n}</a>
        ))}
      </div>
    </div>
  );
}

export type Utility = { t: string; d: string; h: string };

/** "Praça" do site da rádio: tempo agora e serviços do dia a dia da região. */
export function Praca({ weather, items }: { weather: { lat: number; lon: number; place: string }; items: Utility[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <li>
        <Weather {...weather} />
      </li>
      {items.map((i) => (
        <li key={i.t}>
          <a href={i.h} target="_blank" rel="noopener" className="praca-card">
            <p className="praca-label">{i.t}</p>
            <p className="text-sm text-[var(--tinta-2)]">{i.d}</p>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** "Sua marca aqui": espaço para anunciantes, como no site da rádio. */
export function AdvertiseBlock() {
  return (
    <div className="grid items-center gap-6 rounded-2xl bg-[var(--manto)] p-6 text-white md:grid-cols-[1.3fr_1fr] md:p-8">
      <div>
        <p className="text-sm font-semibold text-[var(--ouro)]">Espaço publicitário</p>
        <h3 className="headline mt-1 text-[2rem] font-extrabold leading-[1.02]">Sua marca aqui, vista por milhares de ouvintes católicos.</h3>
        <p className="mt-2 text-white/80">Anuncie na rádio e no portal: programação 24 horas, site e redes sociais.</p>
        <a href={SITE.whatsapp} className="pill-btn pill-gold mt-4">Quero anunciar</a>
      </div>
      <dl className="grid grid-cols-3 gap-3 text-center">
        {[
          ["24h", "no ar todo dia"],
          ["10 mil+", "ouvintes por mês"],
          ["100%", "público católico"],
        ].map(([n, l]) => (
          <div key={l} className="rounded-xl bg-white/10 p-3">
            <dt className="headline text-2xl font-extrabold text-[var(--ouro)]">{n}</dt>
            <dd className="text-xs text-white/80">{l}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Liturgia do dia e card da Bíblia, lado a lado (como na capa do site da rádio). */
export function LiturgyBible({ lit }: { lit: Liturgia | null }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <LiturgiaCard lit={lit} />
      <BibleCard />
    </div>
  );
}

/** Bloco de contato: WhatsApp, e-mail, redes. */
export function ContactBlock({ station }: { station: Station }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <a href={SITE.whatsapp} className="rounded-xl bg-[#25d366] p-5 text-[#062b16]">
        <p className="text-sm font-semibold">WhatsApp</p>
        <p className="headline text-2xl font-extrabold">{SITE.whatsappLabel}</p>
        <p className="text-sm">Pedidos, orações, parcerias e sugestões.</p>
      </a>
      <a href={`mailto:${SITE.email}`} className="rounded-xl bg-[var(--nevoa)] p-5">
        <p className="text-sm font-semibold text-[var(--tinta-3)]">E-mail</p>
        <p className="break-all font-bold">{SITE.email}</p>
      </a>
      <a href={station.instagram} target="_blank" rel="noopener" className="rounded-xl bg-[var(--nevoa)] p-5">
        <p className="text-sm font-semibold text-[var(--tinta-3)]">Instagram</p>
        <p className="break-all font-bold">@{station.instagram.split("instagram.com/")[1]?.replace("/", "")}</p>
      </a>
      <div className="rounded-xl bg-[var(--nevoa)] p-5">
        <p className="text-sm font-semibold text-[var(--tinta-3)]">Onde estamos</p>
        <p className="font-bold">{station.slug === "litoral" ? "Baixada Santista, SP" : "Diocese de São Miguel Paulista, Zona Leste de São Paulo"}</p>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
          <a href={SITE.app} className="font-semibold text-[var(--acento)] hover:underline">App Android</a>
          <a href="https://www.google.com/search?q=Radio+Conexao+Catolica" target="_blank" rel="noopener" className="font-semibold text-[var(--acento)] hover:underline">Avaliações no Google</a>
        </div>
      </div>
    </div>
  );
}
