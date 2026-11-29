import Link from "next/link";
import { Institucional } from "@/components/institucional/Institucional";
import { metaDe } from "@/lib/seo-paginas";
import { SITE } from "@/lib/site";

export const metadata = metaDe("/contato");

const REDES = [
  { nome: "Instagram da rádio", href: SITE.social.instagram },
  { nome: "Instagram da rádio no litoral", href: SITE.social.instagramLitoral },
  { nome: "Facebook", href: SITE.social.facebook },
  { nome: "YouTube", href: SITE.social.youtube },
  { nome: "TikTok", href: SITE.social.tiktok },
  { nome: "X", href: SITE.social.x },
];

export default function ContatoPage() {
  return (
    <Institucional
      caminho="/contato"
      selo="Institucional"
      titulo="Contato"
      intro="Pedidos de música e de oração, sugestões de pauta, divulgação de eventos, correções e anúncios: fale com a equipe da Rádio Conexão Católica pelos canais abaixo."
      atualizada="2026-11-28"
    >
      <h2>WhatsApp</h2>
      <p>
        <a href={SITE.whatsapp}>{SITE.whatsappLabel}</a>: o canal mais rápido para pedidos de música, intenções de oração e recados para a programação ao vivo.
      </p>

      <h2>E-mail</h2>
      <p>
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>: sugestões de pauta, divulgação de eventos da sua paróquia, parcerias, anúncios e pedidos de correção de
        notícias.
      </p>

      <h2>Redes sociais</h2>
      <ul>
        {REDES.map((r) => (
          <li key={r.href}>
            <a href={r.href} target="_blank" rel="noopener">
              {r.nome}
            </a>
          </li>
        ))}
      </ul>

      <h2>Correções</h2>
      <p>
        Encontrou um erro numa notícia? Envie o endereço da página e o que está errado pelo e-mail ou pelo WhatsApp. Veja como tratamos as correções na{" "}
        <Link href="/politica-editorial#correcoes">política editorial</Link>.
      </p>

      <h2>Divulgue seu evento</h2>
      <p>
        Eventos da sua paróquia ou movimento podem entrar na <Link href="/eventos">agenda de eventos</Link>: mande o cartaz, a data, o horário e o local pelo WhatsApp.
      </p>
    </Institucional>
  );
}
