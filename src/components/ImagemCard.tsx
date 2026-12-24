import { focoDe } from "@/lib/foco-imagens";

/**
 * Imagem de card, a mesma em todo o portal: preenche o quadro de ponta a ponta (cover), sem mudar o tamanho do card.
 * A parte que aparece é escolhida imagem por imagem em lib/foco-imagens.ts (rostos e títulos à vista);
 * sem escolha, a imagem fica presa perto do topo. O tamanho do quadro vem de `className` ou do pai.
 */
export function ImagemCard({
  src,
  alt = "",
  className = "",
  loading = "lazy",
}: {
  src: string;
  alt?: string;
  className?: string;
  loading?: "lazy" | "eager";
}) {
  const foco = focoDe(src);
  return (
    <span className={`img-card ${className}`}>
      <img className="img-card-foto" style={foco ? ({ "--foco": foco } as React.CSSProperties) : undefined} src={src} alt={alt} loading={loading} decoding="async" referrerPolicy="no-referrer" />
    </span>
  );
}
