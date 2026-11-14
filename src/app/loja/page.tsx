import type { Metadata } from "next";
import { LojaApp } from "@/components/loja/LojaApp";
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
      <section className="relative overflow-hidden bg-[var(--noite)] text-white">
        <img src="/banners/loja.webp" alt="Interior de uma loja de artigos religiosos, com terços, imagens de santos e livros nas prateleiras" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--noite)] via-[var(--noite)]/80 to-transparent" />
        <div className="relative max-w-site py-12 md:py-16">
          <p className="text-sm font-semibold text-[var(--ouro)]">Loja oficial</p>
          <h1 className="headline mt-1 max-w-[16ch] text-[2.4rem] font-extrabold leading-[0.98] sm:text-[3.4rem]">Loja da Rádio Conexão Católica</h1>
          <p className="mt-3 max-w-[50ch] text-lg text-white/85">
            Terços, livros e produtos oficiais da rádio. Monte seu pedido aqui e finalize pelo WhatsApp: cada compra ajuda a manter a evangelização no ar.
          </p>
        </div>
      </section>

      <div className="max-w-site pt-8">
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
