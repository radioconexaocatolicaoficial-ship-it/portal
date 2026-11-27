import Link from "next/link";
import { brl, PRODUTOS, type Produto } from "@/lib/loja";

/** Card de produto da vitrine: foto em destaque, categoria, selo, preço e botão de compra. */
export function ProductTile({ p }: { p: Produto }) {
  return (
    <Link href={`https://loja.conexaocatolica.com/#${p.slug}`} className="product-card product-card--compact group">
      <div className="product-media">
        <img src={p.imagem} alt={p.nome} loading="lazy" className="product-img" />
        <span className="product-cat">{p.categoria}</span>
        {p.destaque && <span className="product-badge">Mais pedido</span>}
      </div>
      <div className="flex flex-1 flex-col px-4 pb-3 pt-3">
        <h3 className="headline line-clamp-2 text-[1.08rem] font-bold leading-tight text-[var(--tinta)]">{p.nome}</h3>
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          {p.preco === null ? (
            <span className="rounded-full bg-[var(--nevoa)] px-3 py-1 text-sm font-semibold text-[var(--acento)]">Sob consulta</span>
          ) : (
            <span className="leading-none">
              <span className="block text-[0.7rem] font-semibold text-[var(--tinta-3)]">por</span>
              <span className="headline text-[1.6rem] font-extrabold text-[var(--acento)]">{brl(p.preco)}</span>
            </span>
          )}
          <span className="product-add" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}

/**
 * Vitrine da loja: card de abertura com a foto da loja + produtos em destaque.
 * Usada na capa e nas páginas das rádios.
 */
export function ShopShowcase({ count = 4 }: { count?: number }) {
  const destaques = [...PRODUTOS.filter((p) => p.destaque), ...PRODUTOS.filter((p) => !p.destaque)].slice(0, count);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <Link href="https://loja.conexaocatolica.com" className="shop-hero group">
        <img src="/banners/loja.webp" alt="Interior de uma loja de artigos religiosos, com terços, imagens de santos e livros nas prateleiras" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--noite)] via-[var(--noite)]/70 to-[var(--noite)]/10" />
        <div className="relative mt-auto p-6 text-white">
          <p className="text-sm font-semibold text-[var(--ouro)]">Loja oficial</p>
          <h3 className="headline mt-1 text-[2rem] font-extrabold leading-[1.02]">Terços, livros e produtos da rádio</h3>
          <p className="mt-2 text-sm text-white/85">Cada compra ajuda a manter a evangelização no ar, 24 horas por dia.</p>
          <span className="pill-btn pill-gold mt-5">Ver a loja completa</span>
        </div>
      </Link>

      <ul className="snap-row sm:grid-cols-2 sm:gap-5">
        {destaques.map((p) => (
          <li key={p.slug} className="flex">
            <ProductTile p={p} />
          </li>
        ))}
      </ul>
    </div>
  );
}
