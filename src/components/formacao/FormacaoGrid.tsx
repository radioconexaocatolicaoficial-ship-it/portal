import Link from "next/link";
import { FORMACAO, type ItemFormacao } from "@/lib/formacao";

/** Grade de cartões de formação do modelo (ícone colorido, título e uma linha). */
export function FormacaoGrid({ itens = FORMACAO, titulo = "h3" }: { itens?: ItemFormacao[]; titulo?: "h2" | "h3" }) {
  const T = titulo;
  return (
    <ul className="nd-form-grid">
      {itens.map((f) => (
        <li key={f.u}>
          <Link href={f.u} className="nd-f-card">
            <span className="nd-f-ic" style={{ background: f.c }} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={f.ic} />
              </svg>
            </span>
            <span>
              <T>{f.t}</T>
              <p>{f.d}</p>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
