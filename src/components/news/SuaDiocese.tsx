"use client";

import { useCallback, useEffect, useState } from "react";
import type { CartaoLocal, SuaDioceseDados } from "@/lib/sua-diocese";
import "./sua-diocese.css";
import { ImagemCard } from "@/components/ImagemCard";
import { ConteudoExterno } from "@/components/privacidade/ConteudoExterno";

/** Transmissão ao vivo de uma diocese (link do YouTube, do Facebook ou do Instagram), cadastrada no painel. */
export type AoVivo = { url: string; diocese?: string; titulo?: string; ate?: string };

/** Agora em São Paulo no formato do campo do painel: AAAA-MM-DDTHH:MM. */
const agoraSP = () => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date())
      .map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
};
/** Só a data (AAAA-MM-DD) vale até o fim daquele dia; com hora, até a hora marcada. */
const aindaNoAr = (ate: string | undefined, agora: string) => !ate || (ate.length <= 10 ? agora.slice(0, 10) <= ate : agora < ate);
const semAcento = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/^arqui/, "");

/** Vídeo da transmissão: YouTube e Facebook tocam aqui; o Instagram não deixa pôr a live em outro site e vira um botão. */
function TransmissaoAoVivo({ v }: { v: AoVivo }) {
  const yt = v.url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/)?.[1];
  const fb = /facebook\.com|fb\.watch/.test(v.url);
  const src = yt
    ? `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&mute=1&rel=0`
    : fb
      ? `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(v.url)}&show_text=false&autoplay=true&mute=true`
      : null;
  const servico = yt ? "YouTube" : fb ? "Facebook" : "Instagram";
  return (
    <div className="sd-aovivo">
      <div className="sd-aovivo-video">
        {src ? (
          <ConteudoExterno servico={servico} tipo="vídeo" abrirEm={v.url} className="cc-encher">
            <iframe src={src} title={v.titulo || "Transmissão ao vivo"} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
          </ConteudoExterno>
        ) : (
          <a className="sd-aovivo-abrir" href={v.url} target="_blank" rel="noopener">
            Assistir ao vivo no Instagram
          </a>
        )}
      </div>
      <div className="sd-aovivo-txt">
        <span className="sd-aovivo-selo">
          <i aria-hidden="true" /> Ao vivo agora{v.diocese ? ` · ${v.diocese}` : ""}
        </span>
        {v.titulo && <h3>{v.titulo}</h3>}
        <a href={v.url} target="_blank" rel="noopener">
          Assistir no {servico}
        </a>
      </div>
    </div>
  );
}

export type Local = { cidade: string; uf?: string; lat: number; lon: number; origem: "gps" | "rede" | "padrao" };
const CHAVE = "cc-local";

/** Mesmo local salvo pela barra de tempo do topo (GPS, guardado por 7 dias). */
export function lerSalvo(): Local | null {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE) || "null");
    if (s && typeof s.lat === "number" && Date.now() - (s.em ?? 0) < 7 * 86_400_000) return { ...s, origem: "gps" };
  } catch {
    /* sem armazenamento */
  }
  return null;
}

function pedirGps(): Promise<Local> {
  return new Promise((ok, falha) => {
    if (!navigator.geolocation) return falha(new Error("sem GPS"));
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        let cidade = "sua região";
        let uf: string | undefined;
        try {
          const d = (await (await fetch(`/api/cidade?lat=${lat}&lon=${lon}`)).json()) as { cidade: string | null; uf: string | null };
          if (d.cidade) cidade = d.cidade;
          uf = d.uf ?? undefined;
        } catch {
          /* fica "sua região" */
        }
        const novo: Local = { cidade, uf, lat, lon, origem: "gps" };
        try {
          localStorage.setItem(CHAVE, JSON.stringify({ ...novo, em: Date.now() }));
        } catch {
          /* navegação privada */
        }
        ok(novo);
      },
      () => falha(new Error("sem permissão")),
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 10 * 60 * 1000 },
    );
  });
}

const DATA = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", timeZone: "America/Sao_Paulo" });
const quando = (d: string | null) => (d ? DATA.format(new Date(d.length === 10 ? `${d}T12:00:00-03:00` : d)).replace(".", "") : null);
const ROTULO: Record<CartaoLocal["tipo"], string> = { noticia: "Notícia", evento: "Evento", paroquia: "Paróquia" };

/** Mesmo card das outras seções (n-card), com o tipo (Notícia, Evento, Paróquia) sobre a foto. */
/** `modal`: só a imagem (4:5) e o título; o resto abre na janela ao tocar (ModalCartoes). */
export function Cartao({ c, grande, modal }: { c: CartaoLocal; grande?: boolean; modal?: boolean }) {
  const linha = [c.fonte, c.km !== undefined ? `${c.km.toLocaleString("pt-BR")} km` : quando(c.data)].filter(Boolean).join(" · ");
  return (
    <a className={`n-card sd-${c.tipo}${grande ? " destaque" : ""}${modal ? " cartao-modal" : ""}`} href={c.href} {...(c.externo ? { target: "_blank", rel: "noopener" } : {})}>
      <div className={`n-cover smp sd-cover${c.foto ? " foto" : ""}`}>
        {c.foto ? (
          <ImagemCard src={c.foto} loading={grande ? "eager" : "lazy"} />
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={c.tipo === "paroquia" ? "M12 2.5v4M10 4.5h4M4.5 21V11.5L12 6.5l7.5 5V21M9.5 21v-4.5a2.5 2.5 0 0 1 5 0V21M3 21h18" : c.tipo === "evento" ? "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4" : "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5"} />
          </svg>
        )}
        <em className="sd-tipo">{ROTULO[c.tipo]}</em>
      </div>
      <div className={`n-body${modal ? " cm-texto" : ""}`}>
        <h3>{c.titulo}</h3>
        {c.resumo && <p>{c.resumo}</p>}
        {linha && <time>{linha}</time>}
      </div>
    </a>
  );
}

/** Primeira seção das páginas Conexão: a diocese de quem acessa, pela localização (rede ou GPS), em qualquer país. */
export function SuaDiocese({ aoVivo }: { aoVivo?: AoVivo | null } = {}) {
  const [local, setLocal] = useState<Local | null>(null);
  const [dados, setDados] = useState<SuaDioceseDados | null>(null);
  const [estado, setEstado] = useState<"carregando" | "pronto" | "vazio">("carregando");
  const [gps, setGps] = useState<"" | "pedindo" | "negado">("");

  const carregar = useCallback(async (l: Local) => {
    setLocal(l);
    setEstado("carregando");
    try {
      const q = new URLSearchParams({ lat: String(l.lat), lon: String(l.lon), ...(l.cidade && l.cidade !== "sua região" ? { cidade: l.cidade } : {}), ...(l.uf ? { uf: l.uf } : {}) });
      const d = (await (await fetch(`/api/sua-diocese?${q}`)).json()) as SuaDioceseDados | null;
      setDados(d);
      setEstado(d && (d.destaque || d.cartoes.length) ? "pronto" : "vazio");
    } catch {
      setEstado("vazio");
    }
  }, []);

  useEffect(() => {
    const salvo = lerSalvo();
    if (salvo) {
      carregar(salvo);
      return;
    }
    fetch("/api/local")
      .then((r) => r.json())
      .then((l: Local) => carregar(l))
      .catch(() => carregar({ cidade: "São Paulo", uf: "SP", lat: -23.55, lon: -46.63, origem: "padrao" }));
  }, [carregar]);

  async function usarGps() {
    setGps("pedindo");
    try {
      await carregar(await pedirGps());
      setGps("");
    } catch {
      setGps("negado");
    }
  }

  const d = dados?.diocese;
  // Transmissão: some sozinha na hora marcada (sem ela, volta o destaque da diocese do aparelho). Vale para todos; quem está em outra diocese vê com o nome da diocese da live.
  // a transmissão só aparece depois que as notícias chegam (no navegador), então a data daqui não muda o HTML do servidor
  const [agora] = useState(() => (typeof window === "undefined" ? "" : agoraSP()));
  const live = aoVivo?.url && agora && aindaNoAr(aoVivo.ate, agora) ? aoVivo : null;
  const daqui = !!(live && d && live.diocese && semAcento(d.nome).includes(semAcento(live.diocese).replace(/^diocese de /, "")));
  const ladoEsquerdo = live ? <TransmissaoAoVivo v={{ ...live, diocese: daqui ? undefined : live.diocese }} /> : null;
  return (
    <section className="sec sec-mundo sd" id="minha-diocese" aria-labelledby="sd-titulo" aria-busy={estado === "carregando"}>
      <div className="max-w-site">
        <div className="sd-topo">
          <div>
            <span className="eyebrow">Perto de você</span>
            <h2 id="sd-titulo">Minha diocese</h2>
            <p className="sd-onde">
              {d ? (
                <>
                  <b>{d.nome}</b>
                  {local?.cidade && local.cidade !== "sua região" ? ` · ${local.cidade}` : ""}
                  {local?.origem !== "gps" ? " · local aproximado" : ""}
                </>
              ) : (
                "Procurando a diocese da sua região…"
              )}
            </p>
          </div>
          <div className="sd-acoes">
            {local?.origem !== "gps" && (
              <button type="button" className="sd-gps" onClick={usarGps} disabled={gps === "pedindo"}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
                </svg>
                {gps === "pedindo" ? "Localizando…" : "Usar minha localização"}
              </button>
            )}
            {d?.site && (
              <a className="more" href={d.site} target="_blank" rel="noopener">
                Site da diocese
              </a>
            )}
          </div>
        </div>
        {gps === "negado" && <p className="sd-aviso">Não foi possível usar o GPS. Seguimos com o local aproximado pela sua conexão.</p>}

        {estado === "carregando" ? (
          <div className="news-mundo" aria-hidden="true">
            <div className="mundo-destaque">
              <span className="sd-esq grande" />
            </div>
            <ul className="mundo-lado">
              {Array.from({ length: 6 }, (_, i) => (
                <li key={i}>
                  <span className="sd-esq" />
                </li>
              ))}
            </ul>
          </div>
        ) : estado === "vazio" || !dados ? (
          <p className="sd-aviso">Ainda não encontramos notícias recentes desta diocese. As notícias abaixo continuam atualizadas.</p>
        ) : (
          <div className="news-mundo">
            <div className="mundo-destaque">{ladoEsquerdo ?? (dados.destaque && <Cartao c={dados.destaque} grande />)}</div>
            <ul className="mundo-lado">
              {dados.cartoes.map((c) => (
                <li key={c.id}>
                  <Cartao c={c} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
