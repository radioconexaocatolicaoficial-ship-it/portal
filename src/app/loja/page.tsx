import type { Metadata } from "next";
import { metaDe } from "@/lib/seo-paginas";
import { LojaApp } from "@/components/loja/LojaApp";
import { PaginaHero } from "@/components/PaginaHero";
import { MascotAvatar } from "@/components/Mascot";
import { SITE } from "@/lib/site";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import "./loja.css";

export const metadata: Metadata = metaDe("/loja");

export default function LojaPage() {
  return (
    <main>
      <PaginaHero
        selo="Loja oficial"
        titulo="Loja da Rádio Conexão Católica"
        intro="Terços, livros e produtos oficiais da rádio. Escolha, pague com Pix, cartão ou combine pelo WhatsApp: cada compra ajuda a manter a evangelização no ar."
      />

      <div className="max-w-site">
        <LojaApp />

        <aside className="mt-12 flex flex-col gap-4 rounded-xl bg-[var(--nevoa)] p-6 md:flex-row md:items-center">
          <MascotAvatar who="roberto" className="size-16 bg-[linear-gradient(160deg,#2f6bdc,#061a4a)] object-top" />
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
