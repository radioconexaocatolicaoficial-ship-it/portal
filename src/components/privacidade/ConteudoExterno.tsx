"use client";

import { useState } from "react";
import { useTerceiros } from "@/lib/consentimento";

/**
 * Vídeo ou mapa de outra empresa. Sem o "Aceitar tudo", mostra um aviso no lugar e só carrega quando a pessoa toca em "Mostrar".
 * className vai no aviso para ele ocupar o mesmo espaço do conteúdo.
 */
export function ConteudoExterno({
  servico,
  tipo,
  abrirEm,
  className,
  children,
}: {
  servico: "YouTube" | "Google Maps" | "Facebook" | "Instagram";
  tipo: "vídeo" | "mapa";
  abrirEm?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const aceito = useTerceiros();
  const [mostrar, setMostrar] = useState(false);
  if (aceito || mostrar) return <>{children}</>;
  return (
    <div className={`cc-externo ${className ?? ""}`}>
      <p>
        Este {tipo} é do <strong>{servico}</strong>, que pode gravar cookies próprios.
      </p>
      <div className="cc-externo-botoes">
        <button type="button" className="cc-btn cc-btn-sim" onClick={() => setMostrar(true)}>
          Mostrar {tipo}
        </button>
        {abrirEm && (
          <a href={abrirEm} target="_blank" rel="noopener" className="cc-btn">
            Abrir no {servico}
          </a>
        )}
      </div>
    </div>
  );
}
