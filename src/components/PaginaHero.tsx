import { HeroRadio } from "./home/HeroRadio";
import "../app/home.css";

/**
 * Topo das páginas internas: o MESMO banner da página inicial (modelo), só com o título da página.
 * Ocupa a largura toda da tela mesmo quando a página está dentro do contêiner do site.
 */
export function PaginaHero({
  selo,
  titulo,
  intro,
  children,
  id,
}: {
  selo?: string;
  titulo: string;
  intro?: React.ReactNode;
  children?: React.ReactNode;
  id?: string;
}) {
  return (
    <div className="nd-home nd-hero-pg" id={id}>
      <HeroRadio titulo={titulo} selo={selo} intro={intro}>
        {children}
      </HeroRadio>
    </div>
  );
}
