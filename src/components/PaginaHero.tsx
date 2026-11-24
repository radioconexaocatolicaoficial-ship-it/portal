import { CartaoAoVivo } from "./home/CartaoAoVivo";
import "../app/home.css";

/**
 * Cabeçalho das páginas internas no estilo do modelo: faixa azul-marinho de ponta a ponta,
 * selo, título e frase de apoio à esquerda e, à direita, o cartão "Ao vivo agora / A seguir" da rádio.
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
    <header className="nd-pg-hero" id={id}>
      <div className="max-w-site nd-pg-in">
        <div className="nd-pg-txt">
          {selo && <span className="nd-eyebrow">{selo}</span>}
          <h1>{titulo}</h1>
          {intro && <p>{intro}</p>}
          {children && <div className="nd-pg-acoes">{children}</div>}
        </div>
        {/* .nd-home traz os estilos do cartão (os mesmos do topo da página inicial) */}
        <div className="nd-home nd-pg-aovivo">
          <CartaoAoVivo />
        </div>
      </div>
    </header>
  );
}
