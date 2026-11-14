import { Countdown } from "./Countdown";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";

/**
 * Destaque da capa: ENF 2027 (Encontro Nacional de Formação da RCC Brasil), no banner grande
 * da esquerda. Informações do site oficial: rccbrasil.org.br/enf-2027-encontro-nacional-de-formacao-para-servos/
 * Depois do evento (24/01/2027), troque <EnfFeature /> por <LeadCard article={lead} /> em src/app/page.tsx.
 *
 * Composição simétrica: duas colunas de mesma largura separadas por uma linha.
 * Esquerda (centralizada): selo, logo e contagem regressiva. Direita: chamada, dados e botões.
 */
export const ENF = {
  inicio: "2027-01-20T08:00:00-03:00",
  inscricao: "https://enf2027.agendacatolica.com",
  saibaMais: "https://rccbrasil.org.br/enf-2027-encontro-nacional-de-formacao-para-servos/",
};

export function EnfFeature() {
  return (
    <section aria-label="Destaque: ENF 2027" className="enf-banner relative overflow-hidden bg-[#0b3b4a] text-white max-sm:-mx-4 sm:rounded-lg">
      <img src="/destaques/enf-2027-fundo.webp" alt="Fundo do banner do ENF 2027, em tons de verde-azulado" className="absolute inset-0 h-full w-full object-cover opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-br from-[#0b3b4a] via-[#0b3b4a]/92 to-[#0f6a5a]/80" />

      <div className="relative grid h-full grid-cols-[minmax(0,1fr)] content-center gap-6 p-6 md:grid-cols-2 md:gap-0 md:p-8">
        {/* Esquerda: identidade do evento */}
        <div className="flex flex-col items-center justify-center gap-4 text-center md:pr-8">
          <p className="rounded-full bg-[var(--ouro)] px-3 py-1 text-xs font-bold text-[var(--noite)]">Destaque · RCC Brasil</p>
          <img
            src="/destaques/enf-2027-logo.webp"
            alt="ENF 2027, Encontro Nacional de Formação para Servos, 25 anos"
            width={720}
            height={448}
            className="w-full max-w-[290px]"
          />
          <Countdown target={ENF.inicio} className="justify-center" />
        </div>

        {/* Direita: chamada, dados e ações */}
        <div className="flex flex-col justify-center md:border-l md:border-white/15 md:pl-8">
          <h2 className="headline text-[1.75rem] font-extrabold leading-[1.02] text-balance sm:text-[2.1rem]">Há 25 anos, um chamado nos une!</h2>
          <OuvirSecao />
          <p className="mt-2 text-white/90">Formados para propagar o “Fogo Sagrado”. Edição jubilar: 25 anos de ENF e 60 anos da RCC.</p>

          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-white/10 p-3">
              <dt className="text-xs text-white/70">Quando</dt>
              <dd className="headline mt-0.5 text-lg font-extrabold leading-tight">20 a 24 de janeiro de 2027</dd>
            </div>
            <div className="rounded-lg bg-white/10 p-3">
              <dt className="text-xs text-white/70">Onde</dt>
              <dd className="headline mt-0.5 text-lg font-extrabold leading-tight">Aparecida (SP)</dd>
              <dd className="mt-0.5 text-[0.7rem] leading-tight text-white/75">Centro de Eventos Pe. Vítor Coelho de Almeida</dd>
            </div>
          </dl>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <a href={ENF.inscricao} target="_blank" rel="noopener" className="pill-btn pill-gold justify-center px-3 py-3 text-center">
              Fazer inscrição
            </a>
            <a href={ENF.saibaMais} target="_blank" rel="noopener" className="flex items-center justify-center rounded-full border border-white/45 px-3 py-3 text-center text-sm font-bold hover:bg-white/10">
              Saiba mais
            </a>
          </div>
          <p className="mt-3 text-center text-xs text-white/70">Lote Tenda a R$ 150, com vagas limitadas.</p>
        </div>
      </div>
    </section>
  );
}
