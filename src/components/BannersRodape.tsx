import { PromoBanner, PROMOS } from "./PromoBanner";

/** Os dois banners (app da rádio e o patrocínio da pousada), lado a lado antes do rodapé de todas as páginas. */
export function BannersRodape() {
  return (
    <section aria-label="Banners da rádio" className="banners-rodape max-w-site">
      <PromoBanner promo={PROMOS.app} />
      <PromoBanner promo={PROMOS.pousada} />
    </section>
  );
}
