"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Cards do portal só com a imagem: ao tocar num card marcado com `.cartao-modal`, abre esta janela
 * com a imagem inteira e os textos do card (título, resumo, fonte e data) e o botão para abrir a matéria.
 * Os textos continuam no card para leitores de tela (escondidos só da vista, classe `.cm-texto`).
 * Um ouvinte só no documento atende os cards de todas as páginas, inclusive os que chegam depois.
 */
type Conteudo = { imagem: string | null; titulo: string; textos: string[]; meta: string; href: string; externo: boolean; youtube: string | null };

const youtubeDe = (u: string) => u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)?.[1] ?? null;

function lerCartao(el: HTMLElement): Conteudo {
  const link = (el.closest("a") ?? el.querySelector("a")) as HTMLAnchorElement | null;
  const href = link?.getAttribute("href") ?? el.dataset.href ?? "";
  const img =
    (el.querySelector(".ativo .img-card-foto") as HTMLImageElement | null) ??
    (el.querySelector(".img-card-foto") as HTMLImageElement | null) ??
    ([...el.querySelectorAll("img")].find((i) => i.getAttribute("aria-hidden") !== "true") as HTMLImageElement | undefined) ??
    null;
  // card sem imagem à vista (eventos) pode trazer a imagem da janela em data-cm-imagem
  const imagemExtra = el.dataset.cmImagem ?? null;
  const titulo = (el.querySelector("h2, h3, .ev-titulo, [data-cm-titulo]") as HTMLElement | null)?.innerText.trim() ?? "";
  // textContent (o texto do card está escondido da vista) com as quebras de linha (<br>) preservadas
  const comQuebras = (n: HTMLElement) => {
    const c = n.cloneNode(true) as HTMLElement;
    c.querySelectorAll("br").forEach((b) => b.replaceWith("\n"));
    return (c.textContent ?? "").replace(/[ \t]+/g, " ").trim();
  };
  const textos = [...el.querySelectorAll<HTMLElement>(".cm-texto p, .cm-texto .ev-quando, [data-cm-texto]")]
    .map(comQuebras)
    .filter((t) => t && t !== titulo);
  const meta = [...el.querySelectorAll<HTMLElement>(".cm-texto time, .cm-texto .ev-fonte, [data-cm-meta]")]
    .map((t) => t.innerText.trim())
    .filter(Boolean)
    .join(" · ");
  return {
    imagem: img?.currentSrc || img?.src || imagemExtra,
    titulo,
    textos: [...new Set(textos)],
    meta,
    href,
    externo: link?.target === "_blank" || (/^https?:\/\//.test(href) && !href.startsWith(location.origin)),
    youtube: youtubeDe(href),
  };
}

export function ModalCartoes() {
  const [aberto, setAberto] = useState<Conteudo | null>(null);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const clique = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const alvo = e.target as HTMLElement | null;
      const cartao = alvo?.closest<HTMLElement>(".cartao-modal");
      // Botões dentro do card (bolinhas do carrossel, por exemplo) fazem só o que é deles
      if (!cartao || alvo?.closest("dialog") || alvo?.closest("button")) return;
      // Card sem imagem continua com os textos à vista e abre direto (menos os marcados com data-cm-sempre, como os eventos)
      if (!cartao.querySelector("img") && !cartao.hasAttribute("data-cm-sempre")) return;
      e.preventDefault();
      e.stopPropagation();
      setAberto(lerCartao(cartao));
    };
    // Na captura: antes do Link do Next, que navegaria
    document.addEventListener("click", clique, true);
    return () => document.removeEventListener("click", clique, true);
  }, []);

  useEffect(() => {
    if (aberto && !ref.current?.open) ref.current?.showModal();
  }, [aberto]);

  // Foto horizontal num card em pé (4:5) ficaria cortada e ampliada: marca o card com "paisagem"
  // e o CSS mostra a foto inteira sobre o fundo desfocado dela mesma. Fotos em pé continuam preenchendo o card.
  useEffect(() => {
    const marcar = (img: HTMLImageElement) => {
      if (!img.classList.contains("img-card-foto") || !img.naturalWidth) return;
      img.parentElement?.classList.toggle("paisagem", img.naturalWidth / img.naturalHeight > 1.05);
    };
    const aoCarregar = (e: Event) => {
      if (e.target instanceof HTMLImageElement) marcar(e.target);
    };
    document.querySelectorAll<HTMLImageElement>("img.img-card-foto").forEach((i) => i.complete && marcar(i));
    // "load" não sobe pela árvore, mas passa pela captura no documento: pega também os cards que chegam depois
    document.addEventListener("load", aoCarregar, true);
    return () => document.removeEventListener("load", aoCarregar, true);
  }, []);

  const fechar = () => {
    ref.current?.close();
    setAberto(null);
  };

  if (!aberto) return null;
  const interno = aberto.href && !aberto.externo;
  return (
    <dialog
      ref={ref}
      className="cm-modal"
      aria-labelledby="cm-modal-titulo"
      onClose={() => setAberto(null)}
      onClick={(e) => {
        if (e.target === e.currentTarget) fechar();
      }}
    >
      <div className="cm-modal-caixa">
        <button type="button" className="cm-modal-fechar" onClick={fechar} aria-label="Fechar">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <div className="cm-modal-midia">
          {aberto.youtube ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${aberto.youtube}?autoplay=1&rel=0`}
              title={aberto.titulo || "Vídeo"}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          ) : (
            aberto.imagem && <img src={aberto.imagem} alt="" referrerPolicy="no-referrer" />
          )}
        </div>
        <div className="cm-modal-txt">
          {aberto.meta && <p className="cm-modal-meta">{aberto.meta}</p>}
          {aberto.titulo && <h2 id="cm-modal-titulo">{aberto.titulo}</h2>}
          {aberto.textos.map((t, i) => (
            <p key={i}>{t}</p>
          ))}
          {aberto.href && (
            <a className="cm-modal-btn" href={aberto.href} {...(interno ? {} : { target: "_blank", rel: "noopener" })}>
              {aberto.youtube ? "Ver no YouTube" : /instagram\.com/.test(aberto.href) ? "Ver no Instagram" : interno ? "Ler a matéria completa" : "Abrir o link"}
            </a>
          )}
        </div>
      </div>
    </dialog>
  );
}
