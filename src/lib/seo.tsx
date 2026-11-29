import type { Article } from "./news";
import { MARCA } from "./seo-paginas";
import { SITE, type Station } from "./site";

/** Dados estruturados (schema.org) que o Google usa para notícias, rádios e busca no site. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function siteLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsMediaOrganization",
        "@id": `${SITE.url}/#org`,
        name: MARCA,
        alternateName: ["Rádio Conexão Católica", "Web Rádio Conexão Católica", SITE.name, "conexao+"],
        url: SITE.url,
        logo: { "@type": "ImageObject", url: `${SITE.url}/icon-512.png`, width: 512, height: 512 },
        description: "Portal católico da Rádio Conexão Católica, web rádio 24 horas nascida na Diocese de São Miguel Paulista (São Paulo) em 5 de dezembro de 2013: notícias da Igreja, liturgia, Bíblia, eventos e loja.",
        areaServed: { "@type": "Country", name: "Brasil" },
        knowsLanguage: "pt-BR",
        foundingDate: SITE.founded,
        email: SITE.email,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: SITE.email,
          telephone: `+55${SITE.whatsappLabel.replace(/\D/g, "")}`,
          availableLanguage: "pt-BR",
          url: `${SITE.url}/contato`,
        },
        publishingPrinciples: `${SITE.url}/politica-editorial`,
        correctionsPolicy: `${SITE.url}/politica-editorial#correcoes`,
        sameAs: Object.values(SITE.social).concat(SITE.radioSite),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#site`,
        url: SITE.url,
        name: MARCA,
        alternateName: ["Rádio Conexão Católica", SITE.name],
        inLanguage: "pt-BR",
        publisher: { "@id": `${SITE.url}/#org` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE.url}/busca?q={q}`,
          "query-input": "required name=q",
        },
      },
    ],
  };
}

export function radioStationLd(st: Station) {
  return {
    "@context": "https://schema.org",
    "@type": "RadioStation",
    name: st.name,
    url: `${SITE.url}${st.href}`,
    logo: `${SITE.url}${st.logo}`,
    description: st.tagline,
    areaServed: st.region,
    parentOrganization: { "@id": `${SITE.url}/#org` },
    sameAs: [st.instagram],
    potentialAction: { "@type": "ListenAction", target: `${SITE.url}${st.href}` },
  };
}

export function articleLd(a: Article, url: string, secao?: string) {
  const proprio = a.source === "Rádio Conexão Católica";
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "@id": `${url}#noticia`,
    url,
    headline: a.title.slice(0, 110),
    description: a.summary,
    image: a.image ? [a.image] : [`${SITE.url}/modelo/og-radio.jpg`],
    datePublished: a.date,
    // As fontes não informam a data de atualização: vale a de publicação.
    dateModified: a.date,
    inLanguage: "pt-BR",
    ...(secao ? { articleSection: secao } : {}),
    isAccessibleForFree: true,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    // Matéria de outra fonte: o portal mostra o resumo e leva à original (isBasedOn).
    ...(proprio ? {} : { isBasedOn: a.link }),
    author: a.author
      ? { "@type": "Person", name: a.author }
      : proprio
        ? { "@id": `${SITE.url}/#org` }
        : { "@type": "Organization", name: a.source, url: origemDe(a.link) },
    publisher: { "@id": `${SITE.url}/#org` },
  };
}

function origemDe(link: string) {
  try {
    return new URL(link).origin;
  } catch {
    return undefined;
  }
}

/** Trilha de navegação (BreadcrumbList): [nome, caminho] do início até a página atual. */
export function breadcrumbLd(itens: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: itens.map(([name, caminho], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE.url}${caminho}` })),
  };
}
