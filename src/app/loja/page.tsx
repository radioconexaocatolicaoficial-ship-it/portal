import type { Metadata } from "next";
import { LojaApp } from "@/components/loja/LojaApp";
import { PaginaHero } from "@/components/PaginaHero";
import { MascotAvatar } from "@/components/Mascot";
import { SITE } from "@/lib/site";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";

export const metadata: Metadata = {
  title: "Loja da Rádio Conexão Católica",
  description: "Terços, livros, camisetas e squeezes oficiais da Rádio Conexão Católica. Monte seu pedido e finalize pelo WhatsApp. Cada compra apoia a missão da rádio.",
  alternates: { canonical: "/loja" },
};

export default function LojaPage() {
  return (
    <main>
      <PaginaHero
        selo="Loja oficial"
        titulo="Loja da Rádio Conexão Católica"
        intro="Terços, livros e produtos oficiais da rádio. Monte seu pedido aqui e finalize pelo WhatsApp: cada compra ajuda a manter a evangelização no ar."
      />

      <div className="max-w-site">
        <LojaApp />

        <aside className="mt-12 flex flex-col gap-4 rounded-xl bg-[var(--nevoa)] p-6 md:flex-row md:items-center">
          <MascotAvatar who="sorriso" className="size-16" />
          <div className="flex-1">
            <h2 className="headline text-xl font-extrabold">Dúvidas sobre um produto?</h2>
            <OuvirSecao />
            <p className="text-[var(--tinta-2)]">Tamanhos, cores, entrega e pedidos para paróquias e grupos: fale com a equipe da rádio.</p>
          </div>
          <a href={SITE.whatsapp} className="pill-btn">Falar no WhatsApp</a>
        </aside>
      </div>
    </main>
  );
}
