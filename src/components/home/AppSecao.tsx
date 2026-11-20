"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { aoInstalar, instalarApp } from "../app/instalar";

/** Seção do app (modelo): instalar direto do site, sem loja, abrir o app e compartilhar. */
export function AppSecao() {
  const [dica, setDica] = useState("");
  useEffect(() => aoInstalar(() => setDica("App instalado! Procure o ícone na sua tela inicial.")), []);

  const instalar = async () => {
    const r = await instalarApp();
    if (r.dica) setDica(r.dica);
  };

  const compartilhar = async () => {
    const dados = { title: "Rádio Conexão Católica", text: "Ouça a Rádio Conexão Católica ao vivo e acompanhe as notícias das dioceses 🙏", url: `${location.origin}/` };
    if (navigator.share) {
      try {
        await navigator.share(dados);
      } catch {
        /* fechou o menu */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(dados.url);
      setDica("Link copiado!");
    } catch {
      setDica(dados.url);
    }
  };

  return (
    <section className="sec app-sec" id="app" aria-labelledby="app-titulo">
      <div className="max-w-site app-grid">
        <div className="phone" aria-hidden="true">
          <div className="phone-in">
            <div className="ph-top">
              <Image src="/modelo/symbol.webp" alt="" width={26} height={26} />
              <b>Conexão Católica</b>
            </div>
            <div className="ph-card">
              <span className="badge-live">
                <b />
                Ao vivo
              </span>
              <strong>Rádio Conexão Católica</strong>
              <span className="ph-play">▶</span>
            </div>
            <div className="ph-row" />
            <div className="ph-row short" />
            <div className="ph-row" />
            <div className="ph-tabs">
              <i />
              <i />
              <i className="on" />
              <i />
              <i />
            </div>
          </div>
        </div>
        <div>
          <span className="eyebrow light">App grátis</span>
          <h2 id="app-titulo">
            A rádio no seu celular, <em>sem precisar de loja</em>
          </h2>
          <p className="lead light">
            Instale direto daqui em 10 segundos: ícone na tela inicial, abre em tela cheia, toca com a tela bloqueada e funciona até com internet fraca. Nada de Play
            Store ou App Store.
          </p>
          <ul className="app-perks">
            <li>Controles da rádio na tela de bloqueio</li>
            <li>Notícias das dioceses e liturgia do dia</li>
            <li>Leve: ocupa menos de 1 MB</li>
          </ul>
          <div className="app-ctas">
            <button type="button" className="btn btn-gold btn-lg" onClick={instalar}>
              Instalar o app
            </button>
            <a className="btn btn-glass" href="/app">
              Abrir o app agora
            </a>
            <button type="button" className="btn btn-glass" onClick={compartilhar}>
              Compartilhar
            </button>
          </div>
          <p className="app-hint" role="status" aria-live="polite">
            {dica}
          </p>
        </div>
      </div>
    </section>
  );
}
