import Link from "next/link";
import { ImagemCard } from "@/components/ImagemCard";

export type CartaoSP = {
  id: string;
  href: string;
  externo: boolean;
  title: string;
  summary: string;
  image: string | null;
  when: string;
  date: string;
  fonte: string;
  f: "smp" | "radio" | "santos";
};

/** Conexão São Paulo: as últimas de cada fonte, já escolhidas no servidor (sem sorteio). */
export function NoticiasSP({ cartoes }: { cartoes: CartaoSP[] }) {
  return (
    <ul className="news4">
      {cartoes.map((n, i) => (
        <li key={n.id}>
          <Link className="n-card cartao-modal" href={n.href} {...(n.externo ? { target: "_blank", rel: "noopener" } : {})}>
            <div className={`n-cover ${n.f}${n.image ? " foto" : ""}`}>
              {n.image ? (
                <ImagemCard src={n.image} />
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 2v6M9 5h6M5 22V12l7-4 7 4v10M10 22v-5h4v5" />
                </svg>
              )}
            </div>
            <div className="n-body cm-texto">
              <h3>{n.title}</h3>
              {n.summary && <p>{n.summary}</p>}
              <time>
                {n.fonte} · {n.when}
              </time>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
