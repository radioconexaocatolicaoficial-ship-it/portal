/** Cabeçalho das páginas internas no estilo do modelo: faixa azul-marinho de ponta a ponta, selo, título e frase de apoio. */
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
    <header className="nd-pg-hero" id={id}>
      <div className="nd-pg-aneis" aria-hidden="true">
        <i />
        <i />
      </div>
      <div className="max-w-site nd-pg-in">
        {selo && <span className="nd-eyebrow">{selo}</span>}
        <h1>{titulo}</h1>
        {intro && <p>{intro}</p>}
        {children && <div className="nd-pg-acoes">{children}</div>}
      </div>
    </header>
  );
}
