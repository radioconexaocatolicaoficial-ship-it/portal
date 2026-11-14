import { OuvirSecao } from "./a11y/Acessibilidade";

/** Cabeçalho padrão das páginas internas: traço de cor, título grande e uma frase de apoio. */
export function PageHeader({
  title,
  intro,
  color = "var(--manto)",
  children,
}: {
  title: string;
  intro?: string;
  color?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="page-header" style={{ "--ed": color } as React.CSSProperties}>
      <h1 className="headline text-[2.4rem] font-extrabold leading-[0.98] text-balance sm:text-[3.1rem]">{title}</h1>
      <OuvirSecao pagina />
      {intro && <p className="mt-3 max-w-[62ch] text-[1.05rem] text-[var(--tinta-2)]">{intro}</p>}
      {children}
    </header>
  );
}
