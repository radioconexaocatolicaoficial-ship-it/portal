"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CONSULTA_CELULAR } from "../useCelular";

// Saída da Basílica da Penha na virada de sexta para o Sábado de Aleluia (Páscoa de 2027 = 28/03).
const INICIO = new Date("2027-03-27T00:00:00-03:00").getTime();
const FIM = INICIO + 12 * 60 * 60 * 1000;

const REDES_RADIO = [
  {
    nome: "Instagram",
    href: "https://www.instagram.com/radioconexaocatolicaoficial/",
    icone: "instagram",
  },
  {
    nome: "YouTube",
    href: "https://www.youtube.com/@radioconexaocatolicaofical",
    icone: "youtube",
  },
  {
    nome: "Facebook",
    href: "https://www.facebook.com/radioconexaocatolicaofical",
    icone: "facebook",
  },
] as const;
const REDES_CAMINHADA = [
  {
    nome: "Instagram",
    href: "https://www.instagram.com/caminhadadaressurreicao/",
    icone: "instagram",
  },
  {
    nome: "Site oficial",
    href: "https://www.caminhadadaressurreicao.com/",
    icone: "site",
  },
] as const;

const ICONES: Record<string, string> = {
  instagram:
    "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM17.3 5.6a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z",
  youtube:
    "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8ZM9.7 15.5V8.5l6.3 3.5-6.3 3.5Z",
  facebook: "M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V22h3.4Z",
  site: "M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm6.9 9a7 7 0 0 0-3.2-5.4c.6 1.5 1 3.3 1.1 5.4h2.1Zm-4.1 0c-.2-3-1.2-5.1-2.8-5.9-1.6.8-2.6 2.9-2.8 5.9h5.6Zm-7.6 0c.1-2.1.5-3.9 1.1-5.4A7 7 0 0 0 5.1 11h2.1Zm-2.1 2a7 7 0 0 0 3.2 5.4c-.6-1.5-1-3.3-1.1-5.4H5.1Zm4.1 0c.2 3 1.2 5.1 2.8 5.9 1.6-.8 2.6-2.9 2.8-5.9H9.2Zm7.6 0c-.1 2.1-.5 3.9-1.1 5.4a7 7 0 0 0 3.2-5.4h-2.1Z",
};

function Icone({ nome }: { nome: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="currentColor" aria-hidden="true">
      <path d={ICONES[nome]} fillRule="evenodd" />
    </svg>
  );
}

/** Milissegundos até o início; null até montar no navegador (evita divergência com o HTML do servidor). */
function useAgora() {
  const [agora, setAgora] = useState<number | null>(null);
  useEffect(() => {
    setAgora(Date.now());
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return agora;
}

function Contagem({ agora, variante }: { agora: number | null; variante: "banner" | "popup" }) {
  const resta = agora === null ? null : Math.max(0, INICIO - agora);
  const partes: [string, number | null][] = [
    ["dias", resta === null ? null : Math.floor(resta / 86_400_000)],
    ["horas", resta === null ? null : Math.floor(resta / 3_600_000) % 24],
    ["min", resta === null ? null : Math.floor(resta / 60_000) % 60],
    ["seg", resta === null ? null : Math.floor(resta / 1000) % 60],
  ];
  return (
    <div className={`cam27-contagem cam27-contagem-${variante}`} role="timer" aria-label="Contagem regressiva para a Caminhada da Ressurreição 2027">
      {partes.map(([rotulo, n]) => (
        <div key={rotulo} className="cam27-unidade">
          <span className="cam27-num">{n === null ? "--" : String(n).padStart(rotulo === "dias" ? 1 : 2, "0")}</span>
          <span className="cam27-rot">{rotulo}</span>
        </div>
      ))}
    </div>
  );
}

function Redes({ titulo, redes, destaque }: { titulo: string; redes: readonly { nome: string; href: string; icone: string }[]; destaque?: boolean }) {
  return (
    <div className="cam27-redes">
      <p className="cam27-redes-titulo">{titulo}</p>
      <div className="cam27-redes-lista">
        {redes.map((r) => (
          <a key={r.href} href={r.href} target="_blank" rel="noopener" className={`cam27-rede ${destaque ? "cam27-rede-ouro" : ""}`}>
            <Icone nome={r.icone} />
            {r.nome}
          </a>
        ))}
      </div>
    </div>
  );
}

/** Só a contagem regressiva (ou o aviso de "acontecendo agora"), para encaixar em outras páginas. */
export function ContagemCaminhada() {
  const agora = useAgora();
  if (agora !== null && agora >= INICIO) {
    return <p className="cam27-aovivo">{agora > FIM ? "A Caminhada 2027 já aconteceu. Obrigado por caminhar com a gente!" : "Acontecendo agora: acompanhe ao vivo"}</p>;
  }
  return <Contagem agora={agora} variante="banner" />;
}

/** Faixa de destaque no topo da página inicial. */
export function CaminhadaBanner() {
  const agora = useAgora();
  if (agora !== null && agora > FIM) return null;
  const aoVivo = agora !== null && agora >= INICIO;
  return (
    <section className="cam27-banner" aria-label="Caminhada da Ressurreição 2027">
      <div className="cam27-banner-foto" aria-hidden="true" />
      <div className="cam27-banner-inner max-w-site">
        <img src="/banners/caminhada-logo.webp" alt="" width={400} height={400} className="cam27-banner-logo" />
        <div className="cam27-banner-texto">
          <p className="cam27-kicker">43ª edição · cobertura completa da Conexão Católica</p>
          <h2 className="cam27-banner-titulo">Caminhada da Ressurreição 2027</h2>
          <p className="cam27-banner-data">Sábado de Aleluia, 27 de março · 13 km da Penha a São Miguel Paulista</p>
        </div>
        {aoVivo ? <p className="cam27-aovivo">Acontecendo agora: acompanhe ao vivo</p> : <Contagem agora={agora} variante="banner" />}
        <div className="cam27-banner-ctas">
          <a href={REDES_RADIO[0].href} target="_blank" rel="noopener" className="cam27-cta cam27-cta-ouro">
            <Icone nome="instagram" />
            Siga a Conexão
          </a>
          <a href={REDES_CAMINHADA[0].href} target="_blank" rel="noopener" className="cam27-cta cam27-cta-linha">
            <Icone nome="instagram" />
            Siga a Caminhada
          </a>
        </div>
      </div>
    </section>
  );
}

const CHAVE_ENTRADA = "cam27-popup-entrada";
const CHAVE_SAIDA = "cam27-popup-saida";
const jaMostrado = new Set<string>();

function jaViu(chave: string) {
  if (jaMostrado.has(chave)) return true;
  try {
    return sessionStorage.getItem(chave) === "1";
  } catch {
    return false;
  }
}
function marcar(chave: string) {
  jaMostrado.add(chave);
  try {
    sessionStorage.setItem(chave, "1");
  } catch {}
}

/** Popup da Caminhada: abre ao entrar no site e na intenção de saída (uma vez de cada por sessão). */
export function CaminhadaPopup() {
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const agora = useAgora();
  const abertoRef = useRef(false);

  const abrir = useCallback((chave: string) => {
    if (abertoRef.current || jaViu(chave) || Date.now() > FIM) return;
    marcar(chave);
    abertoRef.current = true;
    setAberto(true);
  }, []);
  const fechar = useCallback(() => {
    abertoRef.current = false;
    setAberto(false);
  }, []);

  useEffect(() => {
    // No celular não há popup: a faixa da Caminhada no topo já traz a contagem e as redes.
    if (matchMedia(CONSULTA_CELULAR).matches) return;
    const t = setTimeout(() => abrir(CHAVE_ENTRADA), 1500);

    // Saída no computador: o mouse sai pela borda de cima (rumo às abas ou à barra de endereço).
    const saiuMouse = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0) abrir(CHAVE_SAIDA);
    };
    const armar = setTimeout(() => document.addEventListener("mouseout", saiuMouse), 6000);
    return () => {
      clearTimeout(t);
      clearTimeout(armar);
      document.removeEventListener("mouseout", saiuMouse);
    };
  }, [abrir]);

  useEffect(() => {
    const d = ref.current;
    if (!aberto || !d) return;
    if (!d.open) d.showModal();
    d.addEventListener("close", fechar);
    return () => d.removeEventListener("close", fechar);
  }, [aberto, fechar]);

  if (!aberto) return null;
  return (
    <dialog
      ref={ref}
      className="cam27-popup"
      aria-labelledby="cam27-popup-titulo"
      onClick={(e) => {
        if (e.target === e.currentTarget) fechar();
      }}
    >
      <div className="cam27-popup-card">
        <div className="cam27-popup-visual" aria-hidden="true">
          <img src="/banners/caminhada-logo.webp" alt="" width={400} height={400} className="cam27-popup-logo" />
          <p className="cam27-popup-edicao">43ª edição</p>
        </div>
        <div className="cam27-popup-conteudo">
          <button type="button" onClick={fechar} className="cam27-popup-fechar" aria-label="Fechar">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
          <p className="cam27-popup-kicker">Cobertura completa, ao vivo</p>
          <h2 id="cam27-popup-titulo" className="cam27-popup-titulo">
            Caminhada da Ressurreição 2027
          </h2>
          <p className="cam27-popup-texto">
            Sábado de Aleluia, <strong>27 de março</strong>. A Conexão Católica vai estar lá do começo ao fim: transmissão, fotos, vídeos e todas as novidades.
          </p>
          <Contagem agora={agora} variante="popup" />
          <Redes titulo="Siga a Conexão Católica" redes={REDES_RADIO} destaque />
          <Redes titulo="Siga a Caminhada" redes={REDES_CAMINHADA} />
          <button type="button" onClick={fechar} className="cam27-popup-depois">
            Agora não
          </button>
        </div>
      </div>
    </dialog>
  );
}
