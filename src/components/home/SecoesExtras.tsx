import type { Secao } from "@/lib/editor/tipos";

/** Seções criadas no painel (/admin): banner, texto, cards e vídeo, no visual da página inicial. */

const externo = (u: string) => /^https?:\/\//.test(u);
const alvo = (u: string) => (externo(u) ? { target: "_blank", rel: "noopener" } : {});

function Botao({ s, classe = "btn btn-gold" }: { s: Secao; classe?: string }) {
  if (!s.botao?.texto || !s.botao.link) return null;
  return (
    <a className={classe} href={s.botao.link} {...alvo(s.botao.link)}>
      {s.botao.texto}
    </a>
  );
}

function Cabeca({ s }: { s: Secao }) {
  if (!s.rotulo && !s.titulo && !(s.tipo !== "texto" && s.texto)) return null;
  return (
    <div className="sec-head">
      <div>
        {s.rotulo && <span className="eyebrow">{s.rotulo}</span>}
        {s.titulo && <h2 id={`secao-${s.id}-titulo`}>{s.titulo}</h2>}
        {s.tipo !== "texto" && s.texto && <p className="lead">{s.texto}</p>}
      </div>
    </div>
  );
}

/** Link do YouTube (watch, youtu.be, shorts, embed) para o endereço do player embutido. */
function youtube(u: string): string | null {
  const m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}

export function SecaoExtra({ s }: { s: Secao }) {
  const id = `secao-${s.id}`;
  const rotulo = s.titulo ? { "aria-labelledby": `${id}-titulo` } : { "aria-label": s.rotulo || "Seção" };

  if (s.tipo === "banner") {
    return (
      <section id={id} className={`ed-banner ed-alt-${s.altura ?? "media"} ${s.alinhar === "centro" ? "ed-centro" : ""}`} {...rotulo}>
        {s.imagem && <img src={s.imagem} alt="" className="ed-banner-img" loading="lazy" decoding="async" />}
        <div className="max-w-site ed-banner-in">
          <div className="ed-banner-txt">
            {s.rotulo && <span className="eyebrow">{s.rotulo}</span>}
            {s.titulo && <h2 id={`${id}-titulo`}>{s.titulo}</h2>}
            {s.texto && <p>{s.texto}</p>}
            <Botao s={s} />
          </div>
        </div>
      </section>
    );
  }

  if (s.tipo === "texto") {
    const paragrafos = (s.texto ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    return (
      <section id={id} className="sec ed-texto" {...rotulo}>
        <div className="max-w-site">
          <Cabeca s={s} />
          <div className="ed-texto-corpo">
            {paragrafos.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <Botao s={s} />
        </div>
      </section>
    );
  }

  if (s.tipo === "cards") {
    const cards = s.cards ?? [];
    return (
      <section id={id} className="sec ed-cards" {...rotulo}>
        <div className="max-w-site">
          <Cabeca s={s} />
          <ul className="ed-cards-grade" data-col={s.colunas ?? 3} style={{ "--ed-col": s.colunas ?? 3 } as React.CSSProperties}>
            {cards.map((c) => {
              const dentro = (
                <>
                  {c.imagem && <img src={c.imagem} alt="" loading="lazy" decoding="async" />}
                  <div className="ed-card-txt cm-texto">
                    {c.titulo && <h3>{c.titulo}</h3>}
                    {c.texto && <p>{c.texto}</p>}
                  </div>
                </>
              );
              return (
                <li key={c.id} className="ed-card">
                  {c.link ? (
                    <a href={c.link} className="cartao-modal" {...alvo(c.link)}>
                      {dentro}
                    </a>
                  ) : (
                    <div className="cartao-modal">
                      {dentro}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    );
  }

  if (s.tipo === "video") {
    const yt = s.video ? youtube(s.video) : null;
    return (
      <section id={id} className="sec ed-video" {...rotulo}>
        <div className="max-w-site">
          <Cabeca s={s} />
          {s.video && (
            <div className="ed-video-tela">
              {yt ? (
                <iframe src={yt} title={s.titulo || "Vídeo"} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture" allowFullScreen />
              ) : (
                <video src={s.video} poster={s.capa || undefined} controls playsInline preload="metadata" aria-label={s.titulo || "Vídeo"} />
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  return null;
}
