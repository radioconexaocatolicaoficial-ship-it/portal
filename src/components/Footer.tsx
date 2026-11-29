import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { REDES } from "./redes";
import { BannersRodape } from "./BannersRodape";
import { BotaoPreferencias } from "./privacidade/AvisoPrivacidade";



const RADIO = "https://radio.conexaocatolica.com";

const COLUNAS: { titulo: string; links: { nome: string; href: string; instalar?: true }[] }[] = [
  {
    titulo: "Ouça e reze",
    links: [
      { nome: "Rádio ao vivo", href: "/radio" },
      { nome: "Programação", href: `${RADIO}/#programacao` },
      { nome: "Liturgia do dia", href: "/liturgia" },
      { nome: "Reze o terço", href: "/terco/app" },
      { nome: "Bíblia Sagrada", href: "/biblia/app" },
      { nome: "Missas", href: "/missas" },
      { nome: "Formação", href: "/formacao" },
    ],
  },
  {
    titulo: "Notícias",
    links: [
      { nome: "Últimas notícias", href: "/noticias" },
      { nome: "São Miguel Paulista", href: "/dioceses" },
      { nome: "Santos", href: "/baixada-santista" },
      { nome: "Eventos", href: "/eventos" },
      { nome: "Podcasts", href: "/podcasts" },
    ],
  },
  {
    titulo: "A rádio",
    links: [
      { nome: "Sobre a Conexão Católica", href: "/sobre" },
      { nome: "Contato", href: "/contato" },
      { nome: `WhatsApp ${SITE.whatsappLabel}`, href: SITE.whatsapp },
      { nome: "Caminhada da Ressurreição", href: `${RADIO}/caminhada` },
      { nome: "Loja", href: "https://loja.conexaocatolica.com" },
      { nome: "Instalar o app", href: "/app#instalar", instalar: true },
    ],
  },
];

async function anoAtual() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const externo = (h: string) => h.startsWith("http");

/** Rodapé do modelo MKTCenter: marca, redes, três colunas e a linha legal. */
export async function Footer() {
  const ano = await anoAtual();
  return (
    <>
      <BannersRodape />
      <footer className="nd-foot">
        <div className="nd-foot-grid max-w-site">
          <div>
            <Image src="/modelo/logo.webp" alt="Rádio Conexão Católica" width={488} height={201} className="nd-foot-logo" />
            <p>Web rádio católica 24 horas, desde 5 de dezembro de 2013. Fruto da Caminhada da Ressurreição.</p>
            <ul className="nd-socials" aria-label="Redes sociais da rádio">
              {REDES.map((r) => (
                <li key={r.n}>
                  <a href={r.u} target="_blank" rel="noopener" aria-label={r.n}>
                    <svg viewBox="0 0 24 24" className={r.f ? "f" : undefined} aria-hidden="true">
                      {r.s}
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {COLUNAS.map((c) => (
            <nav key={c.titulo} aria-label={c.titulo}>
              <h2>{c.titulo}</h2>
              {c.links.map((l) =>
                externo(l.href) ? (
                  <a key={l.nome} href={l.href} target="_blank" rel="noopener">
                    {l.nome}
                  </a>
                ) : l.instalar ? (
                  // Instala o app ou abre o guia do aparelho (src/components/app/instalar.ts); sem JavaScript, abre /app.
                  <a key={l.nome} href={l.href} data-instalar="">
                    {l.nome}
                  </a>
                ) : (
                  <Link key={l.nome} href={l.href}>
                    {l.nome}
                  </Link>
                ),
              )}
            </nav>
          ))}
        </div>
        <div className="nd-foot-legal max-w-site">
          <span>© {ano} Rádio Conexão Católica</span>
          <span className="nd-foot-politicas">
            <Link href="/expediente">Expediente</Link> · <Link href="/politica-editorial">Política editorial</Link> · <Link href="/politica-de-privacidade">Privacidade</Link> · <BotaoPreferencias />
          </span>
          <span className="nd-foot-antigo">
            Experimente a nova versão{" "}
            {/* Instala o app ou abre o guia do aparelho (src/components/app/instalar.ts); sem JavaScript, abre /app */}
            <a href="/app#instalar" data-instalar="">
              baixando aqui
            </a>
          </span>
          <span>
            Desenvolvido por{" "}
            <a href="https://mktcenter.com.br" target="_blank" rel="noopener">
              MKTCenter Digital
            </a>
          </span>
        </div>
      </footer>
    </>
  );
}
