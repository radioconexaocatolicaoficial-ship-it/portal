"use client";

/**
 * Garante que só um áudio toque por vez no portal.
 * O player oficial da Hoost cria o próprio <audio>, então interceptamos `play()`:
 * - se o player do portal começa a tocar, o da Hoost é pausado (pelo próprio botão dele,
 *   para que o ícone de play/pause fique certo);
 * - se o da Hoost começa a tocar, o do portal pausa.
 */
let portalAudio: HTMLMediaElement | null = null;
const foreign = new Set<HTMLMediaElement>();
let installed = false;

export function registerPortalAudio(el: HTMLMediaElement) {
  portalAudio = el;
}

export function installMediaCoordinator() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  const original = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
    if (this === portalAudio) {
      for (const other of foreign) {
        if (other.paused) continue;
        const btn = document.querySelector<HTMLButtonElement>(".rdios-player .rp-t2-play, .rdios-player button");
        if (btn) btn.click();
        else other.pause();
      }
    } else {
      foreign.add(this);
      if (portalAudio && !portalAudio.paused) portalAudio.pause();
    }
    return original.call(this);
  };
}
