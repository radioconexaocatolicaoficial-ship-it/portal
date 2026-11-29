import Link from "next/link";
import { breadcrumbLd, JsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";

/** Páginas institucionais (sobre, contato, políticas): cabeçalho, trilha e texto corrido no padrão do portal. */
export function Institucional({
  caminho,
  selo,
  titulo,
  intro,
  atualizada,
  children,
}: {
  caminho: string;
  selo: string;
  titulo: string;
  intro: string;
  /** Data da última revisão do texto (AAAA-MM-DD). */
  atualizada?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="max-w-site pt-8">
      <JsonLd data={breadcrumbLd([["Início", "/"], [titulo, caminho]])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", url: `${SITE.url}${caminho}`, name: titulo, description: intro, inLanguage: "pt-BR", isPartOf: { "@id": `${SITE.url}/#site` }, publisher: { "@id": `${SITE.url}/#org` }, ...(atualizada ? { dateModified: atualizada } : {}) }} />
      <nav aria-label="Caminho" className="text-sm text-[var(--tinta-2)]">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:underline">
              Início
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li aria-current="page">{titulo}</li>
        </ol>
      </nav>
      <header className="page-header mt-4">
        <p className="eyebrow">{selo}</p>
        <h1 className="headline mt-1 text-[2.2rem] font-extrabold leading-tight text-balance sm:text-[2.8rem]">{titulo}</h1>
        <p className="mt-3 max-w-[62ch] text-lg text-[var(--tinta-2)]">{intro}</p>
        {atualizada && (
          <p className="mt-2 text-sm text-[var(--tinta-3)]">
            Atualizada em <time dateTime={atualizada}>{new Date(`${atualizada}T12:00:00Z`).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time>
          </p>
        )}
      </header>
      <div className="inst-texto reading mt-8 max-w-[72ch]">{children}</div>
      <nav aria-label="Páginas institucionais" className="mt-12 flex flex-wrap gap-2 border-t border-[var(--linha)] pt-6">
        {INSTITUCIONAIS.filter((p) => p.href !== caminho).map((p) => (
          <Link key={p.href} href={p.href} className="chip">
            {p.nome}
          </Link>
        ))}
      </nav>
    </main>
  );
}

export const INSTITUCIONAIS = [
  { nome: "Sobre a Conexão Católica", href: "/sobre" },
  { nome: "Expediente", href: "/expediente" },
  { nome: "Contato", href: "/contato" },
  { nome: "Política editorial", href: "/politica-editorial" },
  { nome: "Privacidade", href: "/politica-de-privacidade" },
];
