import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { lerSite } from "@/lib/editor/site-dados";
import { REDES } from "./redes";
import { BannersRodape } from "./BannersRodape";
import { VideosDaRadio } from "./VideosDaRadio";
import { BotaoPreferencias } from "./privacidade/AvisoPrivacidade";



async function anoAtual() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const externo = (h: string) => h.startsWith("http");

/** Rodapé do modelo MKTCenter: marca, redes, três colunas e a linha legal. */
export async function Footer() {
  // Texto e colunas de links editados no painel (/admin › Rodapé)
  const [ano, { rodape }] = await Promise.all([anoAtual(), lerSite()]);
  return (
    <>
      <BannersRodape />
      <VideosDaRadio />
      <footer className="nd-foot">
        <div className="nd-foot-grid max-w-site">
          <div>
            <Image src="/modelo/logo.webp" alt="Rádio Conexão Católica" width={488} height={201} className="nd-foot-logo" />
            {rodape.texto && <p>{rodape.texto}</p>}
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
          {rodape.colunas.map((c) => (
            <nav key={c.id} aria-label={c.titulo}>
              <h2>{c.titulo}</h2>
              {c.links.map((l) =>
                externo(l.href) ? (
                  <a key={l.id} href={l.href} target="_blank" rel="noopener">
                    {l.nome}
                  </a>
                ) : l.href === "/app#instalar" ? (
                  // Instala o app ou abre o guia do aparelho (src/components/app/instalar.ts); sem JavaScript, abre /app.
                  <a key={l.id} href={l.href} data-instalar="">
                    {l.nome}
                  </a>
                ) : (
                  <Link key={l.id} href={l.href}>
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
