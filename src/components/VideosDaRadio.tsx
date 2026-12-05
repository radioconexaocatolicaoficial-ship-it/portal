import { SITE } from "@/lib/site";
import { getLatestVideos } from "@/lib/youtube";

const DATA = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Sao_Paulo" });

/**
 * Os 4 últimos vídeos do canal da rádio no YouTube, em todas as páginas, logo abaixo dos banners do rodapé.
 * Cada card mostra a capa e o título; ao tocar, o vídeo abre numa janela com o título e a data.
 */
export async function VideosDaRadio() {
  const videos = await getLatestVideos(4);
  if (!videos.length) return null;
  return (
    <section className="yt-radio max-w-site" aria-labelledby="yt-radio-titulo">
      <div className="yt-radio-cab">
        <h2 id="yt-radio-titulo">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#ff0033" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8z" />
            <path fill="#fff" d="m9.7 15.1 5.9-3.1-5.9-3.1z" />
          </svg>
          Vídeos da rádio
        </h2>
        <a className="yt-radio-canal" href={SITE.social.youtube} target="_blank" rel="noopener">
          Ver o canal no YouTube
        </a>
      </div>
      <ul className="yt-radio-grade">
        {videos.map((v) => (
          <li key={v.id}>
            <a className="yt-card cartao-modal" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener">
              <span className="yt-capa">
                <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt={`Capa do vídeo: ${v.title}`} loading="lazy" decoding="async" />
                <span className="yt-card-play" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.04-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
                  </svg>
                </span>
              </span>
              {/* título à vista embaixo da capa; a data fica para a janela que abre ao tocar */}
              <h3 className="yt-titulo">{v.title}</h3>
              {v.date && (
                <span className="cm-texto">
                  <time dateTime={v.date}>{DATA.format(new Date(v.date))}</time>
                </span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
