/**
 * Leitura em voz alta com a voz do próprio aparelho (Web Speech API), em português.
 *
 * Dois jeitos de ler:
 * - lerTexto: lê um trecho solto (modo "Ouvir ao tocar");
 * - lerGuiado: o leitor guiado percorre uma página ou seção item por item
 *   (títulos, textos, imagens, banners e links), destacando e rolando até cada um,
 *   com anterior, pausar e próximo. É assim que quem não enxerga "vê" o site inteiro.
 */

export type EstadoVoz = { falando: boolean; pausado: boolean; guiado: boolean; pos: number; total: number };

const PARADO: EstadoVoz = { falando: false, pausado: false, guiado: false, pos: 0, total: 0 };
const listeners = new Set<() => void>();
let estado: EstadoVoz = PARADO;
/** Item da página que está sendo lido agora (ganha um destaque visual). */
let lendoEl: HTMLElement | null = null;
let fila: HTMLElement[] = [];
let pos = -1;
/** Cada fala nova ganha um número; o fim de uma fala antiga (cancelada) é ignorado. */
let vez = 0;

export const suportaVoz = () => typeof window !== "undefined" && "speechSynthesis" in window;
export const getEstadoVoz = () => estado;
export const getEstadoVozServer = () => PARADO;
export const estaFalando = () => estado.falando;
export const estaFalandoServer = () => false;

export function subscribeVoz(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function publicar(parcial: Partial<EstadoVoz>) {
  estado = { ...estado, ...parcial };
  listeners.forEach((l) => l());
}

function destacar(el: HTMLElement | null) {
  lendoEl?.classList.remove("lendo");
  lendoEl = el;
  el?.classList.add("lendo");
}

function trechos(texto: string): string[] {
  const frases = texto
    .replace(/\s+/g, " ")
    // Sem "lookbehind" na expressão regular: iPhones com iOS antigo não entendem e a página inteira quebra
    .replace(/([.!?;])\s+/g, "$1\u0000")
    .split("\u0000")
    .map((f) => f.trim())
    .filter(Boolean);
  const out: string[] = [];
  for (const f of frases) {
    if (f.length <= 220) out.push(f);
    else for (let i = 0; i < f.length; i += 220) out.push(f.slice(i, i + 220));
  }
  return out;
}

/** Fala um texto; ao terminar, chama `depois` (se a fala não tiver sido trocada por outra). */
function falar(texto: string, depois?: () => void) {
  const synth = window.speechSynthesis;
  vez++;
  const minha = vez;
  synth.cancel();
  const partes = trechos(texto);
  if (!partes.length) {
    if (depois) setTimeout(() => minha === vez && depois(), 0);
    return;
  }
  const vozes = synth.getVoices();
  const voz = vozes.find((v) => v.lang === "pt-BR") ?? vozes.find((v) => v.lang.startsWith("pt"));
  partes.forEach((p, i) => {
    const u = new SpeechSynthesisUtterance(p);
    u.lang = "pt-BR";
    if (voz) u.voice = voz;
    if (i === partes.length - 1) {
      u.onend = () => {
        if (minha === vez) (depois ?? pararLeitura)();
      };
    }
    synth.speak(u);
  });
}

function pausarMidias() {
  // A rádio para de tocar enquanto a leitura acontece, para as vozes não se misturarem.
  document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((m) => m.pause());
}

export function pararLeitura() {
  if (!suportaVoz()) return;
  vez++;
  window.speechSynthesis.cancel();
  fila = [];
  pos = -1;
  destacar(null);
  publicar(PARADO);
}

/** Lê um trecho solto (modo "Ouvir ao tocar"). */
export function lerTexto(texto: string, el?: HTMLElement | null) {
  if (!suportaVoz()) return;
  pararLeitura();
  pausarMidias();
  destacar(el ?? null);
  publicar({ falando: true, pausado: false, guiado: false, pos: 0, total: 0 });
  falar(texto);
}

/* ---------------- Leitor guiado ---------------- */

const PULAR = "nav, dialog, select, input, textarea, script, style, svg, [aria-hidden='true'], .a11y-float, .ouvir-secao, .read-aloud";
/** Um elemento sem nenhum destes dentro é lido de uma vez (ex.: "Faltam 75 dias 11 horas"). */
const BLOCOS = "a, img, [role='img'], button, h1, h2, h3, h4, h5, p, li, blockquote, div, section, article, aside, header, footer, ul, ol, dl, table, figure, nav, form, label";
const TEXTO = "h1, h2, h3, h4, h5, p, li, blockquote, figcaption, dt, dd, td, th";

function visivel(el: HTMLElement) {
  if (el.classList.contains("sr-only")) return true; // títulos só para leitores de tela também valem
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
}

/** Itens da página, na ordem de leitura. */
export function itensDe(raiz: HTMLElement): HTMLElement[] {
  const out: HTMLElement[] = [];
  const visitar = (el: HTMLElement) => {
    for (const filho of Array.from(el.children) as HTMLElement[]) {
      if (filho.matches(PULAR)) continue;
      if (filho.tagName === "A") {
        const temConteudo = filho.innerText.trim() || filho.querySelector("img[alt]:not([alt=''])");
        // Links soltos ("Ver mais") e cards inteiros viram um item; links dentro de um texto são lidos com ele.
        if (temConteudo && visivel(filho)) {
          out.push(filho);
          continue;
        }
        visitar(filho);
      } else if (filho.tagName === "BUTTON") {
        const nome = (filho.getAttribute("aria-label") || filho.innerText).trim();
        if (nome && visivel(filho)) out.push(filho);
      } else if (filho.tagName === "IMG" || filho.getAttribute("role") === "img") {
        const alt = filho.getAttribute("alt") ?? filho.getAttribute("aria-label");
        if (alt && alt.trim() && visivel(filho)) out.push(filho);
      } else if (filho.matches(TEXTO)) {
        if (filho.innerText.trim() && visivel(filho)) {
          out.push(filho);
          // As imagens dentro do texto ainda contam; o resto é lido junto.
          filho.querySelectorAll<HTMLElement>("img[alt]:not([alt=''])").forEach((img) => out.push(img));
        }
      } else if (!filho.querySelector(BLOCOS) && filho.innerText?.trim() && visivel(filho)) {
        out.push(filho);
      } else {
        visitar(filho);
      }
    }
  };
  if (raiz.matches(TEXTO)) out.push(raiz);
  else visitar(raiz);
  return out;
}

/** O que dizer para cada item. */
export function falaDe(el: HTMLElement): string {
  const tag = el.tagName;
  if (tag === "IMG" || el.getAttribute("role") === "img") {
    return `Imagem: ${el.getAttribute("alt") ?? el.getAttribute("aria-label") ?? ""}.`;
  }
  if (tag === "A") {
    const imgs = [...el.querySelectorAll<HTMLElement>("img[alt]:not([alt='']), [role='img'][aria-label]")]
      .map((i) => i.getAttribute("alt") ?? i.getAttribute("aria-label"))
      .filter(Boolean);
    const texto = el.innerText.replace(/\s+/g, " ").trim() || el.getAttribute("aria-label") || "";
    const partes = [`Link: ${texto}`];
    if (imgs.length) partes.push(`Imagem: ${imgs.join(". ")}`);
    return partes.map((p) => (/[.!?:]$/.test(p) ? p : `${p}.`)).join(" ");
  }
  if (tag === "BUTTON") {
    const nome = (el.getAttribute("aria-label") || el.innerText).replace(/\s+/g, " ").trim();
    return `Botão: ${nome}.`;
  }
  const texto = el.innerText.replace(/\s+/g, " ").trim();
  if (/^H[1-3]$/.test(tag)) return `Título: ${texto}.`;
  return /[.!?:;]$/.test(texto) ? texto : `${texto}.`;
}

function lerPos() {
  const el = fila[pos];
  if (!el) {
    pararLeitura();
    return;
  }
  destacar(el);
  const reduzir = document.documentElement.dataset.movimento || matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ block: "center", behavior: reduzir ? "auto" : "smooth" });
  publicar({ falando: true, pausado: false, guiado: true, pos: pos + 1, total: fila.length });
  falar(falaDe(el), () => {
    if (pos < fila.length - 1) {
      pos++;
      lerPos();
    } else pararLeitura();
  });
}

/** Lê a página (ou uma seção) inteira, item por item. */
export function lerGuiado(raiz: HTMLElement | null) {
  if (!suportaVoz() || !raiz) return;
  pararLeitura();
  pausarMidias();
  fila = itensDe(raiz);
  if (!fila.length) return;
  pos = 0;
  lerPos();
}

export function proximoItem() {
  if (!estado.guiado || pos >= fila.length - 1) return;
  pos++;
  lerPos();
}

export function itemAnterior() {
  if (!estado.guiado) return;
  pos = Math.max(0, pos - 1);
  lerPos();
}

export function pausarOuContinuar() {
  if (!estado.falando) return;
  if (estado.pausado) {
    // Retoma do começo do item atual (mais confiável que resume() em todos os navegadores).
    if (estado.guiado) lerPos();
    else {
      window.speechSynthesis.resume();
      publicar({ pausado: false });
    }
  } else if (estado.guiado) {
    vez++;
    window.speechSynthesis.cancel();
    publicar({ pausado: true });
  } else {
    window.speechSynthesis.pause();
    publicar({ pausado: true });
  }
}

/** Elemento principal da página: a notícia, se houver; senão, o conteúdo da página. */
export function alvoDaPagina(): HTMLElement | null {
  // Na página de uma notícia, começa pela notícia; nas outras, pela página inteira.
  if (location.pathname.startsWith("/noticia/")) {
    const art = document.querySelector<HTMLElement>("#conteudo article");
    if (art) return art;
  }
  return document.querySelector<HTMLElement>("#conteudo main") ?? document.querySelector<HTMLElement>("#conteudo");
}

/** Texto corrido de um trecho. */
export function textoDe(alvo: HTMLElement): string {
  return itensDe(alvo).map(falaDe).join(" ");
}

/** Mantido para compatibilidade: texto da página inteira. */
export function textoDaPagina(): string {
  const alvo = alvoDaPagina();
  return alvo ? textoDe(alvo) : "";
}
