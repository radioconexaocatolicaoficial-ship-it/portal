import Link from "next/link";
import type { Article } from "@/lib/news";
import { liveTrack, SCHEDULE_GROUPS, SITE, type Station } from "@/lib/site";
import { RowCard } from "../news/Cards";
import { HoostRadio } from "../player/HoostRadio";
import { PlayButton } from "../player/PlayButton";
import { StationSwitch } from "../player/StationSwitch";
import { MascotAvatar, MascotFigure, type MascotId, RequestBand } from "../Mascot";
import { PromoBanner, PROMOS } from "../PromoBanner";
import { RadioNow } from "../RadioNow";
import { ScheduleToday } from "../ScheduleToday";
import { ShopShowcase } from "../loja/ShopShowcase";
import { RequestForms } from "./RequestForms";
import type { Liturgia } from "@/lib/liturgia";
import { AdvertiseBlock, ContactBlock, LiturgyBible, MediaSection, type Photo, Praca, SectionHead, SectionNav, type Utility, type Video } from "./sections";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";

type Props = {
  station: Station;
  banner: string;
  /** Texto curto ao lado do play. */
  liveNote: string;
  regionNews: Article[];
  regionEvents: Article[];
  regionLabel: string;
  regionHref: string;
  /** Mascote que "apresenta" a rádio no topo da página. */
  mascot: MascotId;
  /** Foto em destaque no topo (no lugar do mascote de corpo inteiro). */
  heroPhoto?: { src: string; alt: string };
  /** Seção "Sobre" (história, missão). */
  about: React.ReactNode;
  /** Seção "Comunidade" (Catedral, Caminhada, paróquias). */
  community: React.ReactNode;
  communityTitle: string;
  videos: Video[];
  photos: Photo[];
  /** "Praça": tempo agora e serviços da região. */
  praca: { weather: { lat: number; lon: number; place: string }; items: Utility[] };
  /** Liturgia do dia (para o bloco Liturgia e Bíblia). */
  lit: Liturgia | null;
  /** Parceiros e programas ligados à rádio (ex.: Rádio Santa Rita de Cássia, Frei Zeca). */
  partners?: { title: string; intro: string; node: React.ReactNode };
};

/**
 * Landing de uma rádio: o site da rádio inteiro, resumido em uma página.
 * Seções na ordem do site original: Ao vivo, Programação, Pedidos, Sobre, Comunidade,
 * Mídia, Loja, Praça, Notícias e eventos, Contato.
 */
export function RadioLanding(props: Props) {
  const { station, banner, liveNote, regionNews, regionEvents, regionLabel, regionHref, mascot, heroPhoto } = props;
  const isSP = station.slug === "sao-paulo";

  const nav = [
    { id: "ao-vivo", label: "Ao vivo" },
    { id: "praca", label: "Praça" },
    { id: "programacao", label: "Programação" },
    { id: "pedidos", label: "Pedidos" },
    { id: "sobre", label: "Sobre" },
    { id: "comunidade", label: props.communityTitle },
    ...(props.partners ? [{ id: "parceiros", label: "Parceiros" }] : []),
    { id: "liturgia", label: "Liturgia e Bíblia" },
    { id: "midia", label: "Mídia" },
    { id: "loja", label: "Loja" },
    { id: "noticias", label: "Notícias" },
    { id: "anuncie", label: "Anuncie" },
    { id: "contato", label: "Contato" },
  ];

  return (
    <main>
      {/* Ao vivo */}
      <section id="ao-vivo" className="relative overflow-hidden text-white" style={{ background: "var(--noite)" }}>
        <img src={banner} alt={banner.includes("litoral") ? "Pôr do sol sobre a orla de Santos, com uma cruz em primeiro plano" : "Interior de uma igreja com vitrais coloridos iluminados pelo sol"} className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0" style={{ background: `linear-gradient(100deg, var(--noite) 15%, color-mix(in srgb, ${station.color} 70%, transparent) 70%, transparent)` }} />
        <div className="relative grid max-w-site grid-cols-[minmax(0,1fr)] gap-8 py-10 md:py-14 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-12">
          <div className="min-w-0">
            <span className="inline-flex h-16 items-center rounded-xl bg-white px-3 py-1.5 md:h-20">
              <img src={station.logo} alt={station.name} className="h-full w-auto" />
            </span>
            <p className="mt-6 text-sm font-semibold text-[var(--ouro)]">{station.region}</p>
            <h1 className="headline mt-1 text-balance break-words text-[2.3rem] font-extrabold leading-[0.98] sm:text-[3.2rem] xl:text-[3.6rem]">{station.name}</h1>
            <p className="mt-3 max-w-[50ch] text-lg text-white/85">{station.tagline}</p>

            <div className="mt-5">
              <p className="mb-2 text-sm text-white/75">Trocar de rádio</p>
              <StationSwitch />
            </div>

            <div className="mt-6 max-w-md">
              <p className="mb-2 flex items-center gap-2 text-sm font-bold">
                <MascotAvatar who={mascot} className="size-9 lg:hidden" />
                <span className="live-dot" /> {liveNote}
              </p>
              {isSP ? (
                <HoostRadio />
              ) : (
                <div className="flex items-center gap-4 rounded-xl bg-[var(--papel)] p-3 text-[var(--tinta)]">
                  <PlayButton track={liveTrack(station.slug)} />
                  <div className="min-w-0">
                    <p className="font-bold leading-tight">{station.name}</p>
                    <p className="text-sm text-[var(--tinta-2)]">Toque para ouvir</p>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-2 text-sm">
              <a href="#pedidos" className="rounded-full bg-[#25d366] px-4 py-2 font-semibold text-[#062b16]">Pedir música</a>
              <a href={station.instagram} target="_blank" rel="noopener" className="rounded-full border border-white/30 px-4 py-2 font-semibold hover:bg-white/10">Instagram</a>
              <a href={SITE.app} className="rounded-full border border-white/30 px-4 py-2 font-semibold hover:bg-white/10">App Android</a>
            </div>
          </div>
          {heroPhoto ? (
            <div className="relative">
              <img src={heroPhoto.src} alt={heroPhoto.alt} width={1600} height={1067} className="w-full rounded-2xl object-cover shadow-2xl ring-1 ring-white/15" />
              <div className="relative mt-4 lg:-mt-14 lg:ml-auto lg:w-[86%]">
                <RadioNow logo={isSP ? undefined : station.logo} />
              </div>
            </div>
          ) : (
            <div className="relative lg:min-h-[560px]">
              <MascotFigure who={mascot} className="absolute inset-x-0 bottom-24 mx-auto hidden h-[520px] w-auto lg:block" />
              <div className="lg:absolute lg:inset-x-0 lg:bottom-0">
                <RadioNow logo={isSP ? undefined : station.logo} />
              </div>
            </div>
          )}
        </div>
      </section>

      <SectionNav items={nav} color={station.color} />

      <div className="max-w-site space-y-16 pt-10">
        {/* Praça: tempo e serviços (topo do site da rádio) */}
        <section>
          <SectionHead id="praca" title="Praça" intro={`Tempo, trânsito e serviços do dia a dia em ${props.praca.weather.place}.`} color={station.color} />
          <Praca weather={props.praca.weather} items={props.praca.items} />
        </section>

        {/* Programação */}
        <section className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionHead id="programacao" title="Hoje na rádio" color="var(--vivo)" />
            <ScheduleToday />
          </div>
          <div>
            <div className="section-title" style={{ "--ed": "var(--ouro-2)" } as React.CSSProperties}>
              <h2 className="headline text-[1.8rem] font-extrabold leading-none">Programação da semana</h2>
              <OuvirSecao />
            </div>
            <div className="grid gap-8 sm:grid-cols-3">
              {SCHEDULE_GROUPS.map((g) => (
                <div key={g.label}>
                  <h3 className="font-bold" style={{ "--st": station.color } as React.CSSProperties} data-st="">{g.label}</h3>
                  <ul className="mt-2 divide-y divide-[var(--linha)]">
                    {g.items.map((p) => (
                      <li key={p.hora} className="py-2.5">
                        <p className="headline text-lg font-bold tabular-nums">{p.hora}</p>
                        <p className="font-semibold leading-tight">{p.nome}</p>
                        <p className="text-sm text-[var(--tinta-2)]">{p.desc}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pedidos */}
        <section>
          <SectionHead id="pedidos" title="Pedidos de música e de oração" intro="Peça sua música, mande sua intenção ou fale com a equipe. A mensagem sai pronta para o WhatsApp da rádio." color={station.color} />
          <RequestForms stationName={station.name} />
        </section>

        <RequestBand />

        {/* Sobre */}
        <section>
          <SectionHead id="sobre" title={`Sobre a ${station.name.replace("Rádio Conexão Católica ", "Rádio ")}`} color={station.color} />
          {props.about}
        </section>

        {/* Comunidade */}
        <section>
          <SectionHead id="comunidade" title={props.communityTitle} color={station.color} />
          {props.community}
        </section>

        {/* Parceiros */}
        {props.partners && (
          <section>
            <SectionHead id="parceiros" title={props.partners.title} intro={props.partners.intro} color={station.color} />
            {props.partners.node}
          </section>
        )}

        <div className="grid gap-5 md:grid-cols-2">
          <PromoBanner promo={PROMOS.app} />
          <PromoBanner promo={PROMOS.pousada} />
        </div>

        {/* Liturgia e Bíblia */}
        <section>
          <SectionHead id="liturgia" title="Liturgia diária e Bíblia" color="var(--lit)" />
          <LiturgyBible lit={props.lit} />
        </section>

        {/* Mídia */}
        <section>
          <SectionHead id="midia" title="Mídia" intro="Vídeos, fotos e as redes da rádio." color={station.color} />
          <MediaSection station={station} videos={props.videos} photos={props.photos} />
        </section>

        {/* Loja */}
        <section>
          <SectionHead id="loja" title="Loja da rádio" intro="Terços, livros e produtos oficiais. Cada compra ajuda a manter a evangelização no ar." color="var(--ouro-2)" />
          <ShopShowcase />
        </section>

        {/* Notícias e eventos */}
        <section className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div>
            <SectionHead id="noticias" title={regionLabel} color={station.color} />
            {regionNews.length === 0 ? (
              <p className="py-6 text-[var(--tinta-2)]">As notícias da região não carregaram agora. Recarregue a página em alguns minutos.</p>
            ) : (
              <div className="divide-y divide-[var(--linha)]">
                {regionNews.slice(0, 5).map((a) => (
                  <RowCard key={a.id} article={a} showKicker={false} />
                ))}
              </div>
            )}
            <Link href={regionHref} className="mt-3 inline-block text-sm font-semibold text-[var(--acento)] hover:underline">Mais notícias da região</Link>
          </div>
          <div>
            <div className="section-title" style={{ "--ed": "var(--lit)" } as React.CSSProperties}>
              <h2 className="headline text-[1.8rem] font-extrabold leading-none">Eventos</h2>
              <OuvirSecao />
              <Link href="/eventos" className="text-sm font-semibold text-[var(--acento)] hover:underline">Agenda católica</Link>
            </div>
            {regionEvents.length === 0 ? (
              <p className="py-6 text-[var(--tinta-2)]">Nenhum evento divulgado agora. Sua paróquia tem um evento? Envie pelo WhatsApp da rádio.</p>
            ) : (
              <ul className="divide-y divide-[var(--linha)]">
                {regionEvents.slice(0, 5).map((a) => (
                  <li key={a.id}>
                    <RowCard article={a} showKicker={false} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Anuncie */}
        <section>
          <SectionHead id="anuncie" title="Anuncie" color="var(--ouro-2)" />
          <AdvertiseBlock />
        </section>

        {/* Contato */}
        <section>
          <SectionHead id="contato" title="Contato" intro="Dúvidas, orações, parcerias e sugestões: a equipe da rádio responde." color={station.color} />
          <ContactBlock station={station} />
          <div className="mt-6">
            <RequestForms stationName={station.name} initial="contato" />
          </div>
        </section>
      </div>
    </main>
  );
}
