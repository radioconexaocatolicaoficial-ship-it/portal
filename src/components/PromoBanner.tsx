import Link from "next/link";
import { SITE } from "@/lib/site";

type Promo = { href: string; src: string; alt: string; label?: string; width: number; height: number; external?: boolean };

/** Banners do site da rádio. `label` identifica patrocínio, para o leitor saber que é anúncio. */
export const PROMOS = {
  app: {
    href: SITE.app,
    src: "/banners/app.webp",
    alt: "Novo app da Rádio Conexão Católica: baixe agora e leve a rádio com você",
    width: 1024,
    height: 359,
    external: true,
  },
  pousada: {
    href: "https://pousadasaojosedeanchieta.com.br",
    src: "/banners/pousada.webp",
    alt: "Pousada São José de Anchieta: acolhimento, fé e tranquilidade, a poucos passos do Santuário Nacional de São José de Anchieta",
    label: "Patrocínio",
    width: 1024,
    height: 360,
    external: true,
  },
} satisfies Record<string, Promo>;

export function PromoBanner({ promo, className = "" }: { promo: Promo; className?: string }) {
  const img = <img src={promo.src} alt={promo.alt} width={promo.width} height={promo.height} loading="lazy" />;
  const label = promo.label && <span className="promo-label">{promo.label}</span>;
  return promo.external ? (
    <a href={promo.href} target="_blank" rel={promo.label ? "sponsored noopener" : "noopener"} className={`promo-banner ${className}`}>
      {img}
      {label}
    </a>
  ) : (
    <Link href={promo.href} className={`promo-banner ${className}`}>
      {img}
      {label}
    </Link>
  );
}
