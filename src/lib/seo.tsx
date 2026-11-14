import type { Article } from "./news";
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
        name: SITE.name,
        alternateName: ["Conexão Católica", "conexao+", "Rádio Conexão Católica", "Web Rádio Conexão Católica"],
        url: SITE.url,
        logo: `${SITE.url}/icon-512.png`,
        foundingDate: SITE.founded,
        email: SITE.email,
        sameAs: Object.values(SITE.social).concat(SITE.radioSite),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#site`,
        url: SITE.url,
        name: SITE.name,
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

export function articleLd(a: Article, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: a.title.slice(0, 110),
    description: a.summary,
    image: a.image ? [a.image] : [`${SITE.url}/icon-512.png`],
    datePublished: a.date,
    dateModified: a.date,
    mainEntityOfPage: url,
    isBasedOn: a.link,
    author: a.author ? { "@type": "Person", name: a.author } : { "@type": "Organization", name: a.source },
    publisher: { "@id": `${SITE.url}/#org` },
  };
}
