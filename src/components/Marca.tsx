/** Nome do portal: conexaocatolica.com (em degradê com os azuis da rádio). */
export function NomeMarca({ className = "" }: { className?: string }) {
  return (
    <span className={`cc-wordmark ${className}`}>
      conexaocatolica<span>.com</span>
    </span>
  );
}
