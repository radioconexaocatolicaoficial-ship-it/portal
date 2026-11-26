"use client";

import { useEffect } from "react";
// Carrega em todas as páginas o instalador do app (pedido nativo e links data-instalar)
import "./instalar";

/** Intervalo mínimo entre duas conferências de versão nova (ao voltar para o app ou à aba). */
const CONFERIR_A_CADA = 10 * 60_000;

/**
 * Registra o service worker (/sw.js) para o app instalar e abrir sem internet. Só em produção.
 * Também confere se há versão nova quando a pessoa volta para o app (ou para a aba) e quando a internet volta:
 * quem deixa o app aberto por dias recebe a atualização sem precisar reinstalar.
 */
export function RegistrarSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    let reg: ServiceWorkerRegistration | undefined;
    let ultima = Date.now();
    const conferir = () => {
      if (!reg || document.visibilityState !== "visible" || Date.now() - ultima < CONFERIR_A_CADA) return;
      ultima = Date.now();
      reg.update().catch(() => {});
    };
    const registrar = () =>
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then((r) => {
          reg = r;
        })
        .catch(() => {});
    if (document.readyState === "complete") registrar();
    else addEventListener("load", registrar, { once: true });
    document.addEventListener("visibilitychange", conferir);
    addEventListener("online", conferir);
    return () => {
      removeEventListener("load", registrar);
      document.removeEventListener("visibilitychange", conferir);
      removeEventListener("online", conferir);
    };
  }, []);
  return null;
}
