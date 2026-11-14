/**
 * Marca do portal: "conexão+". O "+" é uma cruz dourada (haste vertical mais longa),
 * unindo a linguagem das marcas digitais (Globoplay, Disney+) ao símbolo cristão.
 */
export function Wordmark({ size = "md", tone = "dark", tagline = false }: { size?: "sm" | "md" | "lg"; tone?: "dark" | "light"; tagline?: boolean }) {
  const text = size === "lg" ? "text-[2.6rem]" : size === "sm" ? "text-[1.55rem]" : "text-[2rem]";
  const cross = size === "lg" ? "h-[2.35rem]" : size === "sm" ? "h-[1.4rem]" : "h-[1.8rem]";
  return (
    <span className="inline-flex flex-col leading-none">
      <span className={`wordmark ${text} ${tone === "light" ? "text-white" : "text-[var(--acento)]"}`}>
        conexão
        <svg viewBox="0 0 20 28" className={`wordmark-cross ${cross}`} aria-hidden="true">
          <rect x="7" y="0" width="6" height="28" rx="2.2" />
          <rect x="0" y="7" width="20" height="6" rx="2.2" />
        </svg>
      </span>
      {tagline && (
        <span className={`mt-1 text-[0.68rem] font-semibold ${tone === "light" ? "text-white/70" : "text-[var(--tinta-3)]"}`}>
          portal católico · rádios ao vivo
        </span>
      )}
    </span>
  );
}
