"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { installMediaCoordinator, registerPortalAudio } from "@/lib/media-coordinator";
import { noAr } from "@/lib/programacao";
import { liveTrack, nowPlayingApiOf, type StationSlug, STATIONS, streamOf } from "@/lib/site";
import { setStationPref, useStationPref } from "@/lib/station-pref";

export type LiveTrack = { kind: "live"; station: StationSlug };
export type EpisodeTrack = {
  kind: "episode";
  id: string;
  src: string;
  title: string;
  show: string;
  artwork: string;
  href: string;
};
export type Track = LiveTrack | EpisodeTrack;

export type NowPlaying = {
  title: string;
  artist: string;
  cover: string | null;
  listeners: number;
  history: { title: string; artist: string; at: number }[];
};

type Status = "idle" | "loading" | "playing" | "paused" | "error";

type Ctx = {
  track: Track | null;
  status: Status;
  nowPlaying: NowPlaying | null;
  progress: { current: number; duration: number };
  volume: number;
  /** Rádio escolhida no seletor (São Paulo ou Litoral). */
  station: StationSlug;
  /** Faixa "ao vivo" da rádio escolhida. */
  live: LiveTrack;
  play: (t: Track) => void;
  toggle: (t?: Track) => void;
  stop: () => void;
  seek: (s: number) => void;
  setVolume: (v: number) => void;
  /** Troca de rádio; se uma rádio estiver tocando, passa a tocar a outra na hora. */
  switchStation: (s: StationSlug) => void;
  isCurrent: (t: Track) => boolean;
  isPlaying: (t: Track) => boolean;
  /** O navegador bloqueou o som automático: a rádio volta no primeiro toque do visitante. */
  pedindoToque: boolean;
};

const PlayerContext = createContext<Ctx | null>(null);

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer precisa estar dentro de <PlayerProvider>");
  return ctx;
}


const sameTrack = (a: Track | null, b: Track) => {
  if (!a || a.kind !== b.kind) return false;
  if (a.kind === "live" && b.kind === "live") return a.station === b.station;
  return a.kind === "episode" && b.kind === "episode" && a.id === b.id;
};

function isTimeAnnounce(title: string) {
  return /hora certa|^vh[-_ ]|vinheta|\.mp3$/i.test(title);
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const station = useStationPref();
  const [track, setTrack] = useState<Track | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [nowPlaying, setNowPlaying] = useState<NowPlaying | null>(null);
  const [progress, setProgress] = useState({ current: 0, duration: 0 });
  const [volume, setVolumeState] = useState(1);
  const [pedindoToque, setPedindoToque] = useState(false);

  useEffect(() => installMediaCoordinator(), []);

  // "Tocando agora" da rádio escolhida (o Litoral usa o de São Paulo enquanto retransmite).
  const api = nowPlayingApiOf(station);
  useEffect(() => {
    if (!api) return;
    let alive = true;
    const load = async () => {
      try {
        const r = await fetch(api, { cache: "no-store" });
        if (!r.ok) return;
        const d = await r.json();
        const song = d?.now_playing?.song ?? {};
        const history = ((d?.history ?? []) as { title?: string; artist?: string; played_ts?: number }[])
          .filter((h) => h.title && h.artist && !isTimeAnnounce(h.title))
          .slice(0, 6)
          .map((h) => ({ title: h.title!, artist: h.artist!, at: (h.played_ts ?? 0) * 1000 }));
        const raw = String(song.title ?? "");
        if (alive)
          setNowPlaying({
            title: raw && !isTimeAnnounce(raw) ? raw : "Mensagem de fé",
            artist: song.artist || "Conexão Católica",
            cover: song.cover ?? null,
            listeners: Number(d?.listeners?.current ?? 0),
            history,
          });
      } catch {
        /* rede instável: mantém o último valor */
      }
    };
    load();
    const id = setInterval(load, 20000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [api]);

  const ensureAudio = useCallback(() => {
    if (audioRef.current) return audioRef.current;
    const a = new Audio();
    a.preload = "none";
    a.addEventListener("playing", () => {
      setStatus("playing");
      setPedindoToque(false);
    });
    a.addEventListener("waiting", () => setStatus("loading"));
    a.addEventListener("pause", () => setStatus((s) => (s === "error" ? s : "paused")));
    a.addEventListener("error", () => a.src && setStatus("error"));
    a.addEventListener("timeupdate", () =>
      setProgress({ current: a.currentTime, duration: Number.isFinite(a.duration) ? a.duration : 0 }),
    );
    a.addEventListener("ended", () => setStatus("paused"));
    registerPortalAudio(a);
    audioRef.current = a;
    return a;
  }, []);

  const play = useCallback(
    (t: Track) => {
      const a = ensureAudio();
      if (t.kind === "live") {
        if (t.station !== station) setStationPref(t.station);
        a.src = `${streamOf(t.station)}?t=${Date.now()}`;
        setProgress({ current: 0, duration: 0 });
      } else if (!sameTrack(track, t)) {
        a.src = t.src;
        setProgress({ current: 0, duration: 0 });
      }
      setTrack(t);
      setStatus("loading");
      a.play().catch((e: DOMException) => {
        if (e?.name === "NotAllowedError") {
          setStatus("paused");
          setPedindoToque(true);
        } else setStatus("error");
      });
    },
    [ensureAudio, track, station],
  );

  const stop = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    a.pause();
    // Ao pausar a rádio, desconecta o stream para não acumular atraso.
    if (track?.kind === "live") {
      a.removeAttribute("src");
      a.load();
    }
    setStatus("paused");
  }, [track]);

  const toggle = useCallback(
    (t?: Track) => {
      const target = t ?? track ?? liveTrack(station);
      const active = sameTrack(track, target) && (status === "playing" || status === "loading");
      if (active) stop();
      else play(target);
    },
    [track, status, station, play, stop],
  );

  const switchStation = useCallback(
    (s: StationSlug) => {
      setStationPref(s);
      const liveActive = track?.kind === "live" && (status === "playing" || status === "loading");
      if (liveActive && track.station !== s) play(liveTrack(s));
      else if (track?.kind === "live") setTrack(liveTrack(s));
    },
    [track, status, play],
  );

  const seek = useCallback((s: number) => {
    const a = audioRef.current;
    if (a && Number.isFinite(a.duration)) a.currentTime = Math.max(0, Math.min(a.duration, s));
  }, []);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    if (audioRef.current) audioRef.current.volume = v;
  }, []);

  // Quem vem do site da rádio com ela tocando (?play=1) continua ouvindo aqui.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("play") !== "1") return;
    url.searchParams.delete("play");
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
    play(liveTrack(station));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!pedindoToque) return;
    const primeiroToque = (e: Event) => {
      if ((e.target as HTMLElement).closest("[aria-pressed], .app-tab-live")) return;
      play(liveTrack(station));
    };
    window.addEventListener("pointerdown", primeiroToque, { once: true });
    return () => window.removeEventListener("pointerdown", primeiroToque);
  }, [pedindoToque, play, station]);

  // Links para o site da rádio abrem na mesma aba e, com a rádio tocando, ela continua tocando lá.
  const tocandoAoVivo = track?.kind === "live" && (status === "playing" || status === "loading");
  useEffect(() => {
    const aoClicar = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[href]");
      if (!a) return;
      const url = new URL(a.href, window.location.href);
      if (url.hostname !== "radio.conexaocatolica.com") return;
      e.preventDefault();
      if (tocandoAoVivo) url.searchParams.set("play", "1");
      window.location.href = url.toString();
    };
    document.addEventListener("click", aoClicar);
    return () => document.removeEventListener("click", aoClicar);
  }, [tocandoAoVivo]);

  // Controles na tela de bloqueio / central de mídia do celular.
  useEffect(() => {
    if (!("mediaSession" in navigator) || !track) return;
    const st = track.kind === "live" ? STATIONS[track.station] : null;
    const meta = st
      ? {
          // Nome do programa no ar (programação real, horário de Brasília); a música tocando vem como artista.
          title: noAr(new Date()).nome,
          artist: nowPlaying?.title ? `${nowPlaying.title}${nowPlaying.artist ? ` · ${nowPlaying.artist}` : ""}` : st.name,
          album: st.name,
          artwork: [
            { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
            { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
          ],
        }
      : {
          title: (track as EpisodeTrack).title,
          artist: (track as EpisodeTrack).show,
          album: "Podcasts Conexão Católica",
          artwork: [{ src: (track as EpisodeTrack).artwork, sizes: "600x600", type: "image/jpeg" }],
        };
    const ms = navigator.mediaSession;
    ms.metadata = new MediaMetadata(meta);
    // Alguns navegadores não aceitam todas as ações: cada uma é registrada à parte, sem derrubar as outras.
    const acao = (nome: MediaSessionAction, f: MediaSessionActionHandler | null) => {
      try {
        ms.setActionHandler(nome, f);
      } catch {
        /* ação não suportada neste aparelho */
      }
    };
    acao("play", () => play(track));
    acao("pause", () => stop());
    acao("stop", () => stop());
    // Ao vivo não tem como voltar ou avançar; no podcast, 15 s para trás e 30 s para frente e a barra de posição.
    const ep = track.kind !== "live";
    const a = audioRef.current;
    acao("seekbackward", ep ? (d) => a && seek(a.currentTime - (d.seekOffset ?? 15)) : null);
    acao("seekforward", ep ? (d) => a && seek(a.currentTime + (d.seekOffset ?? 30)) : null);
    acao("seekto", ep ? (d) => d.seekTime != null && seek(d.seekTime) : null);
  }, [track, nowPlaying, play, stop, seek]);

  // Estado na central de mídia (tocando/pausado) e, nos podcasts, a posição do episódio.
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.playbackState = status === "playing" || status === "loading" ? "playing" : track ? "paused" : "none";
  }, [status, track]);
  useEffect(() => {
    if (!("mediaSession" in navigator) || !track || track.kind === "live" || !progress.duration) return;
    try {
      navigator.mediaSession.setPositionState({ duration: progress.duration, position: Math.min(progress.current, progress.duration), playbackRate: 1 });
    } catch {
      /* posição inválida durante a troca de episódio */
    }
  }, [track, progress]);

  const value = useMemo<Ctx>(() => {
    const isCurrent = (t: Track) => sameTrack(track, t);
    return {
      track,
      status,
      nowPlaying,
      progress,
      volume,
      station,
      live: liveTrack(station),
      play,
      toggle,
      stop,
      seek,
      setVolume,
      switchStation,
      isCurrent,
      isPlaying: (t: Track) => isCurrent(t) && (status === "playing" || status === "loading"),
      pedindoToque,
    };
  }, [track, status, nowPlaying, progress, volume, station, play, toggle, stop, seek, setVolume, switchStation, pedindoToque]);

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}
