import { SITE } from "@/lib/site";
import { PlayButton } from "./player/PlayButton";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";

/**
 * Banner "a sintonia de vida no ar", igual ao do site da rádio: largura total da tela
 * e foto de fundo fixa (a página rola por cima dela).
 * Foto: Basílica de São Pedro, por Alvesgaspar, CC BY-SA 4.0 (Wikimedia Commons). O crédito é obrigatório.
 */
export function SintoniaBanner() {
  return (
    <section aria-label="Rádio Conexão Católica: a sintonia de vida no ar" className="sintonia-banner relative overflow-hidden text-white">
      <div className="sintonia-bg absolute inset-0" role="img" aria-label="Foto de fundo: fachada da Basílica de São Pedro, no Vaticano" />
      <div className="absolute inset-0 bg-gradient-to-b from-[rgb(18_60_156/0.9)] to-[rgb(30_95_216/0.8)]" aria-hidden="true" />

      <div className="relative flex max-w-site flex-col items-center gap-8 py-14 text-center md:flex-row md:justify-center md:gap-14 md:py-16 md:text-left">
        <img src="/brand/logo.png" alt="Rádio Conexão Católica" className="h-24 w-auto drop-shadow-[0_6px_18px_rgb(0_0_0/0.35)] md:h-32" />
        <div>
          <p className="text-sm font-bold text-white/80">Web rádio católica</p>
          <h2 className="headline mt-1 text-[2.2rem] font-extrabold leading-none sm:text-[2.8rem]">a sintonia de vida no ar</h2>
          <OuvirSecao />
          <p className="mt-2 text-white/85">Levando a Boa Nova para todos os cantos.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
            <PlayButton variant="pill" label="Ouvir ao vivo" className="pill-outline px-6 py-3 text-base" />
            <a href={SITE.app} target="_blank" rel="noopener" className="pill-btn pill-gold px-6 py-3 text-base">
              Baixar no Google Play
            </a>
          </div>
        </div>
      </div>

      <a
        href="https://commons.wikimedia.org/wiki/File:Basilica_di_San_Pietro_in_Vaticano_September_2015-1a.jpg"
        target="_blank"
        rel="noopener"
        className="absolute bottom-2 right-3 text-[0.65rem] text-white/55 hover:text-white"
      >
        Foto: Alvesgaspar, CC BY-SA 4.0
      </a>
    </section>
  );
}
