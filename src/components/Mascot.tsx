import { SITE } from "@/lib/site";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";

/** Os mascotes da Rádio Conexão Católica. O Roberto é o mascote oficial da rádio. */
export const MASCOTS = {
  roberto: {
    full: "/brand/mascote-roberto.webp",
    portrait: "/brand/mascote-roberto-retrato.webp",
    alt: "Roberto, mascote oficial da Rádio Conexão Católica, com camisa polo azul da rádio",
  },
  fone: {
    full: "/brand/mascote-fone.webp",
    portrait: "/brand/mascote-fone-retrato.webp",
    alt: "Mascote da Rádio Conexão Católica com fone de ouvido, no estúdio",
  },
  sorriso: {
    full: "/brand/mascote-sorriso.webp",
    portrait: "/brand/mascote-sorriso-retrato.webp",
    alt: "Mascote da Rádio Conexão Católica sorrindo, no estúdio",
  },
} as const;

export type MascotId = keyof typeof MASCOTS;

/** Retrato redondo (cabeça e tronco). */
export function MascotAvatar({ who, className = "size-12", }: { who: MascotId; className?: string; decorative?: boolean }) {
  return (
    <img
      src={MASCOTS[who].portrait}
      alt={MASCOTS[who].alt}
      width={400}
      height={400}
      loading="lazy"
      className={`shrink-0 rounded-full object-cover ring-2 ring-white ${className}`}
    />
  );
}

/** Corpo inteiro com as bordas esfumadas, para se fundir ao fundo escuro. */
export function MascotFigure({ who, className = "" }: { who: MascotId; className?: string }) {
  return (
    <img
      src={MASCOTS[who].full}
      alt={MASCOTS[who].alt}
      width={768}
      height={1152}
      loading="lazy"
      decoding="async"
      className={`mascot-fade pointer-events-none select-none object-contain object-bottom ${className}`}
    />
  );
}

/** Faixa "Peça sua música": os dois mascotes chamando o ouvinte para o WhatsApp. */
export function RequestBand({ className = "" }: { className?: string }) {
  return (
    <section
      aria-label="Peça sua música"
      className={`relative overflow-hidden rounded-2xl bg-[var(--noite)] text-white ${className}`}
    >
      <div className="grid items-end gap-6 md:grid-cols-[1fr_auto]">
        <div className="p-6 md:p-10">
          <p className="text-sm font-semibold text-[var(--ouro)]">No ar com você</p>
          <h2 className="headline mt-1 text-[2rem] font-extrabold leading-[1.02] text-balance md:text-[2.6rem]">
            Peça sua música, mande sua intenção de oração
          </h2>
          <OuvirSecao />
          <p className="mt-3 max-w-[52ch] text-white/80">
            A equipe da Rádio Conexão Católica lê as mensagens ao vivo. Mande pelo WhatsApp o nome da música, sua cidade e por quem quer rezar.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a href={SITE.whatsapp} className="rounded-full bg-[#25d366] px-5 py-3 font-bold text-[#062b16]">
              Mandar mensagem no WhatsApp
            </a>
            <span className="text-sm text-white/70">{SITE.whatsappLabel}</span>
          </div>
        </div>
        <div className="flex h-56 items-end justify-center gap-0 md:h-80 md:pr-6">
          <MascotFigure who="sorriso" className="h-full w-auto" />
          <MascotFigure who="fone" className="-ml-10 h-[92%] w-auto" />
        </div>
      </div>
    </section>
  );
}
