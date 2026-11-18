"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "../icons";
import { usePlayer } from "../player/PlayerProvider";
import { Janela } from "../InfoModais";

export type Paroquia = {
  nome: string;
  cidade: string;
  foto: string | null;
  telefone: string | null;
  endereco: string | null;
  clero: string[];
  missas: string[];
  link: string;
  lat?: number;
  lng?: number;
};

type OpcaoTransporte = {
  nome: string;
  tarifa: string;
  detalhe?: string;
  icone: "onibus" | "trem" | "barco" | "moto";
};
type InfoTransporte = {
  opcoes: OpcaoTransporte[];
  pagamento: string;
  nota?: string;
  atualizado: string;
};

const TRANSPORTE: Record<string, InfoTransporte> = {
  Santos: {
    opcoes: [
      { nome: "Ônibus municipal (Rodocat)", tarifa: "R$ 5,25", detalhe: "Dinheiro ou BR Card", icone: "onibus" },
      { nome: "VLT Linha 1 – Valongo↔Barreiros", tarifa: "R$ 5,60", detalhe: "BR Card", icone: "trem" },
      { nome: "VLT Linha 2 – Valongo↔Chico de Paulo", tarifa: "R$ 5,60", detalhe: "BR Card", icone: "trem" },
      { nome: "Integração ônibus + VLT (até 60 min)", tarifa: "R$ 6,00", detalhe: "Somente BR Card", icone: "trem" },
    ],
    pagamento: "Dinheiro, BR Card (Bilhete Único Metropolitano)",
    nota: "O segundo trecho do VLT (Conselheiro Nébias–Valongo) pode ter tarifa gratuita — confirme no momento do embarque.",
    atualizado: "jan/2026",
  },
  "São Vicente": {
    opcoes: [
      { nome: "Ônibus municipal (Sancetur)", tarifa: "R$ 4,95", icone: "onibus" },
    ],
    pagamento: "Dinheiro ou cartão transporte",
    atualizado: "jan/2025",
  },
  Cubatão: {
    opcoes: [
      { nome: "Ônibus municipal", tarifa: "~R$ 5,25", icone: "onibus" },
      { nome: "Intermunicipal EMTU (p/ Santos)", tarifa: "A partir de R$ 6,00", detalhe: "Varia pelo trecho", icone: "onibus" },
    ],
    pagamento: "Dinheiro ou Bilhete Único Metropolitano",
    atualizado: "jan/2026",
  },
  Guarujá: {
    opcoes: [
      { nome: "Ônibus municipal (Guatransporte)", tarifa: "R$ 5,30", icone: "onibus" },
      { nome: "Balsa Santos–Guarujá (pedestres)", tarifa: "~R$ 7,00", detalhe: "Embarque no cais do Paquetá (Santos)", icone: "barco" },
    ],
    pagamento: "Dinheiro ou cartão transporte",
    atualizado: "fev/2026",
  },
  "Praia Grande": {
    opcoes: [
      { nome: "Ônibus municipal (Via. Piracicabana)", tarifa: "R$ 5,25", icone: "onibus" },
    ],
    pagamento: "Dinheiro ou cartão transporte",
    atualizado: "fev/2025",
  },
  Itanhaém: {
    opcoes: [
      { nome: "Ônibus municipal", tarifa: "R$ 4,20 (dinheiro) / R$ 4,00 (cartão)", icone: "onibus" },
    ],
    pagamento: "Dinheiro ou cartão transporte",
    atualizado: "jan/2025",
  },
  Peruíbe: {
    opcoes: [
      { nome: "Ônibus municipal", tarifa: "~R$ 4,50", icone: "onibus" },
    ],
    pagamento: "Dinheiro ou cartão transporte",
    atualizado: "2025",
  },
  Bertioga: {
    opcoes: [
      { nome: "Ônibus municipal", tarifa: "~R$ 5,50", icone: "onibus" },
    ],
    pagamento: "Dinheiro ou cartão transporte",
    atualizado: "2025",
  },
  Mongaguá: {
    opcoes: [
      { nome: "Ônibus municipal", tarifa: "R$ 4,30", icone: "onibus" },
    ],
    pagamento: "Dinheiro ou cartão transporte",
    atualizado: "nov/2025",
  },
};

const ICONE_TRANSPORTE: Record<OpcaoTransporte["icone"], string> = {
  onibus: "M4 16V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9M4 16h16M4 16v2.5M20 16v2.5M4 11h16M4 7h16M7 18.5h.01M17 18.5h.01",
  trem: "M6 3h12a2 2 0 0 1 2 2v12H4V5a2 2 0 0 1 2-2ZM4 11h16M4 7h16M7 17v3M17 17v3M7.5 14h.01M16.5 14h.01",
  barco: "M12 3v4M6 7h12l2 9H4L6 7ZM4 16h16M2 20h20",
  moto: "M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2.5M19 16v2.5M3.5 11h17M8 13.5h.01M16 13.5h.01",
};

function ModalTransito({ cidade, destino, onFechar }: { cidade: string; destino: string; onFechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    d.showModal();
    const handler = () => onFechar();
    d.addEventListener("close", handler);
    return () => d.removeEventListener("close", handler);
  }, [onFechar]);
  const info = TRANSPORTE[cidade];
  const urlMaps = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destino)}&travelmode=transit`;
  return (
    <dialog ref={ref} className="bs-transit-dialog" onClick={(e) => { if (e.target === e.currentTarget) onFechar(); }}>
      <div className="bs-transit-modal">
        <div className="bs-transit-cabecalho">
          <h3>🚌 Transporte público</h3>
          <button type="button" onClick={onFechar} className="bs-transit-fechar" aria-label="Fechar">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <p className="bs-transit-cidade">{cidade} · Diocese de Santos</p>
        {info ? (
          <>
            <ul className="bs-transit-lista">
              {info.opcoes.map((o, i) => (
                <li key={i} className="bs-transit-item">
                  <svg viewBox="0 0 24 24" className="bs-transit-ico" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={ICONE_TRANSPORTE[o.icone]} />
                  </svg>
                  <div>
                    <span className="bs-transit-nome">{o.nome}</span>
                    {o.detalhe && <span className="bs-transit-det"> — {o.detalhe}</span>}
                    <strong className="bs-transit-tarifa">{o.tarifa}</strong>
                  </div>
                </li>
              ))}
            </ul>
            <p className="bs-transit-pagamento">
              <svg viewBox="0 0 24 24" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" />
              </svg>
              {info.pagamento}
            </p>
            {info.nota && <p className="bs-transit-nota">ℹ️ {info.nota}</p>}
            <p className="bs-transit-atualizacao">Tarifas atualizadas em {info.atualizado}. Sujeito a alteração.</p>
          </>
        ) : (
          <p className="bs-transit-nota">Consulte a prefeitura local para tarifas de ônibus em {cidade}.</p>
        )}
        <a href={urlMaps} target="_blank" rel="noopener" className="bs-transit-btn">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z" />
          </svg>
          Ver rota de transporte público no Google Maps
        </a>
      </div>
    </dialog>
  );
}

const SECOES = [
  { id: "eventos", label: "Eventos" },
  { id: "noticias", label: "Notícias" },
  { id: "bispo", label: "Bispo" },
  { id: "paroquias", label: "Paróquias" },
];

export type Clerigo = {
  nome: string;
  tipo: "Diocesano" | "Religioso" | "Diácono";
  foto: string | null;
  nascimento: string | null;
  ordenacao: string | null;
  link: string | null;
  paroquias: { nome: string; cidade: string; funcao: string }[];
};

const semAcento = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/** Submenu fixo no mesmo estilo do site da rádio, com play à direita. */
export function SubMenuBaixada({
  extras = [],
  secoes = SECOES,
  marca = "Diocese de Santos",
}: {
  extras?: { id: string; label: string }[];
  secoes?: { id: string; label: string }[];
  marca?: string;
}) {
  // Os extras (ex.: Avisos) só aparecem quando a seção existe na página (o conteúdo chega depois).
  const [presentes, setPresentes] = useState<string[]>([]);
  useEffect(() => {
    const ver = () => setPresentes(extras.filter((e) => document.getElementById(e.id)).map((e) => e.id));
    ver();
    const mo = new MutationObserver(ver);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const itens = [...secoes, ...extras.filter((e) => presentes.includes(e.id))];
  const [atual, setAtual] = useState(itens[0].id);
  const { toggle, isPlaying, isCurrent, status, live } = usePlayer();
  const tocando = isPlaying(live);
  const lista = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (es) => {
        const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (v) setAtual(v.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    itens.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presentes.length]);

  useEffect(() => {
    const ul = lista.current;
    const el = ul?.querySelector<HTMLElement>('[aria-current="true"]');
    if (ul && el) ul.scrollTo({ left: el.offsetLeft - (ul.clientWidth - el.clientWidth) / 2, behavior: "smooth" });
  }, [atual]);

  return (
    <nav aria-label={`Navegação: ${marca}`} className="dio-sub">
      <div className="dio-sub-inner max-w-site">
        <span className="dio-sub-marca">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v18M7 8h10" />
          </svg>
          {marca}
        </span>
        <ul ref={lista} className="dio-sub-lista">
          {itens.map((i) => (
            <li key={i.id}>
              <a href={`#${i.id}`} className="dio-sub-link" aria-current={atual === i.id ? "true" : undefined}>
                {i.label}
              </a>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => toggle(live)} className="dio-sub-play" aria-pressed={tocando} aria-label={tocando ? "Pausar a rádio" : "Ouvir a rádio ao vivo"}>
          {isCurrent(live) && status === "loading" ? <span className="spinner" /> : tocando ? <PauseIcon className="size-4" /> : <PlayIcon className="ml-0.5 size-4" />}
        </button>
      </div>
    </nav>
  );
}

/** Janela com tudo da paróquia: foto, endereço, telefone, mapa, missas e clero. */
function JanelaParoquia({ p, onFechar }: { p: Paroquia | null; onFechar: () => void }) {
  const [transitoAberto, setTransitoAberto] = useState(false);
  // Fecha o modal de trânsito quando a paróquia muda
  const prevNome = useRef<string | null>(null);
  if (p?.nome !== prevNome.current) {
    prevNome.current = p?.nome ?? null;
    if (transitoAberto) setTransitoAberto(false);
  }
  const lugar = p ? `${p.nome}, ${(p.endereco ?? p.cidade).replace(/\s*\|\s*/g, ", ")}` : "";
  // Destino GPS: coordenadas quando disponíveis (mais preciso), endereço como fallback
  const destGps = p ? (p.lat && p.lng ? `${p.lat},${p.lng}` : encodeURIComponent(lugar)) : "";
  const urlCarro = `https://www.google.com/maps/dir/?api=1&destination=${destGps}&travelmode=driving&dir_action=navigate`;
  return (
    <>
      {transitoAberto && p && (
        <ModalTransito cidade={p.cidade} destino={lugar} onFechar={() => setTransitoAberto(false)} />
      )}
    <Janela aberta={Boolean(p)} onFechar={onFechar} titulo={p?.nome ?? "Paróquia"} subtitulo={p ? `${p.cidade}, Diocese de Santos` : undefined} className="bs-janela">
      {p && (
        <div className="bs-janela-corpo">
          {p.foto && <img src={p.foto} alt={`Fachada da ${p.nome}`} className="bs-janela-foto" referrerPolicy="no-referrer" />}
          <div className="bs-janela-grade">
            <div>
              {p.endereco && (
                <>
                  <h4>Endereço</h4>
                  <p>{p.endereco}</p>
                </>
              )}
              {p.telefone && (
                <>
                  <h4>Telefone</h4>
                  <p>
                    <a href={`tel:${p.telefone.replace(/\D/g, "")}`} className="underline">
                      {p.telefone}
                    </a>
                  </p>
                </>
              )}
              {p.missas.length > 0 && (
                <>
                  <h4>Horários de missas</h4>
                  <ul>
                    {p.missas.map((m, k) => (
                      <li key={k}>{m}</li>
                    ))}
                  </ul>
                </>
              )}
              {p.clero.length > 0 && (
                <>
                  <h4>Clero</h4>
                  <ul>
                    {p.clero.map((m, k) => (
                      <li key={k}>{m}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            {p.endereco && (
              <div>
                <iframe
                  className="bs-janela-mapa"
                  title={`Mapa: ${p.nome}`}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(lugar)}&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <div className="bs-rotas">
                  <a href={urlCarro} target="_blank" rel="noopener" className="bs-rota bs-rota-carro">
                    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2.5M19 16v2.5M3.5 11h17M8 13.5h.01M16 13.5h.01" />
                    </svg>
                    Rota de carro ou moto
                  </a>
                  <button type="button" onClick={() => setTransitoAberto(true)} className="bs-rota">
                    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6 3h12a2 2 0 0 1 2 2v12H4V5a2 2 0 0 1 2-2ZM4 11h16M4 7h16M7 17v3M17 17v3M7.5 14h.01M16.5 14h.01" />
                    </svg>
                    Transporte público
                  </button>
                </div>
              </div>
            )}
          </div>
          <p className="bs-janela-nota">Dados do site oficial da Diocese de Santos. Confirme os horários com a paróquia.</p>
        </div>
      )}
    </Janela>
    </>
  );
}

/** Todas as paróquias da Diocese de Santos, por cidade, com busca. */
export function Paroquias({ paroquias }: { paroquias: Paroquia[] }) {
  const cidades = useMemo(() => [...new Set(paroquias.map((p) => p.cidade))], [paroquias]);
  const [cidade, setCidade] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [aberta, setAberta] = useState<string | null>(null);

  const visiveis = paroquias.filter((p) => {
    if (cidade && p.cidade !== cidade) return false;
    const q = semAcento(busca.trim());
    return !q || semAcento(`${p.nome} ${p.cidade} ${p.endereco ?? ""} ${p.clero.join(" ")}`).includes(q);
  });

  return (
    <div>
      <div className="dio-cabeca mt-4">
        <div className="dio-chips !mt-0" role="group" aria-label="Cidades">
          <button type="button" className="dio-chip" aria-pressed={cidade === null} onClick={() => setCidade(null)}>
            Todas <small>{paroquias.length}</small>
          </button>
          {cidades.map((c) => (
            <button key={c} type="button" className="dio-chip" aria-pressed={cidade === c} onClick={() => setCidade(c)}>
              {c} <small>{paroquias.filter((p) => p.cidade === c).length}</small>
            </button>
          ))}
        </div>
        <label className="dio-campo dio-campo-curto">
          <span className="sr-only">Buscar paróquia</span>
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar paróquia, bairro ou padre" autoComplete="off" />
        </label>
      </div>

      <ul className="bs-paroquias">
        {visiveis.map((p) => (
          <li key={p.link}>
            <button type="button" className="bs-paroquia" onClick={() => setAberta(p.link)} aria-haspopup="dialog">
              {p.foto ? <img src={p.foto} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className="bs-paroquia-sem-foto" aria-hidden="true">✝</span>}
              <span className="bs-paroquia-corpo">
                <span className="dio-tipo">{p.cidade}</span>
                <span className="bs-paroquia-nome">{p.nome}</span>
                {p.endereco && <span className="dio-onde">{p.endereco}</span>}
                <span className="bs-paroquia-mais">Missas, contato e mapa</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <JanelaParoquia p={paroquias.find((x) => x.link === aberta) ?? null} onFechar={() => setAberta(null)} />
      {visiveis.length === 0 && <p className="dio-vazio">Nenhuma paróquia encontrada. Tente outro nome ou bairro.</p>}
    </div>
  );
}

const TIPOS_CLERO: { id: Clerigo["tipo"] | null; label: string }[] = [
  { id: null, label: "Todos" },
  { id: "Diocesano", label: "Padres diocesanos" },
  { id: "Religioso", label: "Padres religiosos" },
  { id: "Diácono", label: "Diáconos" },
];

/** Todo o clero da diocese, com a paróquia onde cada um atua; filtro por tipo e por cidade, e busca. */
export function Padres({ clero }: { clero: Clerigo[] }) {
  const [tipo, setTipo] = useState<Clerigo["tipo"] | null>(null);
  const [cidade, setCidade] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [todos, setTodos] = useState(false);
  const cidades = useMemo(() => [...new Set(clero.flatMap((c) => c.paroquias.map((p) => p.cidade)))].sort((a, b) => a.localeCompare(b, "pt")), [clero]);

  const visiveis = clero.filter((c) => {
    if (tipo && c.tipo !== tipo) return false;
    if (cidade && !c.paroquias.some((p) => p.cidade === cidade)) return false;
    const q = semAcento(busca.trim());
    return !q || semAcento(`${c.nome} ${c.paroquias.map((p) => `${p.nome} ${p.cidade}`).join(" ")}`).includes(q);
  });
  const LIMITE = 24;
  const mostrados = todos || busca || cidade ? visiveis : visiveis.slice(0, LIMITE);

  return (
    <div>
      <div className="dio-chips" role="group" aria-label="Tipo">
        {TIPOS_CLERO.map((t) => (
          <button key={t.label} type="button" className="dio-chip" aria-pressed={tipo === t.id} onClick={() => setTipo(t.id)}>
            {t.label} <small>{t.id ? clero.filter((c) => c.tipo === t.id).length : clero.length}</small>
          </button>
        ))}
      </div>
      <div className="dio-cabeca mt-3">
        <label className="dio-select">
          <span className="sr-only">Cidade</span>
          <select value={cidade ?? ""} onChange={(e) => setCidade(e.target.value || null)}>
            <option value="">Todas as cidades</option>
            {cidades.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="dio-campo dio-campo-curto">
          <span className="sr-only">Buscar padre ou paróquia</span>
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar padre ou paróquia" autoComplete="off" />
        </label>
      </div>

      <ul className="bs-clero">
        {mostrados.map((c) => (
          <li key={`${c.nome}${c.link}`} className="bs-padre">
            {c.foto ? <img src={c.foto} alt={`Foto de ${c.nome}`} loading="lazy" referrerPolicy="no-referrer" /> : <span className="bs-padre-sem-foto" aria-hidden="true">✝</span>}
            <div className="bs-padre-corpo">
              <span className="dio-tipo">{c.tipo === "Diácono" ? "Diácono" : `Padre ${c.tipo.toLowerCase()}`}</span>
              <h3>{c.nome}</h3>
              {c.paroquias.length > 0 ? (
                <ul className="bs-padre-paroquias">
                  {c.paroquias.map((p) => (
                    <li key={p.nome + p.cidade}>
                      {p.funcao && <strong>{p.funcao}: </strong>}
                      {p.nome}, {p.cidade}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="bs-padre-sem">Sem paróquia indicada no site da diocese</p>
              )}
              {c.ordenacao && <p className="bs-padre-data">Ordenação: {c.ordenacao}</p>}
            </div>
          </li>
        ))}
      </ul>
      {visiveis.length === 0 && <p className="dio-vazio">Ninguém encontrado. Tente outro nome ou paróquia.</p>}
      {!todos && !busca && !cidade && visiveis.length > LIMITE && (
        <button type="button" className="dio-btn-leve mt-4" onClick={() => setTodos(true)}>
          Ver todos os {visiveis.length}
        </button>
      )}
    </div>
  );
}
