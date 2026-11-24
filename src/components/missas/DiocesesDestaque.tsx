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

const ICONE = {
  mapa: "M12 2a7 7 0 0 1 7 7c0 4.9-7 13-7 13S5 13.9 5 9a7 7 0 0 1 7-7ZM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  onibus: "M3 4h18v13H3zM8 17v3M16 17v3M3 10h18",
  tel: "M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 4.2 2 2 0 0 1 5 2h3a2 2 0 0 1 2 1.7 12.7 12.7 0 0 0 .7 2.8 2 2 0 0 1-.5 2.1l-1.3 1.3a16 16 0 0 0 6.9 6.9l1.3-1.3a2 2 0 0 1 2.1-.4 12.7 12.7 0 0 0 2.8.7A2 2 0 0 1 22 16.9Z",
  igreja: "M3 21h18M6 21V10M18 21V10M12 3l9 7H3l9-7ZM12 3v4M10 7h4",
};
const Icone = ({ d, className = "size-4" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

/** Esquerda: a catedral (ou a basílica) com missas, confissões e como chegar. */
function CardCatedral({ d, rotulo, abrir }: { d: DioceseDestaque; rotulo: string; abrir: (tipo: "rotas" | "transporte") => void }) {
  return (
    <article className="mi-catedral-card">
      <div className="mi-catedral-card-header" style={{ background: "#0b2668" }}>
        <Icone d={ICONE.igreja} className="mi-catedral-card-icone" />
        <div>
          <p className="mi-catedral-card-diocese">{rotulo}</p>
          <h3 className="mi-catedral-card-nome">{d.catedral}</h3>
          <p className="mi-catedral-card-ende">{[d.nome, d.endereco].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      <div className="mi-catedral-card-corpo">
        {d.km !== null && <p className="mi-catedral-card-dist">{distTexto(d.km)} de você</p>}
        <p className="mi-catedral-card-sub">Missas</p>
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
        <p className="mi-catedral-card-sub">Confissões</p>
        <p className="mi-catedral-card-conf">{d.confissoes ?? "Confirme os horários na secretaria da catedral."}</p>
        {d.fonte && <p className="mi-catedral-card-fonte">Horários: {d.fonte}. Em dias de festa, confirme com a catedral.</p>}
        <div className="mi-catedral-card-acoes">
          <button type="button" className="mp-modal-btn mp-modal-btn-forte" onClick={() => abrir("rotas")}>
            <Icone d={ICONE.mapa} />
            Como chegar
          </button>
          <button type="button" className="mp-modal-btn" onClick={() => abrir("transporte")}>
            <Icone d={ICONE.onibus} />
            Transporte público
          </button>
          {d.telefone && (
            <a href={`tel:${d.telefone.replace(/[^\d+]/g, "")}`} className="mp-modal-btn">
              <Icone d={ICONE.tel} />
              Ligar
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

/** Direita: o bispo da diocese, com foto de perfil. */
function CardBispo({ d }: { d: DioceseDestaque }) {
  const arqui = /^arqui/i.test(d.nome);
  return (
    <article className="mi-bispo-card">
      {d.bispo ? (
        <>
          {d.bispo.foto ? (
            <img src={d.bispo.foto} alt={d.bispo.nome} className="mi-bispo-card-foto" loading="lazy" />
          ) : (
            <span className="mi-bispo-card-foto mi-bispo-iniciais" aria-hidden="true">
              {iniciais(d.bispo.nome)}
            </span>
          )}
          <p className="mi-bispo-card-cargo">{arqui ? "Arcebispo metropolitano" : "Bispo diocesano"}</p>
          <h3 className="mi-bispo-card-nome">{d.bispo.nome}</h3>
          <p className="mi-bispo-card-diocese">{d.nome}</p>
          {d.bispo.desde && (
            <p className="mi-bispo-card-desde">
              {arqui ? "Arcebispo" : "Bispo"} desta {arqui ? "arquidiocese" : "diocese"} desde {d.bispo.desde}
            </p>
          )}
        </>
      ) : (
        <>
          <span className="mi-bispo-card-foto mi-bispo-iniciais" aria-hidden="true">
            <Icone d={ICONE.igreja} className="size-10" />
          </span>
          <p className="mi-bispo-card-cargo">Sé vacante</p>
          <h3 className="mi-bispo-card-nome">Aguardando a nomeação do novo bispo</h3>
          <p className="mi-bispo-card-diocese">{d.nome}</p>
          {d.vacante?.administrador && <p className="mi-bispo-card-desde">Administrador: {d.vacante.administrador}</p>}
        </>
      )}
      {d.site && (
        <a href={d.site} target="_blank" rel="noopener" className="pill-btn mi-bispo-card-site">
          Site da {arqui ? "arquidiocese" : "diocese"}
        </a>
      )}
    </article>
  );
}

/** A diocese da cidade do aparelho: a catedral à esquerda e o bispo à direita. */
export function DiocesesDestaque({
  inicial,
  fixa = false,
  rotuloFixo,
  semBispo = false,
}: {
  inicial: DioceseDestaque[];
  fixa?: boolean;
  /** Texto acima do nome da catedral (ex.: "Sede da Diocese de Santos"). */
  rotuloFixo?: string;
  /** Esconde o cartão do bispo (quando a página já tem a seção do bispo). */
  semBispo?: boolean;
}) {
  const [dioceses, setDioceses] = useState(inicial);
  const [cidade, setCidade] = useState<string | null>(null);
  const [origem, setOrigem] = useState<Origem | null>(null);
  const [janela, setJanela] = useState<{ tipo: "rotas" | "transporte"; destino: Destino } | null>(null);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (janela) ref.current?.showModal();
    else ref.current?.close();
  }, [janela]);

  useEffect(() => {
    // Modo fixo: mostra só a diocese recebida, sem pedir a localização.
    if (fixa || !("geolocation" in navigator)) return;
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
          /* fica com a diocese padrão */
        }
      },
      () => {},
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 },
    );
    return () => {
      vivo = false;
    };
  }, [fixa]);

  const d = dioceses[0];
  if (!d) return null;
  // Sem a localização, mostra a diocese da rádio
  const rotulo = rotuloFixo ?? (cidade ? "Sua diocese" : "Casa da Rádio Conexão Católica");

  return (
    <>
      <div className={`mi-diocese-regiao${semBispo ? " mi-so-catedral" : ""}`}>
        <CardCatedral
          d={{ ...d, km: null }}
          rotulo={rotulo}
          abrir={(tipo) => setJanela({ tipo, destino: { nome: d.catedral, lat: d.lat, lon: d.lon, cidade: d.sede, endereco: d.endereco } })}
        />
        {!semBispo && <CardBispo d={d} />}
      </div>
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
