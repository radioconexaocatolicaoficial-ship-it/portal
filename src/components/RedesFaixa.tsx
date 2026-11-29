/** Faixa "Siga a Rádio Conexão Católica" com as redes sociais, colada no topo do rodapé. */

type Rede = { nome: string; href: string; icone: React.ReactNode };

export const REDES_LINKS = {
  instagram: "https://www.instagram.com/radioconexaocatolicaoficial/",
  facebook: "https://www.facebook.com/radioconexaocatolicaofical",
  youtube: "https://www.youtube.com/@radioconexaocatolicaofical",
  tiktok: "https://www.tiktok.com/@radioconexaocatolica",
  x: "https://x.com/souradioconexao",
  whatsapp: "https://wa.me/5511961605164",
};

const REDES: Rede[] = [
  {
    nome: "Instagram",
    href: REDES_LINKS.instagram,
    icone: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#e1306c" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17.3 6.7h.01" />
      </svg>
    ),
  },
  {
    nome: "Facebook",
    href: REDES_LINKS.facebook,
    icone: (
      <svg viewBox="0 0 24 24" fill="#1877f2">
        <path d="M13.5 21v-7.2h2.4l.4-2.9h-2.8V9.1c0-.8.3-1.4 1.4-1.4h1.5V5.1c-.3 0-1.2-.1-2.2-.1-2.2 0-3.6 1.3-3.6 3.7v2.2H8.2v2.9h2.4V21Z" />
      </svg>
    ),
  },
  {
    nome: "YouTube",
    href: REDES_LINKS.youtube,
    icone: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#ff0000" strokeWidth="2.2" strokeLinejoin="round">
        <rect x="3" y="6" width="18" height="12" rx="3.5" />
        <path d="M10.5 9.6v4.8l4-2.4Z" fill="#ff0000" />
      </svg>
    ),
  },
  {
    nome: "TikTok",
    href: REDES_LINKS.tiktok,
    icone: (
      <svg viewBox="0 0 24 24" fill="#111">
        <path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.8 5.8 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6Z" />
      </svg>
    ),
  },
  {
    nome: "X",
    href: REDES_LINKS.x,
    icone: (
      <svg viewBox="0 0 24 24" fill="#000">
        <path d="M18.9 1.2h3.7l-8 9.2L24 22.8h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L0 1.2h7.6l5.2 6.9ZM17.6 20.6h2L6.5 3.2H4.3Z" />
      </svg>
    ),
  },
  {
    nome: "WhatsApp",
    href: REDES_LINKS.whatsapp,
    icone: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#25d366" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1Z" />
        <path d="M9.2 8.6c.2-.4.4-.4.7-.4h.4c.2 0 .3.1.4.3l.6 1.4c0 .2 0 .3-.1.4l-.4.5c-.1.1-.1.3 0 .4.5.9 1.2 1.5 2.1 2 .1.1.3.1.4 0l.5-.6c.1-.1.3-.2.4-.1l1.4.6c.2.1.3.2.3.4 0 .5-.2 1-.6 1.3-.5.3-1.1.4-1.7.2-2-.6-3.6-2.1-4.4-4-.3-.8-.2-1.7.4-2.4Z" fill="#25d366" stroke="none" />
      </svg>
    ),
  },
];

export function RedesFaixa({ id = "redes-faixa-titulo", dentroDoSite = false }: { id?: string; dentroDoSite?: boolean }) {
  const faixa = (
      <section aria-labelledby={id} className="redes-faixa">
        <div className="min-w-0">
          <h2 id={id} className="text-[1.6rem] font-extrabold leading-tight tracking-tight text-white">
            Siga a Rádio Conexão Católica
          </h2>
          <p className="mt-1 text-white/80">
            Música, oração e novidades da rádio ·
            <br />
            <strong className="text-white">@radioconexaocatolicaoficial</strong>
          </p>
        </div>
        <ul className="redes-faixa-lista">
          {REDES.map((r) => (
            <li key={r.nome}>
              <a href={r.href} target="_blank" rel="noopener" className="redes-faixa-btn">
                <span className="redes-faixa-icone" aria-hidden="true">
                  {r.icone}
                </span>
                {r.nome}
              </a>
            </li>
          ))}
        </ul>
      </section>
  );
  // Dentro de um bloco que já tem a largura do site, não repete a margem lateral.
  return dentroDoSite ? faixa : <div className="max-w-site">{faixa}</div>;
}

/** Faixa azul de largura total no topo do rodapé: ícones redondos com o nome embaixo. */
export function RedesRodape() {
  return (
    <section aria-labelledby="redes-rodape-titulo" className="redes-rodape">
      <div className="redes-rodape-inner max-w-site">
        <h2 id="redes-rodape-titulo" className="redes-rodape-titulo">
          Siga a Rádio.
        </h2>
        <p className="redes-rodape-texto">
          Siga <strong>@radioconexaocatolicaoficial</strong> e acompanhe de perto
        </p>
        <ul className="redes-rodape-lista">
          {REDES.map((r) => (
            <li key={r.nome}>
              <a href={r.href} target="_blank" rel="noopener" className="redes-rodape-btn">
                <span className="redes-rodape-icone" aria-hidden="true">
                  {r.icone}
                </span>
                {r.nome}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
