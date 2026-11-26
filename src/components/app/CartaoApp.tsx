"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { aoInstalar, jaInstalado, pedirInstalacao, useAppInstalado } from "./instalar";

/** Celular, ou tablet na vertical com toque. Tablet na horizontal e computador não veem o cartão. */
const TOQUE_VERTICAL = "(max-width: 760px), (orientation: portrait) and (max-width: 1200px) and (pointer: coarse)";
const CHAVE = "cc:appbar";
const TRES_DIAS = 3 * 864e5;

const fechadoHaPouco = () => {
  try {
    return Date.now() - Number(localStorage.getItem(CHAVE) ?? 0) < TRES_DIAS;
  } catch {
    return false;
  }
};

/** Cartão flutuante "App Conexão Católica" (modelo): abrir o app ou instalar sem loja. */
export function CartaoApp() {
  const path = usePathname();
  const [visivel, setVisivel] = useState(false);
  const instalado = useAppInstalado();
  const [dica, setDica] = useState("");

  useEffect(() => {
    if (fechadoHaPouco()) return;
    const mq = matchMedia(TOQUE_VERTICAL);
    const standalone = jaInstalado();
    const t = setTimeout(() => {
      if (standalone || mq.matches) setVisivel(true);
    }, 2500);
    // Girou o tablet para a horizontal: recolhe o cartão
    const girou = (e: MediaQueryListEvent) => {
      if (!e.matches && !standalone) setVisivel(false);
    };
    mq.addEventListener("change", girou);
    const sair = aoInstalar(() => {
      setVisivel(false);
      try {
        localStorage.setItem(CHAVE, String(Date.now()));
      } catch {
        /* sem armazenamento */
      }
    });
    return () => {
      clearTimeout(t);
      mq.removeEventListener("change", girou);
      sair();
    };
  }, []);

  if (!visivel || path.startsWith("/app")) return null;

  const fechar = () => {
    setVisivel(false);
    try {
      localStorage.setItem(CHAVE, String(Date.now()));
    } catch {
      /* sem armazenamento */
    }
  };

  return (
    <aside className="nd-appbar" aria-label="App Conexão Católica">
      <div className="nd-ab-row">
        <Image src="/icons/icon-192.png" alt="" width={48} height={48} />
        <div className="nd-ab-txt">
          <b>App Conexão Católica</b>
          <small>{dica || (instalado ? "Rádio ao vivo em tela cheia" : "Grátis · sem loja · rádio ao vivo")}</small>
        </div>
        <button type="button" className="nd-ab-x" onClick={fechar} aria-label="Fechar o cartão do app">
          ×
        </button>
      </div>
      <div className={`nd-ab-btns ${instalado ? "um" : ""}`}>
        {instalado ? (
          <a className="btn btn-gold" href="/app">
            Abrir a rádio
          </a>
        ) : (
          <>
            <a className="btn btn-glass" href="/app">
              Abrir o app
            </a>
            <button
              type="button"
              className="btn btn-gold"
              onClick={async () => {
                if ((await pedirInstalacao()) === "instalando") setDica("Instalando o app…");
              }}
            >
              Instalar
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
