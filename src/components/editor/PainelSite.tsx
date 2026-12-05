"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ancoraDe,
  type Campo,
  type Card,
  type Evento,
  type ColunaRodape,
  type ItemMenu,
  novoId,
  type Rodape,
  type Secao,
  SECOES_PADRAO,
  type Site,
  TIPOS,
  type TipoSecao,
} from "@/lib/editor/tipos";

const LOGIN = "/api/baixada/admin/login";
const API = "/api/painel/site";

type Aba = "painel" | "pagina" | "menu" | "rodape" | "midia";
type Midia = { url: string; nome: string; tipo: "imagem" | "video"; tamanho: number };
type Aviso = { tipo: "ok" | "erro"; texto: string } | null;

const mover = <T,>(lista: T[], de: number, para: number): T[] => {
  if (para < 0 || para >= lista.length || de === para) return lista;
  const nova = [...lista];
  const [item] = nova.splice(de, 1);
  nova.splice(para, 0, item);
  return nova;
};

async function enviarArquivo(arquivo: File): Promise<Midia> {
  const r = await fetch(`/api/baixada/admin/upload?nome=${encodeURIComponent(arquivo.name)}`, { method: "PUT", body: arquivo });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.erro ?? "Não foi possível enviar o arquivo.");
  return d as Midia;
}

/** Conteúdo inicial de cada seção nova (o painel abre direto no formulário dela). */
function secaoNova(tipo: TipoSecao): Secao {
  const base = { id: novoId(), tipo, visivel: true };
  switch (tipo) {
    case "banner":
      return { ...base, rotulo: "", titulo: "Título do banner", texto: "Escreva aqui o texto do banner.", botao: { texto: "Saiba mais", link: "/" }, imagem: "/modelo/estudio.webp", altura: "media", alinhar: "esquerda" };
    case "texto":
      return { ...base, rotulo: "", titulo: "Novo texto", texto: "Escreva aqui o primeiro parágrafo.\n\nE aqui o segundo." };
    case "cards":
      return {
        ...base,
        rotulo: "",
        titulo: "Destaques",
        texto: "",
        colunas: 3,
        cards: [1, 2, 3].map((n) => ({ id: novoId(), imagem: "", titulo: `Card ${n}`, texto: "Texto do card.", link: "" })),
      };
    case "video":
      return { ...base, rotulo: "", titulo: "Vídeo", texto: "", video: "", capa: "" };
    default:
      return { ...structuredClone(SECOES_PADRAO.find((s) => s.tipo === tipo) ?? base), id: novoId() };
  }
}

function Icone({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`wp-ic ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const IC = {
  painel: "M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 9h8V3h-8z",
  pagina: "M6 3h9l4 4v14H6zM14 3v5h5",
  menu: "M4 6h16M4 12h16M4 18h10",
  rodape: "M4 4h16v16H4zM4 15h16M8 18h3M14 18h2",
  midia: "M4 5h16v14H4zM8 14l3-3 3 3 2-2 4 4M9 9h.01",
  relogio: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  diocese: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z",
  olho: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  olhoFechado: "M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2",
  cima: "M12 19V5M6 11l6-6 6 6",
  baixo: "M12 5v14M6 13l6 6 6-6",
  copiar: "M8 8h12v12H8zM4 16V4h12",
  lixo: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  mais: "M12 5v14M5 12h14",
  voltar: "M15 18l-6-6 6-6",
  arrastar: "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01",
  pc: "M3 4h18v12H3zM8 20h8M12 16v4",
  tablet: "M6 3h12v18H6zM11 18h2",
  celular: "M8 2h8v20H8zM11 18h2",
  externo: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  recarregar: "M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7",
  restaurar: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
};

/**
 * Painel do portal no estilo do WordPress (barra lateral escura, caixas brancas) com o editor de página do Elementor:
 * a página inicial dividida em seções que se arrastam, escondem, criam e editam (textos, imagens, botões, cards, vídeos),
 * a prévia ao vivo do site ao lado e o botão Publicar. Também edita o menu do topo e guarda a biblioteca de mídia.
 */
export function PainelSite() {
  const [estado, setEstado] = useState<"carregando" | "login" | "pronto">("carregando");
  const [primeiro, setPrimeiro] = useState(false);
  const [senha, setSenha] = useState("");
  const [site, setSite] = useState<Site | null>(null);
  const [publicado, setPublicado] = useState("");
  const [aba, setAba] = useState<Aba>("painel");
  const [sel, setSel] = useState<string | null>(null);
  const [adicionando, setAdicionando] = useState(false);
  const [aviso, setAviso] = useState<Aviso>(null);
  const [publicando, setPublicando] = useState(false);
  const [aparelho, setAparelho] = useState<"pc" | "tablet" | "celular">("pc");
  const [versao, setVersao] = useState(0);
  const [biblioteca, setBiblioteca] = useState<{ tipo: "imagem" | "video"; escolher: (url: string) => void } | null>(null);
  const iframe = useRef<HTMLIFrameElement>(null);
  const rolagem = useRef<number | null>(null);

  const comparavel = (s: Site | null) => (s ? JSON.stringify({ secoes: s.secoes, menu: s.menu, rodape: s.rodape }) : "");
  const mudou = !!site && comparavel(site) !== publicado;

  const carregar = useCallback(async () => {
    const r = await fetch(API, { cache: "no-store" });
    const d = (await r.json()) as Site;
    setSite(d);
    setPublicado(comparavel(d));
    setEstado("pronto");
  }, []);

  useEffect(() => {
    fetch(LOGIN, { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { logado: boolean; senhaDefinida: boolean }) => {
        setPrimeiro(!d.senhaDefinida);
        if (d.logado) return carregar();
        setEstado("login");
      })
      .catch(() => setEstado("login"));
  }, [carregar]);

  // Rascunho: a cada alteração (com uma pausa), guarda no servidor e recarrega a prévia no mesmo ponto da página
  useEffect(() => {
    if (!site) return;
    const t = setTimeout(() => {
      void fetch(`${API}?rascunho=1`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ secoes: site.secoes, menu: site.menu, rodape: site.rodape }) })
        .then((r) => {
          if (!r.ok) return;
          try {
            rolagem.current = iframe.current?.contentWindow?.scrollY ?? null;
          } catch {
            rolagem.current = null;
          }
          setVersao((v) => v + 1);
        })
        .catch(() => {});
    }, 900);
    return () => clearTimeout(t);
  }, [site]);

  useEffect(() => {
    if (!mudou) return;
    const alerta = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", alerta);
    return () => removeEventListener("beforeunload", alerta);
  }, [mudou]);

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch(LOGIN, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ senha }) });
    if (r.ok) {
      setAviso(null);
      await carregar();
    } else setAviso({ tipo: "erro", texto: (await r.json().catch(() => ({}))).erro ?? "Não foi possível entrar." });
  };

  const sair = async () => {
    if (mudou && !confirm("Há alterações que não foram publicadas. Sair mesmo assim?")) return;
    await fetch(LOGIN, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sair: true }) });
    setEstado("login");
    setSenha("");
  };

  const publicar = async () => {
    if (!site) return;
    setPublicando(true);
    setAviso(null);
    try {
      const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ secoes: site.secoes, menu: site.menu, rodape: site.rodape }) });
      const d = await r.json().catch(() => ({}));
      if (r.status === 401) {
        setEstado("login");
        throw new Error("A sessão expirou: entre de novo (suas alterações continuam aqui).");
      }
      if (!r.ok) throw new Error(d.erro ?? "Não foi possível publicar.");
      setSite(d.site);
      setPublicado(comparavel(d.site));
      setAviso({ tipo: "ok", texto: "Publicado! O portal já mostra as alterações." });
    } catch (e) {
      setAviso({ tipo: "erro", texto: e instanceof Error ? e.message : "Não foi possível publicar." });
    } finally {
      setPublicando(false);
    }
  };

  const descartar = () => {
    if (!confirm("Descartar todas as alterações que ainda não foram publicadas?")) return;
    setSite(JSON.parse(publicado));
    setSel(null);
    setAviso(null);
  };

  // ---- edição das seções ----
  const secoes = site?.secoes ?? [];
  const setSecoes = (f: (l: Secao[]) => Secao[]) => {
    setSite((s) => (s ? { ...s, secoes: f(s.secoes) } : s));
    setAviso(null);
  };
  const mudarSecao = (id: string, patch: Partial<Secao>) => setSecoes((l) => l.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const atual = secoes.find((s) => s.id === sel) ?? null;

  const irPara = useCallback(
    (s: Secao | null) => {
      if (!s) return;
      try {
        const doc = iframe.current?.contentDocument;
        doc?.getElementById(ancoraDe(s))?.scrollIntoView({ block: "start" });
      } catch {
        /* prévia ainda carregando */
      }
    },
    [],
  );

  const selecionar = (s: Secao) => {
    rolagem.current = null;
    setSel(s.id);
    setAdicionando(false);
    irPara(s);
  };

  const adicionar = (tipo: TipoSecao) => {
    const nova = secaoNova(tipo);
    setSecoes((l) => {
      const i = sel ? l.findIndex((s) => s.id === sel) : -1;
      const pos = i >= 0 ? i + 1 : l.length;
      return [...l.slice(0, pos), nova, ...l.slice(pos)];
    });
    setSel(nova.id);
    setAdicionando(false);
  };

  const duplicar = (s: Secao) => {
    const copia = { ...structuredClone(s), id: novoId(), cards: s.cards?.map((c) => ({ ...c, id: novoId() })) };
    setSecoes((l) => {
      const i = l.findIndex((x) => x.id === s.id);
      return [...l.slice(0, i + 1), copia, ...l.slice(i + 1)];
    });
    setSel(copia.id);
  };

  const remover = (s: Secao) => {
    if (!confirm(`Remover a seção "${s.titulo || TIPOS[s.tipo].nome}"?`)) return;
    setSecoes((l) => l.filter((x) => x.id !== s.id));
    if (sel === s.id) setSel(null);
  };

  const restaurar = (s: Secao) => {
    const padrao = SECOES_PADRAO.find((p) => p.tipo === s.tipo);
    if (!padrao || !confirm("Voltar esta seção ao conteúdo original do portal?")) return;
    mudarSecao(s.id, { ...structuredClone(padrao), id: s.id, visivel: s.visivel });
  };

  const abrirBiblioteca = (tipo: "imagem" | "video", escolher: (url: string) => void) => setBiblioteca({ tipo, escolher });

  // ---- telas ----
  if (estado === "carregando") return <div className="wp-carregando">Carregando o painel…</div>;

  if (estado === "login")
    return (
      <div className="wp-login-fundo">
        <form onSubmit={entrar} className="wp-login">
          <div className="wp-login-marca">
            <img src="/modelo/logo.webp" alt="Rádio Conexão Católica" width={244} height={100} />
          </div>
          <div className="wp-caixa">
            <p className="wp-login-txt">{primeiro ? "Primeiro acesso: crie a senha do painel (mínimo 8 caracteres)." : "Digite a senha do painel."}</p>
            <label className="wp-rotulo" htmlFor="wp-senha">
              Senha
            </label>
            <input id="wp-senha" type="password" className="wp-input" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" autoFocus />
            {aviso && <p className="wp-erro">{aviso.texto}</p>}
            <button type="submit" className="wp-btn wp-btn-pri wp-btn-lg">
              Acessar
            </button>
          </div>
          <Link className="wp-login-voltar" href="/">
            ← Ir para o portal
          </Link>
        </form>
      </div>
    );

  if (!site) return null;

  const menuLateral: { id: Aba; nome: string; d: string }[] = [
    { id: "painel", nome: "Painel", d: IC.painel },
    { id: "pagina", nome: "Página inicial", d: IC.pagina },
    { id: "menu", nome: "Menu do topo", d: IC.menu },
    { id: "rodape", nome: "Rodapé", d: IC.rodape },
    { id: "midia", nome: "Mídia", d: IC.midia },
  ];

  return (
    <div className={`wp ${aba === "pagina" ? "wp-modo-editor" : ""}`}>
      {/* Barra de administração (topo) */}
      <header className="wp-barra">
        <a className="wp-barra-site" href="/" target="_blank" rel="noopener">
          <Icone d={IC.externo} />
          <span>Conexão Católica</span>
        </a>
        <span className="wp-barra-meio">{mudou ? <b className="wp-pendente">Alterações não publicadas</b> : site.atualizado ? `Publicado em ${new Date(site.atualizado).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}` : "Conteúdo original"}</span>
        <button type="button" className="wp-barra-sair" onClick={sair}>
          Sair
        </button>
      </header>

      {/* Menu lateral (no celular vira uma faixa no topo) */}
      <nav className="wp-lateral" aria-label="Menu do painel">
        <ul>
          {menuLateral.map((m) => (
            <li key={m.id}>
              <button type="button" className={aba === m.id ? "ativo" : undefined} aria-current={aba === m.id ? "page" : undefined} onClick={() => setAba(m.id)}>
                <Icone d={m.d} />
                <span>{m.nome}</span>
              </button>
            </li>
          ))}
          <li className="wp-lateral-sep" aria-hidden="true" />
          <li>
            <a href="/admin/programacao">
              <Icone d={IC.relogio} />
              <span>Programação</span>
            </a>
          </li>
          <li>
            <a href="/admin/baixada-santista">
              <Icone d={IC.diocese} />
              <span>Diocese de Santos</span>
            </a>
          </li>
        </ul>
      </nav>

      <main className="wp-conteudo">
        {aviso && aba !== "pagina" && <p className={`wp-aviso wp-aviso-${aviso.tipo}`}>{aviso.texto}</p>}

        {aba === "painel" && <TelaPainel site={site} mudou={mudou} ir={setAba} />}

        {aba === "menu" && (
          <TelaMenu
            menu={site.menu}
            mudar={(menu) => {
              setSite({ ...site, menu });
              setAviso(null);
            }}
            mudou={mudou}
            publicando={publicando}
            publicar={publicar}
          />
        )}

        {aba === "rodape" && (
          <TelaRodape
            rodape={site.rodape}
            mudar={(rodape) => {
              setSite({ ...site, rodape });
              setAviso(null);
            }}
            mudou={mudou}
            publicando={publicando}
            publicar={publicar}
          />
        )}

        {aba === "midia" && <TelaMidia />}

        {aba === "pagina" && (
          <div className="wp-editor">
            {/* Painel do editor (à esquerda), no estilo do Elementor */}
            <aside className="wp-ed-painel" aria-label="Editor da página inicial">
              <div className="wp-ed-topo">
                {atual || adicionando ? (
                  <button
                    type="button"
                    className="wp-ed-voltar"
                    onClick={() => {
                      setSel(null);
                      setAdicionando(false);
                    }}
                  >
                    <Icone d={IC.voltar} />
                    Seções
                  </button>
                ) : (
                  <h1>Página inicial</h1>
                )}
                {atual && <span className="wp-ed-tipo">{TIPOS[atual.tipo].nome}</span>}
              </div>

              <div className="wp-ed-corpo">
                {adicionando ? (
                  <Widgets adicionar={adicionar} />
                ) : atual ? (
                  <FormSecao
                    s={atual}
                    mudar={(patch) => mudarSecao(atual.id, patch)}
                    abrirBiblioteca={abrirBiblioteca}
                    duplicar={() => duplicar(atual)}
                    remover={() => remover(atual)}
                    restaurar={() => restaurar(atual)}
                  />
                ) : (
                  <Navegador
                    secoes={secoes}
                    sel={sel}
                    selecionar={selecionar}
                    mover={(de, para) => setSecoes((l) => mover(l, de, para))}
                    alternar={(s) => mudarSecao(s.id, { visivel: !s.visivel })}
                    adicionar={() => setAdicionando(true)}
                  />
                )}
              </div>

              <div className="wp-ed-rodape">
                {aviso && <p className={`wp-aviso wp-aviso-${aviso.tipo}`}>{aviso.texto}</p>}
                <div className="wp-ed-acoes">
                  {mudou && (
                    <button type="button" className="wp-btn" onClick={descartar}>
                      Descartar
                    </button>
                  )}
                  <button type="button" className="wp-btn wp-btn-pri wp-btn-publicar" onClick={publicar} disabled={!mudou || publicando}>
                    {publicando ? "Publicando…" : mudou ? "Publicar" : "Publicado"}
                  </button>
                </div>
              </div>
            </aside>

            {/* Prévia do portal (o que está publicado; publique para ver as alterações aqui) */}
            <section className="wp-previa" aria-label="Prévia do portal">
              <div className="wp-previa-barra">
                <div className="wp-aparelhos" role="group" aria-label="Tamanho da prévia">
                  {(
                    [
                      ["pc", "Computador", IC.pc],
                      ["tablet", "Tablet", IC.tablet],
                      ["celular", "Celular", IC.celular],
                    ] as const
                  ).map(([id, nome, d]) => (
                    <button key={id} type="button" className={aparelho === id ? "ativo" : undefined} aria-pressed={aparelho === id} title={nome} onClick={() => setAparelho(id)}>
                      <Icone d={d} />
                      <span className="sr-only">{nome}</span>
                    </button>
                  ))}
                </div>
                <span className="wp-previa-nota">{mudou ? "Prévia com as suas alterações (ainda não publicadas)" : "Prévia do portal"}</span>
                <button type="button" className="wp-btn-icone" title="Recarregar a prévia" onClick={() => setVersao((v) => v + 1)}>
                  <Icone d={IC.recarregar} />
                  <span className="sr-only">Recarregar a prévia</span>
                </button>
              </div>
              <div className="wp-previa-palco">
                <iframe
                  key={versao}
                  ref={iframe}
                  src={`/admin/previa?v=${versao}`}
                  title="Prévia da página inicial"
                  className={`wp-previa-${aparelho}`}
                  onLoad={() => {
                    // A página chega aos poucos: volta ao ponto (ou à seção aberta) algumas vezes enquanto cresce
                    const y = rolagem.current;
                    for (const ms of [200, 700, 1500, 2600]) {
                      setTimeout(() => {
                        if (y) iframe.current?.contentWindow?.scrollTo(0, y);
                        else irPara(atual);
                      }, ms);
                    }
                  }}
                />
              </div>
            </section>
          </div>
        )}
      </main>

      {biblioteca && (
        <Biblioteca
          tipo={biblioteca.tipo}
          fechar={() => setBiblioteca(null)}
          escolher={(url) => {
            biblioteca.escolher(url);
            setBiblioteca(null);
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function TelaPainel({ site, mudou, ir }: { site: Site; mudou: boolean; ir: (a: Aba) => void }) {
  const visiveis = site.secoes.filter((s) => s.visivel).length;
  return (
    <div className="wp-tela">
      <h1 className="wp-titulo">Painel</h1>
      <div className="wp-boas-vindas wp-caixa">
        <h2>Bem-vindo ao painel do portal</h2>
        <p>Aqui você muda o portal sem precisar pedir: textos, imagens, botões, vídeos, cards, a ordem das seções da página inicial e o menu do topo.</p>
        <div className="wp-bv-colunas">
          <div>
            <h3>Comece por aqui</h3>
            <button type="button" className="wp-btn wp-btn-pri wp-btn-lg" onClick={() => ir("pagina")}>
              Editar a página inicial
            </button>
          </div>
          <div>
            <h3>Próximos passos</h3>
            <ul className="wp-lista-links">
              <li>
                <button type="button" onClick={() => ir("menu")}>
                  Mudar o menu do topo
                </button>
              </li>
              <li>
                <button type="button" onClick={() => ir("rodape")}>
                  Mudar o rodapé
                </button>
              </li>
              <li>
                <button type="button" onClick={() => ir("midia")}>
                  Enviar fotos e vídeos
                </button>
              </li>
              <li>
                <a href="/admin/programacao">Editar a programação da rádio</a>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="wp-grade-caixas">
        <div className="wp-caixa">
          <h2 className="wp-caixa-titulo">Visão geral</h2>
          <ul className="wp-resumo">
            <li>
              <b>{site.secoes.length}</b> seções na página inicial ({visiveis} visíveis)
            </li>
            <li>
              <b>{site.menu.length}</b> itens no menu do topo
            </li>
            <li>{mudou ? <b className="wp-pendente">Há alterações não publicadas</b> : site.atualizado ? `Última publicação: ${new Date(site.atualizado).toLocaleString("pt-BR", { dateStyle: "long", timeStyle: "short" })}` : "O portal está com o conteúdo original."}</li>
          </ul>
        </div>
        <div className="wp-caixa">
          <h2 className="wp-caixa-titulo">Como funciona</h2>
          <ol className="wp-passos">
            <li>Em Página inicial, toque numa seção para editar os textos, imagens e botões dela.</li>
            <li>Arraste as seções (ou use as setas) para mudar a ordem; o olho esconde ou mostra.</li>
            <li>Em + Adicionar seção, crie banners, textos, grades de cards e vídeos.</li>
            <li>A prévia ao lado já mostra as alterações. Toque em Publicar para o portal mudar.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Navegador({
  secoes,
  sel,
  selecionar,
  mover: moverSecao,
  alternar,
  adicionar,
}: {
  secoes: Secao[];
  sel: string | null;
  selecionar: (s: Secao) => void;
  mover: (de: number, para: number) => void;
  alternar: (s: Secao) => void;
  adicionar: () => void;
}) {
  const [arrastando, setArrastando] = useState<number | null>(null);
  const [sobre, setSobre] = useState<number | null>(null);
  return (
    <div className="wp-nav">
      <p className="wp-ajuda">Toque numa seção para editar. Arraste (ou use as setas) para mudar a ordem.</p>
      <ol className="wp-nav-lista">
        {secoes.map((s, i) => (
          <li
            key={s.id}
            className={`wp-nav-item${s.id === sel ? " sel" : ""}${s.visivel ? "" : " oculta"}${sobre === i && arrastando !== null && arrastando !== i ? (arrastando < i ? " sobre-baixo" : " sobre-cima") : ""}`}
            draggable
            onDragStart={(e) => {
              setArrastando(i);
              e.dataTransfer.effectAllowed = "move";
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setSobre(i);
            }}
            onDragEnd={() => {
              setArrastando(null);
              setSobre(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (arrastando !== null) moverSecao(arrastando, i);
              setArrastando(null);
              setSobre(null);
            }}
          >
            <span className="wp-nav-pega" aria-hidden="true">
              <Icone d={IC.arrastar} />
            </span>
            <button type="button" className="wp-nav-abrir" onClick={() => selecionar(s)}>
              <Icone d={TIPOS[s.tipo].icone} className="wp-nav-tipo" />
              <span className="wp-nav-nome">
                <b>{s.tipo === "hero" ? TIPOS.hero.nome : s.titulo || TIPOS[s.tipo].nome}</b>
                {(!s.visivel || (s.tipo !== "hero" && s.titulo && s.titulo !== TIPOS[s.tipo].nome)) && <small>{s.visivel ? TIPOS[s.tipo].nome : "Oculta no portal"}</small>}
              </span>
            </button>
            <span className="wp-nav-acoes">
              <button type="button" onClick={() => moverSecao(i, i - 1)} disabled={i === 0} title="Subir">
                <Icone d={IC.cima} />
                <span className="sr-only">Subir</span>
              </button>
              <button type="button" onClick={() => moverSecao(i, i + 1)} disabled={i === secoes.length - 1} title="Descer">
                <Icone d={IC.baixo} />
                <span className="sr-only">Descer</span>
              </button>
              <button type="button" onClick={() => alternar(s)} title={s.visivel ? "Esconder" : "Mostrar"} aria-pressed={!s.visivel}>
                <Icone d={s.visivel ? IC.olho : IC.olhoFechado} />
                <span className="sr-only">{s.visivel ? "Esconder" : "Mostrar"}</span>
              </button>
            </span>
          </li>
        ))}
      </ol>
      <button type="button" className="wp-adicionar" onClick={adicionar}>
        <Icone d={IC.mais} />
        Adicionar seção
      </button>
    </div>
  );
}

function Widgets({ adicionar }: { adicionar: (t: TipoSecao) => void }) {
  const tipos = (Object.keys(TIPOS) as TipoSecao[]).filter((t) => TIPOS[t].criavel);
  return (
    <div>
      <p className="wp-ajuda">Escolha o tipo da seção nova. Ela entra logo abaixo da seção que estava aberta (ou no fim da página).</p>
      <ul className="wp-widgets">
        {tipos.map((t) => (
          <li key={t}>
            <button type="button" onClick={() => adicionar(t)}>
              <Icone d={TIPOS[t].icone} />
              <b>{TIPOS[t].nome}</b>
              <small>{TIPOS[t].desc}</small>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function FormSecao({
  s,
  mudar,
  abrirBiblioteca,
  duplicar,
  remover,
  restaurar,
}: {
  s: Secao;
  mudar: (patch: Partial<Secao>) => void;
  abrirBiblioteca: (tipo: "imagem" | "video", escolher: (url: string) => void) => void;
  duplicar: () => void;
  remover: () => void;
  restaurar: () => void;
}) {
  const info = TIPOS[s.tipo];
  const fixa = !info.criavel;
  return (
    <div className="wp-form">
      <p className="wp-ajuda">{info.desc}</p>

      <label className="wp-chave">
        <input type="checkbox" checked={s.visivel} onChange={(e) => mudar({ visivel: e.target.checked })} />
        <span>Mostrar esta seção no portal</span>
      </label>

      {info.campos.length === 0 && (
        <div className="wp-nota">
          Esta seção mostra conteúdo automático (notícias, dados do dia ou listas do portal). Aqui você escolhe se ela aparece e em que posição.
          {s.tipo === "programacao" && (
            <>
              {" "}
              Os programas se editam em <a href="/admin/programacao">Programação</a>.
            </>
          )}
        </div>
      )}

      {info.campos.map((c) => (
        <CampoForm key={c.chave} campo={c} s={s} mudar={mudar} abrirBiblioteca={abrirBiblioteca} />
      ))}

      <div className="wp-form-rodape">
        {fixa ? (
          SECOES_PADRAO.some((p) => p.tipo === s.tipo) && info.campos.length > 0 ? (
            <button type="button" className="wp-btn-texto" onClick={restaurar}>
              <Icone d={IC.restaurar} />
              Voltar ao original
            </button>
          ) : null
        ) : (
          <>
            <button type="button" className="wp-btn-texto" onClick={duplicar}>
              <Icone d={IC.copiar} />
              Duplicar
            </button>
            <button type="button" className="wp-btn-texto wp-perigo" onClick={remover}>
              <Icone d={IC.lixo} />
              Remover seção
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function CampoForm({
  campo,
  s,
  mudar,
  abrirBiblioteca,
}: {
  campo: Campo;
  s: Secao;
  mudar: (patch: Partial<Secao>) => void;
  abrirBiblioteca: (tipo: "imagem" | "video", escolher: (url: string) => void) => void;
}) {
  const id = `campo-${s.id}-${campo.chave}`;
  const ajuda = "ajuda" in campo && campo.ajuda ? <small className="wp-campo-ajuda">{campo.ajuda}</small> : null;

  switch (campo.tipo) {
    case "texto":
    case "link":
    case "data":
    case "datahora":
      return (
        <div className="wp-campo">
          <label htmlFor={id}>{campo.rotulo}</label>
          <input
            id={id}
            className="wp-input"
            type={campo.tipo === "data" ? "date" : campo.tipo === "datahora" ? "datetime-local" : "text"}
            inputMode={campo.tipo === "link" ? "url" : undefined}
            value={(s[campo.chave] as string | undefined) ?? ""}
            onChange={(e) => mudar({ [campo.chave]: e.target.value })}
          />
          {ajuda}
        </div>
      );
    case "area":
      return (
        <div className="wp-campo">
          <label htmlFor={id}>{campo.rotulo}</label>
          <textarea id={id} className="wp-input" rows={5} value={(s[campo.chave] as string | undefined) ?? ""} onChange={(e) => mudar({ [campo.chave]: e.target.value })} />
          {ajuda}
        </div>
      );
    case "imagem":
    case "video":
      return (
        <div className="wp-campo">
          <span className="wp-campo-rotulo">{campo.rotulo}</span>
          <CampoMidia tipo={campo.tipo} valor={(s[campo.chave] as string | undefined) ?? ""} mudar={(v) => mudar({ [campo.chave]: v })} abrirBiblioteca={abrirBiblioteca} />
          {ajuda}
        </div>
      );
    case "botao":
      return (
        <fieldset className="wp-campo wp-grupo">
          <legend>{campo.rotulo}</legend>
          <label htmlFor={`${id}-t`}>Texto do botão</label>
          <input id={`${id}-t`} className="wp-input" value={s.botao?.texto ?? ""} onChange={(e) => mudar({ botao: { texto: e.target.value, link: s.botao?.link ?? "" } })} />
          <label htmlFor={`${id}-l`}>Link (endereço)</label>
          <input
            id={`${id}-l`}
            className="wp-input"
            inputMode="url"
            placeholder="/pagina ou https://…"
            value={s.botao?.link ?? ""}
            onChange={(e) => mudar({ botao: { texto: s.botao?.texto ?? "", link: e.target.value } })}
          />
          <small className="wp-campo-ajuda">{s.tipo === "hero" ? "Link vazio: abre o WhatsApp da rádio. Texto vazio: o botão some." : "Sem texto ou sem link, o botão não aparece."}</small>
        </fieldset>
      );
    case "colunas":
      return (
        <div className="wp-campo">
          <label htmlFor={id}>{campo.rotulo}</label>
          <select id={id} className="wp-input" value={s.colunas ?? 3} onChange={(e) => mudar({ colunas: Number(e.target.value) })}>
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "coluna" : "colunas"}
              </option>
            ))}
          </select>
          <small className="wp-campo-ajuda">No celular os cards ficam um embaixo do outro.</small>
        </div>
      );
    case "altura":
      return (
        <div className="wp-campo">
          <label htmlFor={id}>{campo.rotulo}</label>
          <select id={id} className="wp-input" value={s.altura ?? "media"} onChange={(e) => mudar({ altura: e.target.value as Secao["altura"] })}>
            <option value="baixa">Baixa</option>
            <option value="media">Média</option>
            <option value="alta">Alta</option>
          </select>
        </div>
      );
    case "alinhar":
      return (
        <div className="wp-campo">
          <label htmlFor={id}>{campo.rotulo}</label>
          <select id={id} className="wp-input" value={s.alinhar ?? "esquerda"} onChange={(e) => mudar({ alinhar: e.target.value as Secao["alinhar"] })}>
            <option value="esquerda">À esquerda</option>
            <option value="centro">No centro</option>
          </select>
        </div>
      );
    case "cards":
      return (
        <div className="wp-campo">
          <span className="wp-campo-rotulo">{campo.rotulo}</span>
          <ListaCards cards={s.cards ?? []} mudar={(cards) => mudar({ cards })} abrirBiblioteca={abrirBiblioteca} />
        </div>
      );
    case "eventos":
      return (
        <div className="wp-campo">
          <span className="wp-campo-rotulo">{campo.rotulo}</span>
          {ajuda}
          <ListaEventos eventos={s.eventos ?? []} mudar={(eventos) => mudar({ eventos })} />
        </div>
      );
  }
}

function CampoMidia({
  tipo,
  valor,
  mudar,
  abrirBiblioteca,
}: {
  tipo: "imagem" | "video";
  valor: string;
  mudar: (v: string) => void;
  abrirBiblioteca: (tipo: "imagem" | "video", escolher: (url: string) => void) => void;
}) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const enviar = async (f: File | undefined) => {
    if (!f) return;
    setEnviando(true);
    setErro("");
    try {
      mudar((await enviarArquivo(f)).url);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha no envio.");
    } finally {
      setEnviando(false);
    }
  };
  const youtube = /youtu\.?be/.test(valor);
  return (
    <div className="wp-midia-campo">
      {valor ? (
        tipo === "imagem" ? (
          <img src={valor} alt="" className="wp-midia-ver" />
        ) : youtube ? (
          <div className="wp-midia-ver wp-midia-yt">Vídeo do YouTube</div>
        ) : (
          <video src={valor} className="wp-midia-ver" muted preload="metadata" />
        )
      ) : (
        <div className="wp-midia-ver wp-midia-vazia">{tipo === "imagem" ? "Sem imagem" : "Sem vídeo"}</div>
      )}
      <div className="wp-midia-botoes">
        <button type="button" className="wp-btn" onClick={() => abrirBiblioteca(tipo, mudar)}>
          Biblioteca
        </button>
        <label className="wp-btn">
          {enviando ? "Enviando…" : "Enviar arquivo"}
          <input type="file" accept={tipo === "imagem" ? "image/*" : "video/*"} hidden disabled={enviando} onChange={(e) => void enviar(e.target.files?.[0])} />
        </label>
        {valor && (
          <button type="button" className="wp-btn-texto wp-perigo" onClick={() => mudar("")}>
            Remover
          </button>
        )}
      </div>
      <input className="wp-input wp-input-p" value={valor} onChange={(e) => mudar(e.target.value)} placeholder={tipo === "video" ? "Endereço do vídeo ou link do YouTube" : "Endereço da imagem"} aria-label="Endereço do arquivo" />
      {erro && <p className="wp-erro">{erro}</p>}
    </div>
  );
}

function ListaCards({ cards, mudar, abrirBiblioteca }: { cards: Card[]; mudar: (c: Card[]) => void; abrirBiblioteca: (tipo: "imagem" | "video", escolher: (url: string) => void) => void }) {
  const [aberto, setAberto] = useState<string | null>(null);
  const [arrastando, setArrastando] = useState<number | null>(null);
  const muda = (id: string, patch: Partial<Card>) => mudar(cards.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  return (
    <div className="wp-repetidor">
      <ol>
        {cards.map((c, i) => (
          <li
            key={c.id}
            className={aberto === c.id ? "aberto" : undefined}
            draggable={aberto !== c.id}
            onDragStart={() => setArrastando(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (arrastando !== null) mudar(mover(cards, arrastando, i));
              setArrastando(null);
            }}
          >
            <div className="wp-rep-cabeca">
              <button type="button" className="wp-rep-abrir" onClick={() => setAberto(aberto === c.id ? null : c.id)} aria-expanded={aberto === c.id}>
                {c.imagem ? <img src={c.imagem} alt="" /> : <span className="wp-rep-sem" />}
                <span>{c.titulo || `Card ${i + 1}`}</span>
              </button>
              <button type="button" onClick={() => mudar(mover(cards, i, i - 1))} disabled={i === 0} title="Mover para antes">
                <Icone d={IC.cima} />
                <span className="sr-only">Mover para antes</span>
              </button>
              <button type="button" onClick={() => mudar(mover(cards, i, i + 1))} disabled={i === cards.length - 1} title="Mover para depois">
                <Icone d={IC.baixo} />
                <span className="sr-only">Mover para depois</span>
              </button>
              <button type="button" onClick={() => mudar(cards.filter((x) => x.id !== c.id))} title="Remover card" className="wp-perigo">
                <Icone d={IC.lixo} />
                <span className="sr-only">Remover card</span>
              </button>
            </div>
            {aberto === c.id && (
              <div className="wp-rep-corpo">
                <span className="wp-campo-rotulo">Imagem</span>
                <CampoMidia tipo="imagem" valor={c.imagem} mudar={(v) => muda(c.id, { imagem: v })} abrirBiblioteca={abrirBiblioteca} />
                <span className="wp-campo-rotulo wp-mais-imagens">Mais imagens (carrossel)</span>
                {(c.imagens ?? []).map((img, k) => (
                  <div key={k} className="wp-imagem-extra">
                    <CampoMidia
                      tipo="imagem"
                      valor={img}
                      mudar={(v) => muda(c.id, { imagens: v ? (c.imagens ?? []).map((x, n) => (n === k ? v : x)) : (c.imagens ?? []).filter((_, n) => n !== k) })}
                      abrirBiblioteca={abrirBiblioteca}
                    />
                  </div>
                ))}
                <button type="button" className="wp-btn-texto" onClick={() => abrirBiblioteca("imagem", (url) => muda(c.id, { imagens: [...(c.imagens ?? []), url] }))}>
                  + Adicionar imagem ao carrossel
                </button>
                <label htmlFor={`card-r-${c.id}`}>Fonte e data (opcional)</label>
                <input id={`card-r-${c.id}`} className="wp-input" placeholder="Ex.: Paróquia São Judas · 12 de dezembro, 19h" value={c.rotulo ?? ""} onChange={(e) => muda(c.id, { rotulo: e.target.value })} />
                <label htmlFor={`card-t-${c.id}`}>Título</label>
                <input id={`card-t-${c.id}`} className="wp-input" value={c.titulo} onChange={(e) => muda(c.id, { titulo: e.target.value })} />
                <label htmlFor={`card-x-${c.id}`}>Texto</label>
                <textarea id={`card-x-${c.id}`} className="wp-input" rows={6} value={c.texto} onChange={(e) => muda(c.id, { texto: e.target.value })} />
                <label htmlFor={`card-l-${c.id}`}>Link (opcional)</label>
                <input id={`card-l-${c.id}`} className="wp-input" inputMode="url" placeholder="/pagina ou https://…" value={c.link} onChange={(e) => muda(c.id, { link: e.target.value })} />
              </div>
            )}
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="wp-btn"
        onClick={() => {
          const novo = { id: novoId(), imagem: "", titulo: `Card ${cards.length + 1}`, texto: "", link: "" };
          mudar([...cards, novo]);
          setAberto(novo.id);
        }}
      >
        + Adicionar card
      </button>
    </div>
  );
}

function ListaEventos({ eventos, mudar }: { eventos: Evento[]; mudar: (e: Evento[]) => void }) {
  const [aberto, setAberto] = useState<string | null>(null);
  const ordenados = useMemo(() => [...eventos].sort((a, b) => a.d.localeCompare(b.d)), [eventos]);
  const muda = (id: string, patch: Partial<Evento>) => mudar(eventos.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  const data = (d: string) => (d ? d.split("-").reverse().join("/") : "sem data");
  return (
    <div className="wp-repetidor">
      <ol>
        {ordenados.map((e) => (
          <li key={e.id} className={aberto === e.id ? "aberto" : undefined}>
            <div className="wp-rep-cabeca">
              <button type="button" className="wp-rep-abrir" onClick={() => setAberto(aberto === e.id ? null : e.id)} aria-expanded={aberto === e.id}>
                <span className="wp-rep-data">{data(e.d)}</span>
                <span>{e.titulo || "Evento sem título"}</span>
              </button>
              <button type="button" onClick={() => mudar(eventos.filter((x) => x.id !== e.id))} title="Remover evento" className="wp-perigo">
                <Icone d={IC.lixo} />
                <span className="sr-only">Remover evento</span>
              </button>
            </div>
            {aberto === e.id && (
              <div className="wp-rep-corpo">
                <label htmlFor={`ev-d-${e.id}`}>Data</label>
                <input id={`ev-d-${e.id}`} type="date" className="wp-input" value={e.d} onChange={(x) => muda(e.id, { d: x.target.value })} />
                <label htmlFor={`ev-h-${e.id}`}>Horário</label>
                <input id={`ev-h-${e.id}`} className="wp-input" placeholder="19h" value={e.hora} onChange={(x) => muda(e.id, { hora: x.target.value })} />
                <label htmlFor={`ev-t-${e.id}`}>Título</label>
                <input id={`ev-t-${e.id}`} className="wp-input" value={e.titulo} onChange={(x) => muda(e.id, { titulo: x.target.value })} />
                <label htmlFor={`ev-l-${e.id}`}>Local</label>
                <input id={`ev-l-${e.id}`} className="wp-input" value={e.local} onChange={(x) => muda(e.id, { local: x.target.value })} />
                <label htmlFor={`ev-u-${e.id}`}>Link</label>
                <input id={`ev-u-${e.id}`} className="wp-input" inputMode="url" value={e.u} onChange={(x) => muda(e.id, { u: x.target.value })} />
              </div>
            )}
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="wp-btn"
        onClick={() => {
          const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
          const novo = { id: novoId(), d: hoje, hora: "", titulo: "", local: "", u: "" };
          mudar([...eventos, novo]);
          setAberto(novo.id);
        }}
      >
        + Adicionar evento
      </button>
      <small className="wp-campo-ajuda">Eventos sem título ou sem data não são publicados.</small>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function TelaMenu({ menu, mudar, mudou, publicando, publicar }: { menu: ItemMenu[]; mudar: (m: ItemMenu[]) => void; mudou: boolean; publicando: boolean; publicar: () => void }) {
  const [arrastando, setArrastando] = useState<number | null>(null);
  const muda = (id: string, patch: Partial<ItemMenu>) => mudar(menu.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const mudaFilhos = (id: string, filhos: ItemMenu[]) => muda(id, { filhos });
  return (
    <div className="wp-tela">
      <div className="wp-titulo-linha">
        <h1 className="wp-titulo">Menu do topo</h1>
        <button type="button" className="wp-btn wp-btn-pri" onClick={publicar} disabled={!mudou || publicando}>
          {publicando ? "Publicando…" : mudou ? "Publicar menu" : "Publicado"}
        </button>
      </div>
      <p className="wp-ajuda">Os itens aparecem no topo do portal (computador) e no menu lateral (celular). Arraste ou use as setas para mudar a ordem. Cada item pode ter um submenu.</p>
      <ol className="wp-menu-lista">
        {menu.map((m, i) => (
          <li
            key={m.id}
            className="wp-caixa wp-menu-item"
            draggable
            onDragStart={(e) => {
              if ((e.target as HTMLElement).closest("input")) return e.preventDefault();
              setArrastando(i);
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (arrastando !== null) mudar(mover(menu, arrastando, i));
              setArrastando(null);
            }}
          >
            <div className="wp-menu-linha">
              <span className="wp-nav-pega" aria-hidden="true">
                <Icone d={IC.arrastar} />
              </span>
              <label>
                <span>Nome</span>
                <input className="wp-input" value={m.label} onChange={(e) => muda(m.id, { label: e.target.value })} />
              </label>
              <label>
                <span>Link</span>
                <input className="wp-input" inputMode="url" value={m.href} onChange={(e) => muda(m.id, { href: e.target.value })} />
              </label>
              <span className="wp-nav-acoes">
                <button type="button" onClick={() => mudar(mover(menu, i, i - 1))} disabled={i === 0} title="Subir">
                  <Icone d={IC.cima} />
                  <span className="sr-only">Subir</span>
                </button>
                <button type="button" onClick={() => mudar(mover(menu, i, i + 1))} disabled={i === menu.length - 1} title="Descer">
                  <Icone d={IC.baixo} />
                  <span className="sr-only">Descer</span>
                </button>
                <button
                  type="button"
                  className="wp-perigo"
                  onClick={() => confirm(`Remover "${m.label}" do menu?`) && mudar(menu.filter((x) => x.id !== m.id))}
                  title="Remover"
                >
                  <Icone d={IC.lixo} />
                  <span className="sr-only">Remover</span>
                </button>
              </span>
            </div>
            {!!m.filhos?.length && (
              <ul className="wp-submenu">
                {m.filhos.map((f, j) => (
                  <li key={f.id} className="wp-menu-linha">
                    <span className="wp-sub-seta" aria-hidden="true">
                      ↳
                    </span>
                    <label>
                      <span>Nome</span>
                      <input className="wp-input" value={f.label} onChange={(e) => mudaFilhos(m.id, m.filhos!.map((x) => (x.id === f.id ? { ...x, label: e.target.value } : x)))} />
                    </label>
                    <label>
                      <span>Link</span>
                      <input className="wp-input" inputMode="url" value={f.href} onChange={(e) => mudaFilhos(m.id, m.filhos!.map((x) => (x.id === f.id ? { ...x, href: e.target.value } : x)))} />
                    </label>
                    <span className="wp-nav-acoes">
                      <button type="button" onClick={() => mudaFilhos(m.id, mover(m.filhos!, j, j - 1))} disabled={j === 0} title="Subir">
                        <Icone d={IC.cima} />
                        <span className="sr-only">Subir</span>
                      </button>
                      <button type="button" onClick={() => mudaFilhos(m.id, mover(m.filhos!, j, j + 1))} disabled={j === m.filhos!.length - 1} title="Descer">
                        <Icone d={IC.baixo} />
                        <span className="sr-only">Descer</span>
                      </button>
                      <button type="button" className="wp-perigo" onClick={() => mudaFilhos(m.id, m.filhos!.filter((x) => x.id !== f.id))} title="Remover">
                        <Icone d={IC.lixo} />
                        <span className="sr-only">Remover</span>
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <button type="button" className="wp-btn-texto" onClick={() => mudaFilhos(m.id, [...(m.filhos ?? []), { id: novoId(), label: "Nova página", href: "/" }])}>
              + Item no submenu
            </button>
          </li>
        ))}
      </ol>
      <button type="button" className="wp-btn" onClick={() => mudar([...menu, { id: novoId(), label: "Novo item", href: "/" }])} disabled={menu.length >= 12}>
        + Adicionar item ao menu
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function TelaRodape({ rodape, mudar, mudou, publicando, publicar }: { rodape: Rodape; mudar: (r: Rodape) => void; mudou: boolean; publicando: boolean; publicar: () => void }) {
  const mudaColuna = (id: string, patch: Partial<ColunaRodape>) => mudar({ ...rodape, colunas: rodape.colunas.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  return (
    <div className="wp-tela">
      <div className="wp-titulo-linha">
        <h1 className="wp-titulo">Rodapé</h1>
        <button type="button" className="wp-btn wp-btn-pri" onClick={publicar} disabled={!mudou || publicando}>
          {publicando ? "Publicando…" : mudou ? "Publicar" : "Publicado"}
        </button>
      </div>
      <p className="wp-ajuda">O rodapé aparece no fim de todas as páginas: o texto ao lado do logo e as colunas de links. O link /app#instalar instala o app.</p>
      <div className="wp-caixa wp-rodape-texto">
        <label className="wp-rotulo" htmlFor="rodape-texto">
          Texto ao lado do logo
        </label>
        <textarea id="rodape-texto" className="wp-input" rows={3} value={rodape.texto} onChange={(e) => mudar({ ...rodape, texto: e.target.value })} />
      </div>
      <ol className="wp-menu-lista">
        {rodape.colunas.map((c, i) => (
          <li key={c.id} className="wp-caixa wp-menu-item">
            <div className="wp-menu-linha">
              <label>
                <span>Título da coluna</span>
                <input className="wp-input" value={c.titulo} onChange={(e) => mudaColuna(c.id, { titulo: e.target.value })} />
              </label>
              <span className="wp-nav-acoes">
                <button type="button" onClick={() => mudar({ ...rodape, colunas: mover(rodape.colunas, i, i - 1) })} disabled={i === 0} title="Mover para a esquerda">
                  <Icone d={IC.cima} />
                  <span className="sr-only">Mover para a esquerda</span>
                </button>
                <button type="button" onClick={() => mudar({ ...rodape, colunas: mover(rodape.colunas, i, i + 1) })} disabled={i === rodape.colunas.length - 1} title="Mover para a direita">
                  <Icone d={IC.baixo} />
                  <span className="sr-only">Mover para a direita</span>
                </button>
                <button
                  type="button"
                  className="wp-perigo"
                  onClick={() => confirm(`Remover a coluna "${c.titulo}"?`) && mudar({ ...rodape, colunas: rodape.colunas.filter((x) => x.id !== c.id) })}
                  title="Remover coluna"
                >
                  <Icone d={IC.lixo} />
                  <span className="sr-only">Remover coluna</span>
                </button>
              </span>
            </div>
            <ul className="wp-submenu">
              {c.links.map((l, j) => (
                <li key={l.id} className="wp-menu-linha">
                  <label>
                    <span>Nome</span>
                    <input className="wp-input" value={l.nome} onChange={(e) => mudaColuna(c.id, { links: c.links.map((x) => (x.id === l.id ? { ...x, nome: e.target.value } : x)) })} />
                  </label>
                  <label>
                    <span>Link</span>
                    <input className="wp-input" inputMode="url" value={l.href} onChange={(e) => mudaColuna(c.id, { links: c.links.map((x) => (x.id === l.id ? { ...x, href: e.target.value } : x)) })} />
                  </label>
                  <span className="wp-nav-acoes">
                    <button type="button" onClick={() => mudaColuna(c.id, { links: mover(c.links, j, j - 1) })} disabled={j === 0} title="Subir">
                      <Icone d={IC.cima} />
                      <span className="sr-only">Subir</span>
                    </button>
                    <button type="button" onClick={() => mudaColuna(c.id, { links: mover(c.links, j, j + 1) })} disabled={j === c.links.length - 1} title="Descer">
                      <Icone d={IC.baixo} />
                      <span className="sr-only">Descer</span>
                    </button>
                    <button type="button" className="wp-perigo" onClick={() => mudaColuna(c.id, { links: c.links.filter((x) => x.id !== l.id) })} title="Remover link">
                      <Icone d={IC.lixo} />
                      <span className="sr-only">Remover link</span>
                    </button>
                  </span>
                </li>
              ))}
            </ul>
            <button type="button" className="wp-btn-texto" onClick={() => mudaColuna(c.id, { links: [...c.links, { id: novoId(), nome: "Novo link", href: "/" }] })}>
              + Adicionar link
            </button>
          </li>
        ))}
      </ol>
      <button type="button" className="wp-btn" onClick={() => mudar({ ...rodape, colunas: [...rodape.colunas, { id: novoId(), titulo: "Nova coluna", links: [] }] })} disabled={rodape.colunas.length >= 6}>
        + Adicionar coluna
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function useMidias() {
  const [lista, setLista] = useState<Midia[] | null>(null);
  const recarregar = useCallback(() => {
    fetch("/api/painel/midia", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { midia?: Midia[] }) => setLista(d.midia ?? []))
      .catch(() => setLista([]));
  }, []);
  useEffect(recarregar, [recarregar]);
  return { lista, recarregar };
}

function Enviar({ aoEnviar, accept }: { aoEnviar: (m: Midia) => void; accept: string }) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  return (
    <>
      <label className="wp-btn wp-btn-pri">
        {enviando ? "Enviando…" : "Enviar arquivo"}
        <input
          type="file"
          accept={accept}
          hidden
          disabled={enviando}
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            setEnviando(true);
            setErro("");
            try {
              aoEnviar(await enviarArquivo(f));
            } catch (x) {
              setErro(x instanceof Error ? x.message : "Falha no envio.");
            } finally {
              setEnviando(false);
            }
          }}
        />
      </label>
      {erro && <p className="wp-erro">{erro}</p>}
    </>
  );
}

function Grade({ lista, tipo, escolher }: { lista: Midia[] | null; tipo?: "imagem" | "video"; escolher?: (m: Midia) => void }) {
  const itens = (lista ?? []).filter((m) => !tipo || m.tipo === tipo);
  if (!lista) return <p className="wp-ajuda">Carregando…</p>;
  if (!itens.length) return <p className="wp-ajuda">Nenhum arquivo ainda. Envie o primeiro.</p>;
  return (
    <ul className="wp-midia-grade">
      {itens.map((m) => (
        <li key={m.url}>
          <button
            type="button"
            onClick={() => (escolher ? escolher(m) : void navigator.clipboard?.writeText(location.origin + m.url))}
            title={escolher ? `Usar ${m.nome}` : "Copiar o endereço"}
          >
            {m.tipo === "imagem" ? <img src={m.url} alt="" loading="lazy" /> : <video src={m.url} muted preload="metadata" />}
            <span>{m.nome}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function TelaMidia() {
  const { lista, recarregar } = useMidias();
  return (
    <div className="wp-tela">
      <div className="wp-titulo-linha">
        <h1 className="wp-titulo">Biblioteca de mídia</h1>
        <Enviar accept="image/*,video/*" aoEnviar={recarregar} />
      </div>
      <p className="wp-ajuda">Fotos e vídeos enviados ao painel. Toque num arquivo para copiar o endereço dele.</p>
      <Grade lista={lista} />
    </div>
  );
}

function Biblioteca({ tipo, fechar, escolher }: { tipo: "imagem" | "video"; fechar: () => void; escolher: (url: string) => void }) {
  const { lista } = useMidias();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} className="wp-modal" onClose={fechar} aria-label={tipo === "imagem" ? "Escolher imagem" : "Escolher vídeo"}>
      <div className="wp-modal-topo">
        <h2>{tipo === "imagem" ? "Escolher imagem" : "Escolher vídeo"}</h2>
        <button type="button" className="wp-btn-icone" onClick={fechar} aria-label="Fechar">
          ✕
        </button>
      </div>
      <div className="wp-modal-corpo">
        <div className="wp-modal-enviar">
          <Enviar accept={tipo === "imagem" ? "image/*" : "video/*"} aoEnviar={(m) => escolher(m.url)} />
        </div>
        <Grade lista={lista} tipo={tipo} escolher={(m) => escolher(m.url)} />
      </div>
    </dialog>
  );
}
