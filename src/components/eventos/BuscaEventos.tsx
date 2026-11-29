"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import mapa from "@/lib/brasil-mapa.json";
import { Janela } from "@/components/InfoModais";
import { ConteudoExterno } from "@/components/privacidade/ConteudoExterno";

/**
 * Busca de eventos por lugar, no topo da página de eventos:
 * - à esquerda, os campos na ordem cidade, estado e município;
 * - à direita, o mapa do Brasil: o estado clicado abre uma janela para escolher o município
 *   e ver os eventos, as paróquias e os locais dos eventos de lá.
 * Os eventos chegam das fontes sem endereço estruturado: o lugar é achado no texto da matéria
 * (nome da cidade, nome ou sigla do estado, capital). A lista de municípios é a do IBGE (public/dados/municipios.json).
 */
export type EventoBusca = { id: string; href: string; titulo: string; resumo: string; texto: string; imagem: string | null; data: string; fonte: string; tags: string[] };

type Uf = { uf: string; nome: string; d: string };
const UFS: Uf[] = (mapa.paths as Uf[]).slice().sort((a, b) => a.nome.localeCompare(b.nome, "pt"));
const nomeUf = (uf: string) => UFS.find((u) => u.uf === uf)?.nome ?? uf;

const CAPITAIS: Record<string, string> = {
  AC: "Rio Branco", AL: "Maceió", AP: "Macapá", AM: "Manaus", BA: "Salvador", CE: "Fortaleza", DF: "Brasília", ES: "Vitória",
  GO: "Goiânia", MA: "São Luís", MT: "Cuiabá", MS: "Campo Grande", MG: "Belo Horizonte", PA: "Belém", PB: "João Pessoa",
  PR: "Curitiba", PE: "Recife", PI: "Teresina", RJ: "Rio de Janeiro", RN: "Natal", RS: "Porto Alegre", RO: "Porto Velho",
  RR: "Boa Vista", SC: "Florianópolis", SP: "São Paulo", SE: "Aracaju", TO: "Palmas",
};

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** O nome aparece como palavra inteira no texto (já normalizado)? */
const menciona = (texto: string, nome: string) => new RegExp(`(^|[^a-z0-9])${escapar(norm(nome))}([^a-z0-9]|$)`).test(texto);

function doEstado(e: EventoBusca & { n: string }, uf: string) {
  if (uf === "SP" && (e.tags.includes("sao-paulo") || e.tags.includes("litoral"))) return true;
  // Sigla no formato usado nas matérias: "Aparecida (SP)", "Santos - SP", "Santos/SP"
  if (new RegExp(`(\\(${uf}\\)|[-/–]\\s?${uf}\\b)`).test(e.texto)) return true;
  return menciona(e.n, nomeUf(uf)) || menciona(e.n, CAPITAIS[uf]);
}

/** Evento na cidade: o nome dela no texto e, quando o estado é conhecido, o evento também é do estado
 * (evita que "Santos" case com "todos os santos" numa matéria de outro estado). */
const naCidade = (e: EventoBusca & { n: string }, nome: string, uf: string) => menciona(e.n, nome) && (!uf || doEstado(e, uf));

const mapsBusca = (q: string) => `https://www.google.com/maps/search/${encodeURIComponent(q)}`;
const mapsEmbed = (q: string) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;

export function BuscaEventos({ eventos, acoes }: { eventos: EventoBusca[]; acoes?: React.ReactNode }) {
  const lista = useMemo(() => eventos.map((e) => ({ ...e, n: norm(`${e.titulo} ${e.resumo} ${e.texto}`) })), [eventos]);
  const [municipios, setMunicipios] = useState<Record<string, string[]> | null>(null);
  const [cidade, setCidade] = useState("");
  const [uf, setUf] = useState("");
  const [municipio, setMunicipio] = useState("");
  const [sugerir, setSugerir] = useState(false);
  const [janela, setJanela] = useState<string | null>(null);

  // A lista de municípios (84 KB) só é baixada quando alguém vai usar a busca
  const carregar = () => {
    if (municipios) return;
    fetch("/dados/municipios.json")
      .then((r) => r.json())
      .then(setMunicipios)
      .catch(() => {});
  };

  const porEstado = useMemo(() => {
    const m: Record<string, number> = {};
    for (const u of UFS) m[u.uf] = lista.filter((e) => doEstado(e, u.uf)).length;
    return m;
  }, [lista]);

  // Sugestões de cidade: municípios de todo o Brasil que começam com o que foi digitado
  const sugestoes = useMemo(() => {
    const q = norm(cidade.trim());
    if (!municipios || q.length < 2) return [];
    const out: { nome: string; uf: string }[] = [];
    for (const [sigla, nomes] of Object.entries(municipios))
      for (const nome of nomes) if (norm(nome).startsWith(q)) out.push({ nome, uf: sigla });
    // Nome igual ao digitado primeiro, depois os mais curtos (o "Santos" antes de "Santo Antônio do...")
    const exato = (x: { nome: string }) => (norm(x.nome) === q ? 0 : 1);
    return out.sort((a, b) => exato(a) - exato(b) || a.nome.length - b.nome.length || a.nome.localeCompare(b.nome, "pt")).slice(0, 8);
  }, [cidade, municipios]);

  const estadosComEventos = Object.values(porEstado).filter(Boolean).length;
  const fontes = useMemo(() => new Set(lista.map((e) => e.fonte)).size, [lista]);

  const local = municipio || cidade.trim();
  const ativo = Boolean(local || uf);
  const achados = useMemo(() => {
    if (!ativo) return [];
    // Com cidade/município: o nome dele no texto. Só com o estado: o estado (nome, sigla, capital).
    return lista.filter((e) => (local ? naCidade(e, local, uf) : doEstado(e, uf)));
  }, [lista, local, uf, ativo]);

  const escolherCidade = (nome: string, sigla: string) => {
    setCidade(nome);
    setUf(sigla);
    setMunicipio(nome);
    setSugerir(false);
  };
  const limpar = () => {
    setCidade("");
    setUf("");
    setMunicipio("");
  };
  const ondeTexto = local ? `${local}${uf ? ` (${uf})` : ""}` : nomeUf(uf);

  return (
    <>
      <div className="rd-duas evp-duas evp-busca">
        <div className="rd-col-txt">
          <span className="eyebrow">Busca por lugar</span>
          <h2 id="busca-ev-t">Encontre eventos perto de você</h2>
          <p className="lead">
            Pesquise pela cidade, pelo estado e pelo município, ou toque num estado no mapa para ver os eventos, as paróquias e os
            locais de lá.
          </p>

          <form className="evp-form" role="search" aria-label="Pesquisar eventos por lugar" onSubmit={(e) => e.preventDefault()}>
            <label className="relative block">
              <span className="evp-rotulo">Cidade</span>
              <input
                type="search"
                value={cidade}
                onFocus={() => {
                  carregar();
                  setSugerir(true);
                }}
                onBlur={() => setTimeout(() => setSugerir(false), 150)}
                onChange={(e) => {
                  setCidade(e.target.value);
                  setMunicipio("");
                  setSugerir(true);
                }}
                placeholder="Ex.: Santos"
                autoComplete="off"
                role="combobox"
                aria-expanded={sugerir && sugestoes.length > 0}
                aria-controls="be-sugestoes"
                aria-autocomplete="list"
                className="evp-campo evp-campo-texto"
              />
              {sugerir && sugestoes.length > 0 && (
                <ul id="be-sugestoes" role="listbox" className="be-sugestoes">
                  {sugestoes.map((s) => (
                    <li key={`${s.nome}-${s.uf}`} role="option" aria-selected={false}>
                      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => escolherCidade(s.nome, s.uf)}>
                        {s.nome} <span>{s.uf}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </label>
            <label className="block">
              <span className="evp-rotulo">Estado</span>
              <select
                value={uf}
                onFocus={carregar}
                onChange={(e) => {
                  setUf(e.target.value);
                  setMunicipio("");
                  carregar();
                }}
                className="evp-campo"
              >
                <option value="">Todos os estados</option>
                {UFS.map((u) => (
                  <option key={u.uf} value={u.uf}>
                    {u.nome}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="evp-rotulo">Município</span>
              <select
                value={municipio}
                onChange={(e) => {
                  setMunicipio(e.target.value);
                  setCidade(e.target.value);
                }}
                disabled={!uf || !municipios}
                className="evp-campo"
              >
                <option value="">{uf ? "Todos os municípios" : "Escolha o estado"}</option>
                {uf &&
                  municipios?.[uf]?.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
              </select>
            </label>
          </form>

          <div className="evp-resultado" aria-live="polite">
            {ativo && (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-semibold text-[var(--tinta)]">
                    {achados.length === 0
                      ? `Nenhum evento divulgado em ${ondeTexto} agora.`
                      : `${achados.length} ${achados.length === 1 ? "evento" : "eventos"} em ${ondeTexto}`}
                  </p>
                  <button type="button" onClick={limpar} className="evp-pilula">
                    Limpar busca
                  </button>
                  {local && (
                    <a href={mapsBusca(`paróquia católica em ${local}${uf ? `, ${uf}` : ""}`)} target="_blank" rel="noopener" className="evp-pilula">
                      Paróquias de {local} no mapa
                    </a>
                  )}
                </div>
                {achados.length > 0 && (
                  <ul className="be-achados be-achados-claro evp-achados mt-4">
                    {achados.slice(0, 8).map((e) => (
                      <li key={e.id}>
                        <Link href={e.href}>
                          <strong>{e.titulo}</strong>
                          <span>
                            {new Date(e.data).toLocaleDateString("pt-BR", { day: "numeric", month: "short", timeZone: "America/Sao_Paulo" })}, {e.fonte}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>

          <ul className="rd-numeros evp-resumo" aria-label="Resumo da agenda">
            <li>
              <b>{lista.length}</b>
              <span>{lista.length === 1 ? "evento na agenda" : "eventos na agenda"}</span>
            </li>
            <li>
              <b>{estadosComEventos}</b>
              <span>{estadosComEventos === 1 ? "estado com eventos" : "estados com eventos"}</span>
            </li>
            <li>
              <b>{fontes}</b>
              <span>{fontes === 1 ? "fonte católica" : "fontes católicas"}</span>
            </li>
          </ul>

          {acoes && <div className="evp-acoes">{acoes}</div>}
        </div>

        <figure className="be-mapa evp-mapa">
          <div className="evp-mapa-cab">
            <b>Mapa de eventos</b>
            <span>Os estados em dourado têm eventos divulgados agora. Toque num estado para ver os detalhes.</span>
          </div>
          <svg viewBox={mapa.viewBox} role="group" aria-label="Mapa do Brasil: escolha um estado">
            <g transform="scale(0.0001,-0.0001)">
              {UFS.map((u) => (
                <path
                  key={u.uf}
                  d={u.d}
                  role="button"
                  tabIndex={0}
                  aria-label={`${u.nome}: ${porEstado[u.uf] ? `${porEstado[u.uf]} ${porEstado[u.uf] === 1 ? "evento" : "eventos"}` : "sem eventos agora"}`}
                  className={`${porEstado[u.uf] ? "be-tem" : ""}${uf === u.uf ? " be-sel" : ""}`}
                  onClick={() => {
                    carregar();
                    setJanela(u.uf);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      carregar();
                      setJanela(u.uf);
                    }
                  }}
                >
                  <title>{u.nome}</title>
                </path>
              ))}
            </g>
          </svg>
          <figcaption className="mt-2 flex items-center justify-center gap-4 text-xs text-white/75">
            <span className="flex items-center gap-1.5">
              <i className="be-leg be-leg-tem" aria-hidden="true" /> Com eventos
            </span>
            <span className="flex items-center gap-1.5">
              <i className="be-leg" aria-hidden="true" /> Sem eventos agora
            </span>
          </figcaption>
        </figure>
      </div>

      {janela && (
        <JanelaEstado
          key={janela}
          uf={janela}
          municipios={municipios?.[janela] ?? null}
          eventos={lista}
          onFechar={() => setJanela(null)}
          onVerNaPagina={(m) => {
            setUf(janela);
            setMunicipio(m);
            setCidade(m);
            setJanela(null);
          }}
        />
      )}
    </>
  );
}

/** Janela do estado: escolha do município, eventos de lá, paróquias no mapa e os locais dos eventos. */
function JanelaEstado({
  uf,
  municipios,
  eventos,
  onFechar,
  onVerNaPagina,
}: {
  uf: string;
  municipios: string[] | null;
  eventos: (EventoBusca & { n: string })[];
  onFechar: () => void;
  onVerNaPagina: (municipio: string) => void;
}) {
  const nome = nomeUf(uf);
  const [mun, setMun] = useState("");
  const [filtro, setFiltro] = useState("");
  const [aba, setAba] = useState<"eventos" | "paroquias" | "locais">("eventos");
  const [aberta, setAberta] = useState(false);
  useEffect(() => setAberta(true), []);

  const lugar = mun ? `${mun}, ${uf}` : `${nome}, Brasil`;
  const doLugar = eventos.filter((e) => (mun ? naCidade(e, mun, uf) : doEstado(e, uf)));
  const opcoes = (municipios ?? []).filter((m) => !filtro || norm(m).includes(norm(filtro)));

  return (
    <Janela aberta={aberta} onFechar={onFechar} titulo={nome} subtitulo={mun ? `Município: ${mun}` : "Escolha o município"} className="be-janela">
      <div className="pt-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[var(--tinta-2)]">Procurar município</span>
            <input type="search" value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Digite o nome" className="be-campo-claro" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[var(--tinta-2)]">Cidade / município</span>
            <select value={mun} onChange={(e) => setMun(e.target.value)} className="be-campo-claro" disabled={!municipios}>
              <option value="">{municipios ? `Todo o estado (${municipios.length} municípios)` : "Carregando municípios..."}</option>
              {opcoes.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mp-grupo mt-4" role="tablist" aria-label="O que ver">
          {(
            [
              ["eventos", `Eventos (${doLugar.length})`],
              ["paroquias", "Paróquias"],
              ["locais", "Locais dos eventos"],
            ] as const
          ).map(([k, rotulo]) => (
            <button key={k} type="button" role="tab" aria-selected={aba === k} className="mp-opcao" onClick={() => setAba(k)}>
              {rotulo}
            </button>
          ))}
        </div>

        <div className="mt-4" role="tabpanel">
          {aba === "eventos" &&
            (doLugar.length ? (
              <ul className="be-achados be-achados-claro">
                {doLugar.slice(0, 12).map((e) => (
                  <li key={e.id}>
                    <Link href={e.href} onClick={onFechar}>
                      <strong>{e.titulo}</strong>
                      <span>
                        {new Date(e.data).toLocaleDateString("pt-BR", { day: "numeric", month: "short", timeZone: "America/Sao_Paulo" })}, {e.fonte}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[var(--tinta-2)]">
                Nenhum evento divulgado em {mun || nome} agora. Veja as paróquias na aba ao lado ou envie o evento da sua paróquia pelo WhatsApp da rádio.
              </p>
            ))}

          {aba === "paroquias" && (
            <>
              <div className="be-mapa-g">
                <ConteudoExterno servico="Google Maps" tipo="mapa" className="cc-encher">
                  <iframe key={lugar} src={mapsEmbed(`paróquia católica em ${lugar}`)} title={`Paróquias católicas em ${mun || nome}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                </ConteudoExterno>
              </div>
              <a href={mapsBusca(`paróquia católica em ${lugar}`)} target="_blank" rel="noopener" className="pill-btn mt-3">
                Abrir as paróquias no Google Maps
              </a>
            </>
          )}

          {aba === "locais" &&
            (doLugar.length ? (
              <ul className="be-locais">
                {doLugar.slice(0, 12).map((e) => (
                  <li key={e.id}>
                    <span className="min-w-0 flex-1 font-semibold">{e.titulo}</span>
                    <a href={mapsBusca(`${e.titulo} ${lugar}`)} target="_blank" rel="noopener" className="be-ver-mapa" aria-label={`Ver no mapa o local de: ${e.titulo}`}>
                      Ver no mapa
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[var(--tinta-2)]">Sem eventos divulgados em {mun || nome} agora, então não há locais para mostrar.</p>
            ))}
        </div>

        {mun && (
          <button type="button" className="pill-btn pill-gold mt-5" onClick={() => onVerNaPagina(mun)}>
            Pesquisar eventos de {mun} na página
          </button>
        )}
      </div>
    </Janela>
  );
}
