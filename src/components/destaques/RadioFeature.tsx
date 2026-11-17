import { PlayButton } from "@/components/player/PlayButton";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { SITE } from "@/lib/site";

const PAGINA_RADIO = "https://radio.conexaocatolica.com";

/** Primeiro banner da capa: a rádio ao vivo, com ouvir, baixar o app e visitar a página da rádio. */
export function RadioFeature() {
  return (
    <section aria-label="Destaque: Rádio Conexão Católica ao vivo" className="enf-banner radio-banner relative overflow-hidden bg-[var(--noite)] text-white max-sm:-mx-4 sm:rounded-lg">
      <img src="/destaques/radio-estudio.webp" alt="Microfone do estúdio da Rádio Conexão Católica" className="absolute inset-0 h-full w-full object-cover object-[70%_50%]" />
      <div className="radio-banner-sombra absolute inset-0" aria-hidden="true" />
      <div className="cnbb-conteudo relative flex h-full flex-col justify-center lg:max-w-[72%]">
        <p className="flex w-fit items-center gap-2 rounded-full bg-[#d61f1f] px-3 py-1 text-xs font-bold">
          <span className="size-2 animate-pulse rounded-full bg-white" aria-hidden="true" />
          No ar agora, 24 horas
        </p>
        <h2 className="headline mt-3 text-[1.9rem] font-extrabold leading-[1.02] text-balance sm:text-[2.3rem]">Ouça a Rádio Conexão Católica ao vivo</h2>
        <OuvirSecao className="text-white" />
        <p className="mt-2 max-w-[50ch] text-white/90">
          Música católica, oração e Palavra de Deus. Ouça aqui no portal enquanto navega ou leve a rádio no celular com o app.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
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
    </section>
  );
}
