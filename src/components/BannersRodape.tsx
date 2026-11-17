import { PromoBanner, PROMOS } from "./PromoBanner";

/** Banner do diretor executivo da rádio, com link para o site dele. */
export function BannerRobertoPires({ foto = "/banners/roberto-pires.webp", className = "" }: { foto?: string; className?: string }) {
  return (
    <a href="https://robertopires.com.br" target="_blank" rel="noopener" className={`banner-rp ${className}`} aria-label="Roberto Pires, diretor executivo da Rádio Conexão Católica: conheça o site">
      <span className="banner-rp-texto">
        <span className="banner-rp-cargo">Diretor executivo da Rádio Conexão Católica</span>
        <span className="banner-rp-nome">Roberto Pires</span>
        <span className="banner-rp-frase">Empreendedorismo, inovação e Cidades Inteligentes para a Zona Leste de São Paulo.</span>
        <span className="banner-rp-botao">Conheça o site</span>
      </span>
      <img src={foto} alt="" width={447} height={560} loading="lazy" className="banner-rp-foto" />
    </a>
  );
}

/** Dois banners lado a lado antes do rodapé de todas as páginas. */
export function BannersRodape() {
  return (
    <section aria-label="Banners" className="banners-rodape max-w-site">
      <BannerRobertoPires />
      <PromoBanner promo={PROMOS.pousada} />
    </section>
  );
}
