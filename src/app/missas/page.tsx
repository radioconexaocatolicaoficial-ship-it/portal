import type { Metadata } from "next";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { SubMenuBaixada } from "@/components/baixada/BaixadaSantista";
import { EspacoLiturgicoCard } from "@/components/liturgico/EspacoLiturgicoCard";
import { DiocesesDestaque } from "@/components/missas/DiocesesDestaque";
import { NovenasDoCalendario } from "@/components/missas/NovenasDoCalendario";
import { MusicasCard } from "@/components/musicas/MusicasCard";
import { TopCard } from "@/components/news/Cards";
import { PaginaHero } from "@/components/PaginaHero";
import { getAgendaSantos } from "@/lib/agenda-santos";
import { montarDiocese, PADRAO } from "@/lib/dioceses-destaque";
import { getLiturgia } from "@/lib/liturgia";
import { getCalendario } from "@/lib/musicas";
import { getAllNews } from "@/lib/news";

export const metadata: Metadata = {
  title: "Missas na Catedral de São Miguel Paulista: horários, cantos e liturgia",
  description:
    "Horários das missas e confissões na Catedral de São Miguel Arcanjo, sede da Diocese de São Miguel Paulista, com cantos para a missa, leituras do dia, novenas e notícias sobre a Eucaristia.",
  alternates: { canonical: "/missas" },
};

const SECOES = [
  { id: "catedrais", label: "Catedral" },
  { id: "cantos", label: "Cantos e liturgia" },
  { id: "novenas", label: "Novenas" },
  { id: "noticias", label: "Notícias" },
];

const TEMA = /\bmissa|eucarist|santíssimo|adoração|celebração eucarística/i;
const NOVENA = /\bnovenas?\b/i;
const WHATSAPP_RADIO = "https://wa.me/5511961605164";

export default async function MissasPage() {
  const [news, lit, calendario, agenda, diocesesPadrao] = await Promise.all([
    getAllNews(),
    getLiturgia(),
    getCalendario(),
    getAgendaSantos(),
    Promise.all(PADRAO.slice(0, 1).map((id) => montarDiocese(id, null))),
  ]);

  const noticias = news.filter((a) => TEMA.test(`${a.title} ${a.summary}`));
  const cardsNoticias = [...noticias.filter((a) => a.image), ...noticias.filter((a) => !a.image)].slice(0, 8);

  // Novenas: as da agenda da diocese e as que estão nas notícias
  const daAgenda = agenda
    .filter((e) => NOVENA.test(e.titulo))
    .slice(0, 6)
    .map((e) => {
      const d = new Date(`${e.inicio}T12:00:00`);
      const fim = e.fim ? new Date(`${e.fim}T12:00:00`) : null;
      return {
        titulo: e.titulo,
        onde: "Diocese de Santos",
        quando: `${d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}${fim ? ` a ${fim.toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}` : ""}${e.hora ? `, ${e.hora.replace(/^0/, "").replace(":00", "h").replace(":", "h")}` : ""}`,
        link: e.link as string | null,
      };
    });
  const novenas = daAgenda;
  const noticiasNovena = news.filter((a) => NOVENA.test(`${a.title} ${a.summary}`)).slice(0, 4);

  return (
    <main>
      <SubMenuBaixada secoes={SECOES} marca="Missas" />
      <PaginaHero selo="Formação" titulo="Missas" intro="Horários das missas e confissões na Catedral de São Miguel Arcanjo, sede da Diocese de São Miguel Paulista, com cantos para a missa, liturgia do dia, novenas e notícias." />

      <div className="max-w-site">

        <section id="catedrais" className="dio-secao dio-secao-topo" aria-labelledby="mi-catedrais-t">
          <div className="section-title" style={{ "--ed": "var(--ouro-2)" } as React.CSSProperties}>
            <h2 id="mi-catedrais-t" className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">
              Missas na Catedral de São Miguel Paulista
            </h2>
            <OuvirSecao />
          </div>
          <DiocesesDestaque fixa inicial={diocesesPadrao.filter((d) => d !== null)} />
        </section>

        <section id="cantos" className="dio-secao" aria-labelledby="mi-cantos-t">
          <div className="section-title" style={{ "--ed": "var(--lit)" } as React.CSSProperties}>
            <h2 id="mi-cantos-t" className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">
              Músicas para a missa e Espaço Litúrgico
            </h2>
            <OuvirSecao />
          </div>
          <div className="mi-duas">
            <MusicasCard dias={calendario} />
            <EspacoLiturgicoCard lit={lit} />
          </div>
        </section>

        <section id="novenas" className="dio-secao" aria-labelledby="mi-novenas-t">
          <div className="section-title" style={{ "--ed": "var(--ouro-2)" } as React.CSSProperties}>
            <h2 id="mi-novenas-t" className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">
              Novenas
            </h2>
            <OuvirSecao />
          </div>
          <ul className="mi-novenas">
            {novenas.map((n) => {
              const corpo = (
                <>
                  <span className="mi-novena-selo">Novena</span>
                  <span className="mi-novena-titulo">{n.titulo}</span>
                  <span className="mi-novena-quando">{n.quando}</span>
                  <span className="mi-novena-onde">{n.onde}</span>
                </>
              );
              return (
                <li key={n.titulo + n.quando}>
                  {n.link ? (
                    <a href={n.link} target="_blank" rel="noopener" className="mi-novena">
                      {corpo}
                    </a>
                  ) : (
                    <div className="mi-novena">{corpo}</div>
                  )}
                </li>
              );
            })}
            <NovenasDoCalendario quantas={(4 - ((novenas.length + 1) % 4)) % 4 || 4} />
            <li>
              <a
                href={`${WHATSAPP_RADIO}?text=${encodeURIComponent("Olá! Quero divulgar a novena da minha paróquia no portal Conexão Católica.")}`}
                target="_blank"
                rel="noopener"
                className="mi-novena mi-novena-convite"
              >
                <span className="mi-novena-titulo">Sua paróquia vai fazer uma novena?</span>
                <span className="mi-novena-quando">Mande o nome, as datas e os horários pelo WhatsApp da rádio que a gente divulga aqui.</span>
                <span className="mi-novena-cta">Divulgar a novena</span>
              </a>
            </li>
          </ul>
          {noticiasNovena.length > 0 && (
            <ul className="dio-noticias-grade">
              {noticiasNovena.map((a) => (
                <li key={a.id}>
                  <TopCard article={a} />
                </li>
              ))}
            </ul>
          )}
        </section>

        {cardsNoticias.length > 0 && (
          <section id="noticias" className="dio-secao" aria-labelledby="mi-noticias-t">
            <div className="section-title" style={{ "--ed": "var(--lit)" } as React.CSSProperties}>
              <h2 id="mi-noticias-t" className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">
                Notícias sobre a Santa Missa
              </h2>
              <OuvirSecao />
            </div>
            <ul className="dio-noticias-grade">
              {cardsNoticias.map((a) => (
                <li key={a.id}>
                  <TopCard article={a} />
                </li>
              ))}
            </ul>
          </section>
        )}

      </div>
    </main>
  );
}
