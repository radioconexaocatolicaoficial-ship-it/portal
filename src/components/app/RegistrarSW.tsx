"use client";

import { useEffect } from "react";

/** Registra o service worker (/sw.js) para o app instalar e abrir sem internet. Só em produção. */
export function RegistrarSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const registrar = () => navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    if (document.readyState === "complete") registrar();
    else {
      addEventListener("load", registrar, { once: true });
      return () => removeEventListener("load", registrar);
    }
  }, []);
  return null;
}
