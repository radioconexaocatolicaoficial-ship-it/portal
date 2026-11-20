import { PaginaHero } from "./PaginaHero";

/** Cabeçalho padrão das páginas internas (modelo MKTCenter). `color` é mantido por compatibilidade. */
export function PageHeader({
  title,
  intro,
  selo,
  children,
}: {
  title: string;
  intro?: string;
  color?: string;
  selo?: string;
  children?: React.ReactNode;
}) {
  return (
    <PaginaHero selo={selo} titulo={title} intro={intro}>
      {children}
    </PaginaHero>
  );
}
