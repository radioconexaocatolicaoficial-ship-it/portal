/**
 * Imagem de card em duas camadas, a mesma em todo o portal:
 * - fundo: a própria imagem ampliada para cobrir o quadro, desfocada e um pouco mais escura;
 * - por cima: a imagem original inteira (contain), centralizada, sem corte nem distorção.
 * Assim o quadro fica preenchido de ponta a ponta sem cortar cabeças, textos ou logotipos,
 * seja a foto vertical, horizontal ou quadrada. O tamanho do quadro vem de `className` ou do pai.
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
      <img className="img-card-fundo" src={src} alt="" aria-hidden="true" loading={loading} decoding="async" referrerPolicy="no-referrer" />
      <img className="img-card-foto" src={src} alt={alt} loading={loading} decoding="async" referrerPolicy="no-referrer" />
    </span>
  );
}
