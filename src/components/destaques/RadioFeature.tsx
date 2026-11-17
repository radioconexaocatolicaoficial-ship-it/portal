import { PlayButton } from "@/components/player/PlayButton";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { SITE } from "@/lib/site";

const PAGINA_RADIO = "https://radio.conexaocatolica.com";

/** Primeiro banner da capa: a rádio ao vivo, com ouvir, baixar o app e visitar a página da rádio. */
export function RadioFeature() {
  return (
    <section aria-label="Destaque: Rádio Conexão Católica ao vivo" className="enf-banner radio-banner relative overflow-hidden text-white max-sm:-mx-4 sm:rounded-lg">
      <div className="relative grid h-full grid-cols-[minmax(0,1fr)] content-center gap-6 p-6 md:grid-cols-[1.6fr_1fr] md:gap-6 md:px-16 md:py-6">
        <div className="flex flex-col justify-center">
          <p className="flex w-fit items-center gap-2 rounded-full bg-[#d61f1f] px-3 py-1 text-xs font-bold">
            <span className="size-2 animate-pulse rounded-full bg-white" aria-hidden="true" />
            No ar agora, 24 horas
          </p>
          <h2 className="headline mt-3 text-[1.8rem] font-extrabold leading-[1.02] text-balance sm:text-[2.2rem]">
            Ouça a Rádio Conexão Católica ao vivo
          </h2>
          <OuvirSecao />
          <p className="mt-2 max-w-[50ch] text-white/90">
            Música católica, oração, Palavra de Deus e programação ao vivo. Aperte o play e ouça aqui no portal enquanto navega, ou leve a rádio no celular com o app.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <PlayButton variant="pill" label="Ouvir a rádio agora" className="pill-gold radio-banner-play" />
            <a href={SITE.app} target="_blank" rel="noopener" className="flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-[var(--manto)] hover:bg-white/90">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2M12 8v6M9.5 11.5 12 14l2.5-2.5" />
              </svg>
              Baixar o app grátis
            </a>
          </div>
          <a href={PAGINA_RADIO} target="_blank" rel="noopener" className="mt-3 w-fit text-sm font-semibold text-[var(--ouro)] underline underline-offset-4 hover:text-white">
            Visite a página da rádio: programação, locutores e pedidos
          </a>
        </div>

        <div className="relative flex items-center justify-center max-md:hidden">
          <div className="radio-banner-ondas absolute left-4 top-6 flex h-8 items-center gap-1.5" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <img src="/brand/mascote-fone-retrato.webp" alt="Mascote da Rádio Conexão Católica com fones de ouvido" className="max-h-[340px] w-auto rounded-2xl object-contain shadow-2xl ring-4 ring-white/15" />
        </div>
      </div>
    </section>
  );
}
