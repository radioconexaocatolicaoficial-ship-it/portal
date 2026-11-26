import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { BannersRodape } from "./BannersRodape";

const REDES = [
  {
    n: "Instagram",
    u: SITE.social.instagram,
    f: false,
    s: <><rect x="3" y="3" width="18" height="18" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" /></>,
  },
  { n: "YouTube", u: SITE.social.youtube, f: true, s: <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9L15.5 12z" /> },
  { n: "Facebook", u: SITE.social.facebook, f: true, s: <path d="M13.6 22v-8.2h2.8l.4-3.3h-3.2V8.4c0-.9.3-1.6 1.6-1.6H17V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.5v3.3h2.8V22z" /> },
  { n: "TikTok", u: SITE.social.tiktok, f: true, s: <path d="M16.6 2.5c.4 2.4 1.9 3.9 4.3 4.1v3.4a7.4 7.4 0 0 1-4.3-1.4v6.5a6 6 0 1 1-6-6c.3 0 .7 0 1 .1v3.5a2.6 2.6 0 1 0 1.8 2.4V2.5z" /> },
  { n: "WhatsApp", u: SITE.whatsapp, f: true, s: <path d="M20.5 3.5A11.8 11.8 0 0 0 1.9 17.7L.5 23.5l6-1.6A11.8 11.8 0 0 0 20.5 3.5zM12 21.3c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.6.9 1-3.5-.2-.4A9.4 9.4 0 1 1 12 21.3z" /> },
];

const RADIO = "https://radio.conexaocatolica.com";

const COLUNAS: { titulo: string; links: { nome: string; href: string; instalar?: true }[] }[] = [
  {
    titulo: "Ouça e reze",
    links: [
      { nome: "Rádio ao vivo", href: "/radio" },
      { nome: "Programação", href: `${RADIO}/#programacao` },
      { nome: "Liturgia do dia", href: "/liturgia" },
      { nome: "Bíblia Sagrada", href: "/biblia" },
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
      { nome: `WhatsApp ${SITE.whatsappLabel}`, href: SITE.whatsapp },
      { nome: "Caminhada da Ressurreição", href: `${RADIO}/caminhada` },
      { nome: "Loja", href: "/loja" },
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
