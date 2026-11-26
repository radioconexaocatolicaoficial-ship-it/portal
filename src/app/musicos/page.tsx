import type { Metadata } from "next";
import { metaDe } from "@/lib/seo-paginas";
import { Busca } from "@/components/musicas/Busca";
import { Calendario } from "@/components/musicas/Calendario";
import { GrupoOracao } from "@/components/musicas/GrupoOracao";
import { MontarMissa } from "@/components/musicas/MontarMissa";
import { SalmistaSecao } from "@/components/musicas/SalmistaSecao";
import { PaginaHero } from "@/components/PaginaHero";
import { getCalendario } from "@/lib/musicas";
import "../home.css";

export const metadata: Metadata = metaDe("/musicos");

const ATALHOS = [
  ["#calendario", "Calendário"],
  ["#salmista", "Salmista"],
  ["#meu-repertorio", "Meu repertório de missa"],
  ["#grupo-de-oracao", "Grupo de oração"],
  ["#meu-grupo", "Meu repertório do grupo"],
  ["#buscar", "Buscar música"],
] as const;

function Cabecalho({ id, eyebrow, titulo, texto }: { id: string; eyebrow: string; titulo: string; texto: string }) {
  return (
    <div className="mp-cab">
      <span className="eyebrow">{eyebrow}</span>
      <h2 id={id}>{titulo}</h2>
      <p className="lead">{texto}</p>
    </div>
  );
}

/** Espaço do Músico: cada seção em duas colunas (título e controles à esquerda, conteúdo à direita). */
export default async function MusicasPage() {
  const dias = await getCalendario();
  return (
    <main className="nd-home pt-0 mp-pagina">
      <PaginaHero
        selo="Formação"
        titulo="Espaço do Músico"
        intro="Para quem canta e toca: os cantos de cada celebração, o seu repertório de missa e mais de 5 mil cifras que mudam de tom, com versão simplificada."
      >
        <nav className="mp-atalhos" aria-label="Seções do Espaço do Músico">
          {ATALHOS.map(([href, nome]) => (
            <a key={href} href={href}>
              {nome}
            </a>
          ))}
        </nav>
      </PaginaHero>

      <section className="sec" id="calendario" aria-labelledby="calendario-titulo">
        <div className="max-w-site">
          <Calendario
            dias={dias}
            cabecalho={
              <Cabecalho
                id="calendario-titulo"
                eyebrow="Calendário litúrgico"
                titulo="Os cantos de cada celebração"
                texto="Toque num dia marcado para ver os cantos sugeridos para aquela missa, parte por parte."
              />
            }
          />
        </div>
      </section>

      <section className="sec sec-alt" id="salmista" aria-labelledby="salmista-titulo">
        <div className="max-w-site">
          <SalmistaSecao
            dias={dias}
            cabecalho={
              <Cabecalho
                id="salmista-titulo"
                eyebrow="Salmista"
                titulo="Salmos e melodias"
                texto="O salmo responsorial de cada dia para ler ou salmodiar, e mais de 2 mil melodias de todos os salmos, com vídeo, tom e cifra."
              />
            }
          />
        </div>
      </section>

      <section className="sec" id="meu-repertorio" aria-labelledby="repertorio-titulo">
        <div className="max-w-site">
          <MontarMissa
            dias={dias}
            cabecalho={
              <Cabecalho
                id="repertorio-titulo"
                eyebrow="Repertório"
                titulo="Meu repertório de missa"
                texto="Escolha a música e o tom de cada parte da missa. Salve, imprima a folha ou envie para o ministério de música pelo WhatsApp."
              />
            }
          />
        </div>
      </section>

      <section className="sec sec-alt" id="grupo-de-oracao" aria-labelledby="grupo-titulo">
        <div className="max-w-site">
          <GrupoOracao
            cabecalho={
              <Cabecalho
                id="grupo-titulo"
                eyebrow="Grupo de oração"
                titulo="Músicas para o grupo de oração"
                texto="Louvor, Espírito Santo, adoração, meditação e pregação. Toda música abre com a cifra que muda de tom."
              />
            }
          />
        </div>
      </section>

      <section className="sec" id="meu-grupo" aria-labelledby="meu-grupo-titulo">
        <div className="max-w-site">
          <MontarMissa
            tipo="grupo"
            cabecalho={
              <Cabecalho
                id="meu-grupo-titulo"
                eyebrow="Repertório"
                titulo="Meu repertório do grupo de oração"
                texto="Monte o encontro da acolhida ao envio: louvor, Espírito Santo, adoração, meditação e pregação. Salve, imprima ou envie para a equipe."
              />
            }
          />
        </div>
      </section>

      <section className="sec sec-alt" id="buscar" aria-labelledby="busca-t">
        <div className="max-w-site">
          <Busca
            cabecalho={<Cabecalho id="busca-t" eyebrow="Biblioteca" titulo="Buscar música" texto="Mais de 5 mil cantos com letra e cifra. Busque pelo nome ou filtre pelo momento da missa." />}
          />
        </div>
      </section>
    </main>
  );
}
