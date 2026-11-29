"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ABRIR_PREFERENCIAS, abrirPreferencias, salvarEscolha, useEscolha } from "@/lib/consentimento";

/** Janelinha de privacidade (LGPD): aparece na primeira visita e pelo link "Preferências de privacidade" do rodapé. */
export function AvisoPrivacidade() {
  const escolha = useEscolha();
  const [reaberto, setReaberto] = useState(false);

  useEffect(() => {
    const abrir = () => setReaberto(true);
    window.addEventListener(ABRIR_PREFERENCIAS, abrir);
    return () => window.removeEventListener(ABRIR_PREFERENCIAS, abrir);
  }, []);

  if (escolha === undefined || (escolha && !reaberto)) return null;

  const escolher = (terceiros: boolean) => {
    salvarEscolha(terceiros);
    setReaberto(false);
  };

  return (
    <section className="cc-aviso" role="dialog" aria-modal="false" aria-labelledby="cc-aviso-titulo" aria-describedby="cc-aviso-texto">
      <h2 id="cc-aviso-titulo">Sua privacidade</h2>
      <div id="cc-aviso-texto">
        <p>
          Usamos só o necessário: suas preferências ficam no seu aparelho. <strong>Sem cookies de publicidade ou rastreamento.</strong>
        </p>
        <p>
          Vídeos do YouTube e mapas do Google podem gravar cookies dessas empresas. Em &quot;Só o necessário&quot;, eles só carregam quando você tocar neles.
        </p>
      </div>
      {escolha && <p className="cc-aviso-atual">Escolha atual: {escolha.terceiros ? "aceitar tudo" : "só o necessário"}.</p>}
      <div className="cc-aviso-botoes">
        <button type="button" className="cc-btn cc-btn-sim" onClick={() => escolher(true)}>
          Aceitar tudo
        </button>
        <button type="button" className="cc-btn" onClick={() => escolher(false)}>
          Só o necessário
        </button>
      </div>
      <p className="cc-aviso-pe">
        Mude quando quiser no rodapé, em &quot;Preferências de privacidade&quot;. <Link href="/politica-de-privacidade#cookies">Política de privacidade</Link>
      </p>
    </section>
  );
}

/** Link do rodapé e da política que reabre a janelinha. */
export function BotaoPreferencias({ className, children = "Preferências de privacidade" }: { className?: string; children?: React.ReactNode }) {
  return (
    <button type="button" className={className ?? "cc-link"} onClick={abrirPreferencias}>
      {children}
    </button>
  );
}
