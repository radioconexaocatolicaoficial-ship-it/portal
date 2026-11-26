import Link from "next/link";
import { type Liturgia, liturgicalColor } from "@/lib/liturgia";
import { CalendarioLeituras } from "./CalendarioLeituras";

/**
 * Espaço Litúrgico na capa (no lugar do cartão da Diocese de Santos): a celebração de hoje
 * e o calendário do mês, em que qualquer dia (passado, de hoje ou futuro) abre as leituras daquela data.
 */
export function EspacoLiturgicoCard({ lit }: { lit: Liturgia | null }) {
  const cor = liturgicalColor(lit?.cor);
  return (
    <section className="diocese-card liturgico-card text-white" style={{ "--el-cor": cor.hex } as React.CSSProperties} aria-labelledby="liturgico-card-t">
      <svg viewBox="0 0 24 24" className="musicas-card-nota" aria-hidden="true" fill="currentColor">
        <path d="M4 5.5C4 4.67 4.67 4 5.5 4H11v15.5H5.5A1.5 1.5 0 0 1 4 18V5.5ZM13 4h5.5c.83 0 1.5.67 1.5 1.5V18c0 .83-.67 1.5-1.5 1.5H13V4Z" />
      </svg>
      <div className="ec-card">
        <div className="ec-card-info">
          <h2 id="liturgico-card-t" className="headline text-[1.3rem] font-extrabold leading-tight">
            Espaço Litúrgico
          </h2>
          <p className="ec-card-hoje">
            {lit ? (
              <>
                <span className="font-bold text-[var(--ouro)]">Hoje:</span> {lit.liturgia}
                <span className="el-card-cor">
                  <span aria-hidden="true" />
                  Cor {cor.label}
                </span>
              </>
            ) : (
              "As leituras de cada dia, para leitores e comentaristas."
            )}
          </p>
          <div className="ec-card-botoes">
            <Link href="/espaco-liturgico#leituras" className="pill-btn pill-gold">
              Leituras de hoje
            </Link>
          </div>
          <p className="el-card-links">
            <Link href="/espaco-liturgico#formacao" className="ec-card-busca">
              Formação do leitor
            </Link>
            <Link href="/espaco-liturgico#lecionario" className="ec-card-busca">
              Como no Lecionário
            </Link>
          </p>
        </div>
        <CalendarioLeituras />
      </div>
    </section>
  );
}
