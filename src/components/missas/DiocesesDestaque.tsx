"use client";

import { useEffect, useRef, useState } from "react";
import { ConteudoRotas, ConteudoTransporte, type Destino, type Origem } from "@/components/missas/ComoChegar";
import type { DioceseDestaque } from "@/lib/dioceses-destaque";

const distTexto = (d: number) => (d < 1 ? `${Math.round(d * 1000)} m` : `${Math.round(d).toLocaleString("pt-BR")} km`);
const iniciais = (nome: string) =>
  nome
    .replace(/^dom\s+/i, "")
    .split(/\s+/)
    .filter((p) => p.length > 2)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

type Janela = { tipo: "rotas" | "transporte"; destino: Destino } | null;

function Card({ d, rotulo, cor, abrir }: { d: DioceseDestaque; rotulo: string; cor: string; abrir: (tipo: "rotas" | "transporte") => void }) {
  return (
    <li className="mi-catedral-card">
      <div className="mi-catedral-card-header" style={{ background: cor }}>
        {d.bispo?.foto ? (
          <img src={d.bispo.foto} alt={d.bispo.nome} className="mi-bispo-foto" loading="lazy" />
        ) : d.bispo ? (
          <span className="mi-bispo-foto mi-bispo-iniciais" aria-hidden="true">
            {iniciais(d.bispo.nome)}
          </span>
        ) : (
          <svg viewBox="0 0 24 24" className="mi-catedral-card-icone" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 21h18M6 21V10M18 21V10M12 3l9 7H3l9-7ZM12 3v4M10 7h4" />
          </svg>
        )}
        <div>
          <p className="mi-catedral-card-diocese">{rotulo}</p>
          <h3 className="mi-catedral-card-nome">{d.catedral}</h3>
          <p className="mi-catedral-card-ende">{[d.nome, d.endereco].filter(Boolean).join(" · ")}</p>
          {d.bispo && (
            <p className="mi-bispo-nome">
              <span>{/^arqui/i.test(d.nome) ? "Arcebispo" : "Bispo"}:</span> {d.bispo.nome}
            </p>
          )}
          {d.vacante && (
            <p className="mi-bispo-nome">
              <span>Sé vacante:</span> aguardando a nomeação do novo bispo
              {d.vacante.administrador ? ` · Administrador: ${d.vacante.administrador}` : ""}
            </p>
          )}
        </div>
      </div>
      <div className="mi-catedral-card-corpo">
        {d.km !== null && <p className="mi-catedral-card-dist">{distTexto(d.km)} de você</p>}
        <p className="mi-catedral-card-sub">Missas na catedral</p>
        {d.horarios.length > 0 ? (
          <ul className="mi-catedral-card-horas">
            {d.horarios.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        ) : (
          <p className="mi-catedral-card-conf">
            Os horários desta catedral ainda não estão no portal.
            {d.site && (
              <>
                {" "}
                Veja no{" "}
                <a href={d.site} target="_blank" rel="noopener" className="underline">
                  site da diocese
                </a>{" "}
                ou
              </>
            )}{" "}
            <a
              href={`https://wa.me/5511961605164?text=${encodeURIComponent(`Olá! Seguem os horários das missas da ${d.catedral} (${d.nome}) para o portal Conexão Católica: `)}`}
              target="_blank"
              rel="noopener"
              className="underline"
            >
              mande os horários pelo WhatsApp da rádio
            </a>
            .
          </p>
        )}
        {d.confissoes && (
          <p className="mi-catedral-card-conf">
            <span className="font-semibold">Confissões:</span> {d.confissoes}
          </p>
        )}
        {d.fonte && <p className="mi-catedral-card-fonte">Horários: {d.fonte}. Confirme com a catedral em dias de festa.</p>}
        <div className="mi-catedral-card-acoes">
          <button type="button" className="mp-modal-btn mp-modal-btn-forte" onClick={() => abrir("rotas")}>
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 2a7 7 0 0 1 7 7c0 4.9-7 13-7 13S5 13.9 5 9a7 7 0 0 1 7-7ZM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
            </svg>
            Como chegar
          </button>
          <button type="button" className="mp-modal-btn" onClick={() => abrir("transporte")}>
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="13" rx="3" />
              <path d="M8 17v3M16 17v3M3 10h18" />
            </svg>
            Transporte público
          </button>
          {d.telefone && (
            <a href={`tel:${d.telefone.replace(/[^\d+]/g, "")}`} className="mp-modal-btn">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 4.2 2 2 0 0 1 5 2h3a2 2 0 0 1 2 1.7 12.7 12.7 0 0 0 .7 2.8 2 2 0 0 1-.5 2.1l-1.3 1.3a16 16 0 0 0 6.9 6.9l1.3-1.3a2 2 0 0 1 2.1-.4 12.7 12.7 0 0 0 2.8.7A2 2 0 0 1 22 16.9Z" />
              </svg>
              Ligar
            </a>
          )}
        </div>
      </div>
    </li>
  );
}

/** Esquerda: a diocese da cidade do aparelho. Direita: a diocese mais próxima depois dela. */
export function DiocesesDestaque({ inicial }: { inicial: DioceseDestaque[] }) {
  const [dioceses, setDioceses] = useState(inicial);
  const [cidade, setCidade] = useState<string | null>(null);
  const [origem, setOrigem] = useState<Origem | null>(null);
  const [janela, setJanela] = useState<Janela>(null);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (janela) ref.current?.showModal();
    else ref.current?.close();
  }, [janela]);

  useEffect(() => {
    if (!("geolocation" in navigator)) return;
    let vivo = true;
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const { latitude: lat, longitude: lon } = coords;
          const c = (await (await fetch(`/api/cidade?lat=${lat}&lon=${lon}`)).json()) as { cidade: string | null; uf: string | null; bairro?: string | null };
          if (vivo) setOrigem({ lat, lon, nome: [c.bairro, c.cidade].filter(Boolean).join(", "), gps: true });
          const q = new URLSearchParams({ lat: String(lat), lon: String(lon), ...(c.cidade ? { cidade: c.cidade } : {}), ...(c.uf ? { uf: c.uf } : {}) });
          const r = (await (await fetch(`/api/dioceses-destaque?${q}`)).json()) as { dioceses?: DioceseDestaque[] };
          if (vivo && r.dioceses?.length) {
            setDioceses(r.dioceses);
            setCidade(c.cidade);
          }
        } catch {
          /* fica com as dioceses padrão */
        }
      },
      () => {},
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 },
    );
    return () => {
      vivo = false;
    };
  }, []);

  // Sem a localização, mostra as duas dioceses que o portal acompanha.
  const rotulos = cidade ? [`Diocese de ${cidade}`, "Diocese mais próxima"] : ["Casa da Rádio Conexão Católica", "Litoral paulista"];

  return (
    <>
      <ul className="mi-catedrais-grade">
        {dioceses.slice(0, 2).map((d, i) => (
          <Card
            key={d.id}
            d={i === 0 ? { ...d, km: null } : d}
            rotulo={rotulos[i]}
            cor={i === 0 ? "#0b2668" : "#1a3a6b"}
            abrir={(tipo) => setJanela({ tipo, destino: { nome: d.catedral, lat: d.lat, lon: d.lon, cidade: d.sede, endereco: d.endereco } })}
          />
        ))}
      </ul>
      <dialog ref={ref} className="mp-sub-modal" onClick={(e) => e.target === ref.current && setJanela(null)} onClose={() => setJanela(null)}>
        {janela && (
          <div className="mp-sub-corpo">
            <p className="mp-sub-titulo">{janela.tipo === "rotas" ? "Como chegar" : "Transporte público"}</p>
            {janela.tipo === "rotas" ? <ConteudoRotas origem={origem} destino={janela.destino} /> : <ConteudoTransporte origem={origem} destino={janela.destino} />}
            <button type="button" className="pill-btn mt-4 w-full justify-center" onClick={() => setJanela(null)}>
              Fechar
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
