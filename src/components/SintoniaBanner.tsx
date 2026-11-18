import { OuvirSecao } from "@/components/a11y/Acessibilidade";

const SITE_CAMINHADA = "https://www.caminhadadaressurreicao.com/";
const INSTAGRAM_CAMINHADA = "https://www.instagram.com/caminhadadaressurreicao/";
const PAGINA_RADIO = "https://radio.conexaocatolica.com/caminhada";

/**
 * Banner da Caminhada da Ressurreição: largura total da tela e foto de fundo fixa (a página rola por cima).
 * Fonte: site oficial caminhadadaressurreicao.com (logo e foto do evento).
 * A Rádio Conexão Católica nasceu da transmissão da Caminhada (2010 a 2013).
 */
export function SintoniaBanner() {
  return (
    <section aria-label="Caminhada da Ressurreição" className="sintonia-banner relative overflow-hidden text-white">
      <div className="caminhada-bg absolute inset-0" role="img" aria-label="Foto de fundo: fiéis diante do palco da Caminhada da Ressurreição, à noite" />
      <div className="absolute inset-0 bg-gradient-to-b from-[rgb(18_60_156/0.9)] to-[rgb(30_95_216/0.8)]" aria-hidden="true" />

      <div className="relative flex max-w-site flex-col items-center gap-8 py-14 text-center md:flex-row md:justify-center md:gap-14 md:py-16 md:text-left">
        <img
          src="/banners/caminhada-logo.webp"
          alt="Logo da Caminhada da Ressurreição: Cristo ressuscitado de braços abertos"
          width={400}
          height={400}
          loading="lazy"
          className="size-32 shrink-0 drop-shadow-[0_6px_18px_rgb(0_0_0/0.35)] md:size-44"
        />
        <div className="max-w-[44rem]">
          <p className="text-sm font-bold text-white/80">Diocese de São Miguel Paulista, desde 1984</p>
          <h2 className="headline mt-1 text-[2.2rem] font-extrabold leading-none sm:text-[2.8rem]">Caminhada da Ressurreição</h2>
          <OuvirSecao />
          <p className="mt-2 text-white/85">
            Na madrugada do Sábado de Aleluia, milhares de fiéis caminham 13 km da Basílica da Penha até São Miguel Paulista, com oração e bandas católicas, para
            celebrar Cristo ressuscitado na Missa ao amanhecer.
          </p>
          <p className="mt-3 font-semibold text-[var(--ouro)]">A Rádio Conexão Católica é fruto da Caminhada da Ressurreição: nasceu da transmissão do evento, em 2013.</p>
          <p className="mt-2 text-sm text-white/80">Próxima Caminhada: noite de 27 de março de 2027, Sábado de Aleluia.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
            <a href={PAGINA_RADIO} className="pill-btn pill-gold px-6 py-3 text-base">
              Conheça a Caminhada
            </a>
            <a href={SITE_CAMINHADA} target="_blank" rel="noopener" className="pill-btn pill-outline px-6 py-3 text-base">
              Site oficial
            </a>
            <a href={INSTAGRAM_CAMINHADA} target="_blank" rel="noopener" className="pill-btn pill-outline px-6 py-3 text-base">
              Instagram
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
