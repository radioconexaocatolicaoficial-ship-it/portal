/**
 * Imagem de card, a mesma em todo o portal: preenche o quadro de ponta a ponta (cover), presa no topo.
 * Quando a proporção não bate com a do quadro, o que sobra sai embaixo (ou nas laterais), nunca em cima:
 * cabeças e as informações do alto dos cartazes ficam à vista. O tamanho do quadro vem de `className` ou do pai.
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
  return (
    <span className={`img-card ${className}`}>
      <img className="img-card-foto" src={src} alt={alt} loading={loading} decoding="async" referrerPolicy="no-referrer" />
    </span>
  );
}
