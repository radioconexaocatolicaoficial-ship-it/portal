"use client";

import { useRef, useState } from "react";
import { noAr } from "@/lib/programacao";
import { usePlayer } from "../player/PlayerProvider";
import { useRelogio } from "./useRelogio";

const VIDEO_ANIVERSARIO = "/videos/aniversario-13-anos-radio-conexao-catolica.mp4";
/** Capa: o primeiro quadro do vídeo (a arte dos 13 anos), nítida, sem o clarão das transições. */
const POSTER_ANIVERSARIO = "/videos/aniversario-13-anos-radio-conexao-catolica-capa.webp";
/** Até 6/12/2026 00:00 (Brasília) o cartão de play cede lugar ao vídeo dos 13 anos. */
const FIM_VIDEO_ISO = "2026-12-06T00:00:00-03:00";
const FIM_VIDEO = new Date(FIM_VIDEO_ISO).getTime();

/** Cartão "Ao vivo agora / A seguir" do modelo: programa no ar pela programação real (horário de Brasília) e o play grande. */
export function CartaoAoVivo({ video }: { video?: { src: string; capa: string; ate: string } } = {}) {
  const { toggle, isPlaying, isCurrent, status, live } = usePlayer();
  const agora = useRelogio(30_000);
  // Do painel: o vídeo (vazio = play da rádio) e a data até quando ele fica (vazio = sempre). Sem painel: o vídeo dos 13 anos.
  const src = video ? video.src.trim() : VIDEO_ANIVERSARIO;
  const fim = video ? (/^\d{4}-\d\d-\d\d$/.test(video.ate) ? new Date(`${video.ate}T23:59:59.999-03:00`).getTime() : Infinity) : FIM_VIDEO;
  const mostrarVideo = !!src && (!agora || agora.getTime() < fim);

  if (mostrarVideo) return <VideoAniversario src={src} capa={video ? video.capa : POSTER_ANIVERSARIO} />;

  const oa = agora ? noAr(agora) : null;
  const tocando = isPlaying(live);
  const carregando = isCurrent(live) && status === "loading";
  const estado = `${tocando ? "playing" : ""} ${carregando ? "loading" : ""}`;

  return (
    <article className={`onair ${estado}`} aria-live="polite" aria-label="No ar na rádio">
      <div className="onair-top">
        <span className="badge-live">
          <b />
          Ao vivo agora
        </span>
        <span className="onair-time">{oa?.faixa ?? ""}</span>
      </div>
      <h2>{oa?.nome ?? "Conexão Musical"}</h2>
      <p>{oa?.desc ?? "Música católica 24 horas, entre um programa e outro."}</p>
      <div className="progress">
        <i style={{ width: `${((oa?.pct ?? 0) * 100).toFixed(1)}%` }} />
      </div>
      <button type="button" className="big-play" onClick={() => toggle(live)} aria-pressed={tocando} aria-label={tocando ? "Pausar a rádio" : "Ouvir a rádio ao vivo"}>
        <span className="pulse" aria-hidden="true" />
        <svg className="i-play" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
        <svg className="i-pause" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
        </svg>
        <span className="spin" aria-hidden="true" />
      </button>
      <div className="onair-next">
        <small>A seguir</small>
        <b>{oa?.prox ? `${oa.prox.hora} · ${oa.prox.nome}` : "—"}</b>
      </div>
    </article>
  );
}

/** Vídeo dos 13 anos no quadro do play: a capa aparece inteira, com o play dourado e o anel de luz; ao tocar, o vídeo começa com os controles. */
function VideoAniversario({ src, capa }: { src: string; capa: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [tocando, setTocando] = useState(false);
  const tocar = () => {
    const v = ref.current;
    if (!v) return;
    setTocando(true);
    void v.play().catch(() => setTocando(false));
  };
  return (
    <article className="onair onair-aniversario" aria-label="Vídeo: 13 anos da Rádio Conexão Católica">
      <div className={`onair-aniversario-tela${tocando ? " tocando" : ""}`}>
        <video
          ref={ref}
          className="onair-aniversario-video"
          src={src}
          poster={capa || undefined}
          controls={tocando}
          playsInline
          preload="none"
          onPlay={() => setTocando(true)}
          aria-label="Vídeo de aniversário de 13 anos da Rádio Conexão Católica"
        />
        {!tocando && (
          <button type="button" className="big-play" onClick={tocar} aria-label="Assistir ao vídeo dos 13 anos">
            <span className="pulse" aria-hidden="true" />
            <svg className="i-play" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </button>
        )}
      </div>
    </article>
  );
}
