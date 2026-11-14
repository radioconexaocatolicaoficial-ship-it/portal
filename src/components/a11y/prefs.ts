/**
 * Preferências de acessibilidade do visitante: tamanho do texto, tema, contraste,
 * movimento, destaque de links e espaçamento. Ficam salvas no navegador e viram
 * atributos no <html> (data-theme, data-contraste...), que o globals.css usa.
 */
export type Tema = "claro" | "escuro" | "auto";
export type Prefs = {
  fonte: number;
  tema: Tema;
  contraste: boolean;
  movimento: boolean; // true = reduzir movimento e brilho (fotossensibilidade)
  links: boolean;
  espaco: boolean;
  toque: boolean; // tocar num texto lê em voz alta
};

export const FONTES = [100, 112.5, 125, 150] as const;
export const PADRAO: Prefs = { fonte: 100, tema: "claro", contraste: false, movimento: false, links: false, espaco: false, toque: false };
const KEY = "cc-acess";

const listeners = new Set<() => void>();
let atual: Prefs | null = null;

function carregar(): Prefs {
  try {
    const salvo = JSON.parse(localStorage.getItem(KEY) || "null") as Partial<Prefs> | null;
    // Compatibilidade com o botão "AA" antigo, que guardava só o tamanho.
    const legado = Number(localStorage.getItem("cc-fonte"));
    const p = { ...PADRAO, ...(salvo ?? {}) };
    if (!salvo && (FONTES as readonly number[]).includes(legado)) p.fonte = legado;
    if (!(FONTES as readonly number[]).includes(p.fonte)) p.fonte = 100;
    if (!["claro", "escuro", "auto"].includes(p.tema)) p.tema = "claro";
    return p;
  } catch {
    return PADRAO;
  }
}

export function getPrefs(): Prefs {
  if (!atual) atual = carregar();
  return atual;
}

export const getPrefsServer = () => PADRAO;

export function subscribe(cb: () => void) {
  listeners.add(cb);
  // No modo automático, acompanha a troca de tema do sistema.
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onMq = () => {
    if (getPrefs().tema === "auto") aplicar(getPrefs());
  };
  mq.addEventListener("change", onMq);
  // Outra aba mudou as preferências.
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      atual = carregar();
      aplicar(atual);
      listeners.forEach((l) => l());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    mq.removeEventListener("change", onMq);
    window.removeEventListener("storage", onStorage);
  };
}

export function temaEfetivo(p: Prefs): "claro" | "escuro" {
  if (p.tema !== "auto") return p.tema;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro";
}

function aplicar(p: Prefs) {
  const d = document.documentElement;
  d.style.fontSize = p.fonte === 100 ? "" : `${p.fonte}%`;
  if (p.fonte > 100) d.dataset.fonte = String(p.fonte);
  else delete d.dataset.fonte;
  const escuro = temaEfetivo(p) === "escuro";
  if (escuro) d.dataset.theme = "dark";
  else delete d.dataset.theme;
  d.style.colorScheme = escuro ? "dark" : "light";
  const flag = (nome: string, on: boolean) => (on ? (d.dataset[nome] = "1") : delete d.dataset[nome]);
  flag("contraste", p.contraste);
  flag("movimento", p.movimento);
  flag("links", p.links);
  flag("espaco", p.espaco);
  flag("toque", p.toque);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", escuro ? "#0e1526" : "#ffffff");
}

export function setPrefs(parcial: Partial<Prefs>) {
  atual = { ...getPrefs(), ...parcial };
  aplicar(atual);
  try {
    localStorage.setItem(KEY, JSON.stringify(atual));
    localStorage.removeItem("cc-fonte");
  } catch {
    /* navegação privada: vale só nesta visita */
  }
  listeners.forEach((l) => l());
}

/** Script do <head>: aplica as preferências antes da primeira pintura (sem "piscar" claro→escuro). */
export const A11Y_BOOT = `try{var d=document.documentElement,p=JSON.parse(localStorage.getItem("${KEY}")||"null")||{},f=p.fonte||Number(localStorage.getItem("cc-fonte"))||100;if([112.5,125,150].indexOf(f)>-1){d.style.fontSize=f+"%";d.dataset.fonte=f}var t=p.tema||"claro",e=t==="escuro"||(t==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches);if(e){d.dataset.theme="dark";d.style.colorScheme="dark"}if(p.contraste)d.dataset.contraste="1";if(p.movimento)d.dataset.movimento="1";if(p.links)d.dataset.links="1";if(p.espaco)d.dataset.espaco="1";if(p.toque)d.dataset.toque="1"}catch(x){}`;
