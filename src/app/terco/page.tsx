import type { Metadata } from "next";
import { PaginaHero } from "@/components/PaginaHero";
import { TercoDigital } from "@/components/terco/TercoDigital";
import { metaDe } from "@/lib/seo-paginas";
import "../home.css";

export const metadata: Metadata = metaDe("/terco");

const PERGUNTAS = [
  {
    p: "Quais mistérios rezar hoje?",
    r: "Segunda e sábado: Gozosos. Terça e sexta: Dolorosos. Quarta e domingo: Gloriosos. Quinta-feira: Luminosos. O terço digital já abre nos mistérios do dia.",
  },
  {
    p: "Como funciona o “Rezar guiado”?",
    r: "A voz do seu aparelho reza cada oração e passa sozinha para a próxima conta. Você pode pausar quando quiser e escolher o ritmo da voz.",
  },
  {
    p: "O que é rezar “em dupla”?",
    r: "Como num terço em comunidade: a voz puxa a primeira parte da Ave-Maria, do Pai-Nosso e do Glória, e espera em silêncio você responder a segunda parte.",
  },
  {
    p: "Meu progresso fica salvo?",
    r: "Sim, neste aparelho: se você parar no meio, o terço volta de onde parou no mesmo dia. A sua intenção e a quantidade de terços rezados também ficam guardadas.",
  },
];

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: PERGUNTAS.map((q) => ({ "@type": "Question", name: q.p, acceptedAnswer: { "@type": "Answer", text: q.r } })),
};

/** Página do terço digital: o terço em tela própria e as dúvidas comuns. */
export default function TercoPage() {
  return (
    <main className="nd-home pt-0">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
      <PaginaHero
        selo="Devocionário"
        titulo="Terço digital"
        intro="Reze o Santo Terço ou o Terço da Misericórdia conta por conta, com a voz guiando, em dupla ou em silêncio. A tela não apaga até o Amém."
      />
      <section className="sec" id="rezar" aria-label="Terço digital">
        <div className="max-w-site">
          {/* Entrada no app do terço: tela cheia, voz natural, rezar em dupla e música para meditar */}
          <div className="tdg-entrar">
            <div>
              <b>App do terço</b>
              <span>Tela cheia, voz natural, música para meditar e a opção de rezar em dupla.</span>
            </div>
            <div className="tdg-entrar-botoes">
              <a className="btn btn-gold" href="/terco/app?dupla=1">
                Reze em dupla
              </a>
              <a className="btn btn-soft" href="/terco/app">
                Entrar no app do terço
              </a>
            </div>
          </div>
          <TercoDigital id="terco-pagina" />
        </div>
      </section>
      <section className="sec sec-alt" id="duvidas" aria-labelledby="duvidas-titulo">
        <div className="max-w-site">
          <div className="sec-head">
            <div>
              <span className="eyebrow">Dúvidas</span>
              <h2 id="duvidas-titulo">Como rezar com o terço digital</h2>
            </div>
          </div>
          <div className="tdg-faq">
            {PERGUNTAS.map((q) => (
              <article key={q.p}>
                <h3>{q.p}</h3>
                <p>{q.r}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
