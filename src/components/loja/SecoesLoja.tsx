"use client";

import { useEffect, useMemo, useState } from "react";
import type { Vitrine } from "@/lib/loja-dados";
import { brl, CORES_BLOCO, type CorBloco, emPromocao, ICONES_LOJA, precoAtual, type Secao } from "@/lib/loja-tipos";

type ProdutoV = Vitrine["produtos"][number];
export type CartaoProps = { p: ProdutoV };

const cor = (c: CorBloco) => ({ "--lj-fundo": CORES_BLOCO[c].fundo, "--lj-texto": CORES_BLOCO[c].texto }) as React.CSSProperties;

function Icone({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d={d} />
    </svg>
  );
}

/** Link interno (#cat-…, #produto) ou de outra página. */
function Botao({ href, children, claro }: { href: string; children: React.ReactNode; claro?: boolean }) {
  if (!href || !children) return null;
  return (
    <a href={href} className={`lj-cta${claro ? " claro" : ""}`}>
      {children}
      <span aria-hidden="true" className="lj-cta-seta">
        <Icone d="M9 5l7 7-7 7" />
      </span>
    </a>
  );
}

/** Desenha as seções que o painel ligou, na ordem do painel. */
export function SecoesLoja({ v, Cartao, catalogo }: { v: Vitrine; Cartao: (p: CartaoProps) => React.ReactNode; catalogo: (s: Extract<Secao, { tipo: "catalogo" }>) => React.ReactNode }) {
  return (
    <>
      {v.config.secoes.map((s) => {
        switch (s.tipo) {
          case "aviso":
            return <Aviso key={s.id} s={s} />;
          case "hero":
            return <Hero key={s.id} s={s} />;
          case "categorias":
            return <Categorias key={s.id} s={s} v={v} />;
          case "banners":
            return <Banners key={s.id} s={s} />;
          case "abas":
            return <Abas key={s.id} s={s} v={v} Cartao={Cartao} />;
          case "oferta":
            return <Oferta key={s.id} s={s} v={v} Cartao={Cartao} />;
          case "faixa":
            return <Faixa key={s.id} s={s} />;
          case "beneficios":
            return <Beneficios key={s.id} s={s} />;
          case "mais-vendidos":
            return <MaisVendidos key={s.id} s={s} v={v} />;
          case "depoimentos":
            return s.itens.length ? <Depoimentos key={s.id} s={s} /> : null;
          case "parceiros":
            return s.itens.length ? <Parceiros key={s.id} s={s} /> : null;
          case "whatsapp":
            return <Whatsapp key={s.id} s={s} />;
          case "catalogo":
            return <div key={s.id}>{catalogo(s)}</div>;
        }
      })}
    </>
  );
}

function Aviso({ s }: { s: Extract<Secao, { tipo: "aviso" }> }) {
  if (!s.texto) return null;
  const t = <span>{s.texto}</span>;
  return (
    <div className="lj-aviso-faixa" style={cor(s.cor)}>
      {s.link ? <a href={s.link}>{t}</a> : t}
    </div>
  );
}

function Hero({ s }: { s: Extract<Secao, { tipo: "hero" }> }) {
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(false);
  const n = s.slides.length;
  useEffect(() => {
    if (n < 2 || pausa || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), Math.max(3, s.trocarSegundos) * 1000);
    return () => clearInterval(t);
  }, [n, pausa, s.trocarSegundos]);
  if (!n) return null;
  return (
    <section className="lj-hero" aria-roledescription="carrossel" aria-label="Destaques da loja" onMouseEnter={() => setPausa(true)} onMouseLeave={() => setPausa(false)} onFocus={() => setPausa(true)} onBlur={() => setPausa(false)}>
      <div className="lj-hero-trilho" style={{ transform: `translateX(-${i * 100}%)` }}>
        {s.slides.map((sl, k) => (
          <div key={sl.id} className="lj-slide" style={cor(sl.cor)} aria-hidden={k !== i} inert={k !== i} role="group" aria-roledescription="slide" aria-label={`${k + 1} de ${n}`}>
            <div className="lj-slide-txt">
              {sl.selo && <p className="lj-selo">{sl.selo}</p>}
              <h2>{sl.titulo}</h2>
              {sl.texto && <p>{sl.texto}</p>}
              <Botao href={sl.link}>{sl.botao}</Botao>
            </div>
            {sl.imagem && (
              <div className="lj-slide-img">
                <img src={sl.imagem} alt="" loading={k === 0 ? "eager" : "lazy"} />
              </div>
            )}
          </div>
        ))}
      </div>
      {n > 1 && (
        <>
          <button type="button" className="lj-hero-seta ant" aria-label="Anterior" onClick={() => setI((i - 1 + n) % n)}>
            <Icone d="M15 5l-7 7 7 7" />
          </button>
          <button type="button" className="lj-hero-seta prox" aria-label="Próximo" onClick={() => setI((i + 1) % n)}>
            <Icone d="M9 5l7 7-7 7" />
          </button>
          <div className="lj-pontos">
            {s.slides.map((sl, k) => (
              <button key={sl.id} type="button" aria-label={`Ir para o destaque ${k + 1}`} aria-current={k === i} onClick={() => setI(k)} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function Categorias({ s, v }: { s: Extract<Secao, { tipo: "categorias" }>; v: Vitrine }) {
  const cats = (s.categorias.length ? s.categorias.map((id) => v.categorias.find((c) => c.id === id)).filter(Boolean) : v.categorias).filter((c) => v.produtos.some((p) => p.categorias.includes(c!.id))) as Vitrine["categorias"];
  if (!cats.length) return null;
  return (
    <section className="lj-secao" aria-labelledby={`t-${s.id}`}>
      <h2 id={`t-${s.id}`} className="lj-titulo">
        {s.titulo}
      </h2>
      <ul className="lj-cat-lista">
        {cats.map((c) => {
          const img = s.imagens[c.id] || c.imagem || v.produtos.find((p) => p.categorias.includes(c.id) && p.imagens[0])?.imagens[0];
          const qtd = v.produtos.filter((p) => p.categorias.includes(c.id)).length;
          return (
            <li key={c.id}>
              <a href={`#cat-${c.id}`} className="lj-cat">
                <span className="lj-cat-img">{img && <img src={img} alt="" loading="lazy" />}</span>
                <b>{c.nome}</b>
                <small>{qtd} {qtd === 1 ? "produto" : "produtos"}</small>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function CartaoBanner({ b, grande }: { b: NonNullable<Extract<Secao, { tipo: "abas" }>["banner"]>; grande?: boolean }) {
  return (
    <a href={b.link || "#"} className={`lj-banner${grande ? " grande" : ""}`} style={cor(b.cor)}>
      <span className="lj-banner-txt">
        {b.selo && <small>{b.selo}</small>}
        <b>{b.titulo}</b>
        {b.botao && (
          <span className="lj-cta claro">
            {b.botao}
            <span aria-hidden="true" className="lj-cta-seta">
              <Icone d="M9 5l7 7-7 7" />
            </span>
          </span>
        )}
      </span>
      {b.imagem && <img src={b.imagem} alt="" loading="lazy" />}
    </a>
  );
}

function Banners({ s }: { s: Extract<Secao, { tipo: "banners" }> }) {
  if (!s.banners.length) return null;
  return (
    <section className="lj-secao lj-banners" data-n={Math.min(s.banners.length, 4)} aria-label="Promoções">
      {s.banners.map((b) => (
        <CartaoBanner key={b.id} b={b} />
      ))}
    </section>
  );
}

function Abas({ s, v, Cartao }: { s: Extract<Secao, { tipo: "abas" }>; v: Vitrine; Cartao: (p: CartaoProps) => React.ReactNode }) {
  const abas = useMemo(() => {
    const ids = s.categorias.length ? s.categorias : v.categorias.map((c) => c.id);
    return ids.map((id) => v.categorias.find((c) => c.id === id)).filter((c) => c && v.produtos.some((p) => p.categorias.includes(c.id))) as Vitrine["categorias"];
  }, [s.categorias, v]);
  const [aba, setAba] = useState(abas[0]?.id ?? "");
  if (!abas.length) return null;
  const lista = v.produtos.filter((p) => p.categorias.includes(aba)).slice(0, s.limite || 8);
  return (
    <section className="lj-secao" aria-labelledby={`t-${s.id}`}>
      <div className="lj-cab">
        <h2 id={`t-${s.id}`} className="lj-titulo">
          {s.titulo}
        </h2>
        <div className="lj-abas" role="tablist" aria-label={s.titulo}>
          {abas.map((c) => (
            <button key={c.id} type="button" role="tab" aria-selected={aba === c.id} onClick={() => setAba(c.id)}>
              {c.nome}
            </button>
          ))}
        </div>
      </div>
      <div className={`lj-abas-grade${s.banner ? " com-banner" : ""}`}>
        {s.banner && <CartaoBanner b={s.banner} grande />}
        <ul className="lj-grade" role="tabpanel">
          {lista.map((p) => (
            <li key={p.id} className="flex">
              {Cartao({ p })}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function useContagem(fim: string) {
  const [agora, setAgora] = useState<number | null>(null);
  useEffect(() => {
    const t0 = requestAnimationFrame(() => setAgora(Date.now()));
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => {
      cancelAnimationFrame(t0);
      clearInterval(t);
    };
  }, []);
  const alvo = new Date(`${fim}T23:59:59-03:00`).getTime();
  if (agora === null || !fim) return null;
  const r = Math.max(0, alvo - agora);
  return { d: Math.floor(r / 864e5), h: Math.floor(r / 36e5) % 24, m: Math.floor(r / 6e4) % 60, s: Math.floor(r / 1e3) % 60, acabou: r === 0 };
}

function Oferta({ s, v, Cartao }: { s: Extract<Secao, { tipo: "oferta" }>; v: Vitrine; Cartao: (p: CartaoProps) => React.ReactNode }) {
  const t = useContagem(s.termina);
  const lista = (s.produtos.length ? s.produtos.map((id) => v.produtos.find((p) => p.id === id)).filter(Boolean) : v.produtos.filter((p) => emPromocao(p))) as ProdutoV[];
  if (!lista.length || t?.acabou) return null;
  return (
    <section className="lj-secao lj-oferta" aria-labelledby={`t-${s.id}`}>
      <div className="lj-cab">
        <div>
          <h2 id={`t-${s.id}`} className="lj-titulo">
            {s.titulo}
          </h2>
          {s.texto && <p className="lj-sub">{s.texto}</p>}
        </div>
        {t && (
          <div className="lj-relogio" aria-label={`Termina em ${t.d} dias, ${t.h} horas e ${t.m} minutos`}>
            <span>Termina em</span>
            {(
              [
                [t.d, "dias"],
                [t.h, "horas"],
                [t.m, "min"],
                [t.s, "seg"],
              ] as const
            ).map(([n, r]) => (
              <b key={r}>
                {String(n).padStart(2, "0")}
                <small>{r}</small>
              </b>
            ))}
          </div>
        )}
      </div>
      <ul className="lj-grade">
        {lista.slice(0, 8).map((p) => (
          <li key={p.id} className="flex">
            {Cartao({ p })}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Faixa({ s }: { s: Extract<Secao, { tipo: "faixa" }> }) {
  return (
    <section className="lj-secao lj-faixa-larga" style={cor(s.cor)} aria-label={s.titulo}>
      {s.imagem && <img src={s.imagem} alt="" loading="lazy" />}
      <div className="lj-faixa-txt">
        {s.selo && <p className="lj-selo">{s.selo}</p>}
        <h2>{s.titulo}</h2>
        {s.texto && <p>{s.texto}</p>}
        <Botao href={s.link}>{s.botao}</Botao>
      </div>
    </section>
  );
}

function Beneficios({ s }: { s: Extract<Secao, { tipo: "beneficios" }> }) {
  if (!s.itens.length) return null;
  return (
    <section className="lj-secao" aria-label="Por que comprar aqui">
      <ul className="lj-beneficios">
        {s.itens.map((b) => (
          <li key={b.id}>
            <span className="lj-ben-icone">
              <Icone d={ICONES_LOJA[b.icone] ?? ICONES_LOJA.cruz} />
            </span>
            <b>{b.titulo}</b>
            <small>{b.texto}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}

function MaisVendidos({ s, v }: { s: Extract<Secao, { tipo: "mais-vendidos" }>; v: Vitrine }) {
  const lista = [...v.produtos].sort((a, b) => (b.vendas ?? 0) - (a.vendas ?? 0) || Number(b.destaque) - Number(a.destaque)).slice(0, s.limite || 6);
  if (!lista.length) return null;
  return (
    <section className="lj-secao" aria-labelledby={`t-${s.id}`}>
      <h2 id={`t-${s.id}`} className="lj-titulo">
        {s.titulo}
      </h2>
      <ol className="lj-compacta">
        {lista.map((p) => {
          const pr = precoAtual(p);
          return (
            <li key={p.id}>
              <a href={`#${p.slug}`}>
                <span className="lj-compacta-img">{p.imagens[0] && <img src={p.imagens[0]} alt="" loading="lazy" />}</span>
                <span className="lj-compacta-txt">
                  <b>{p.nome}</b>
                  <span>
                    {pr === null ? "Sob consulta" : emPromocao(p) ? (
                      <>
                        <del>{brl(p.preco!)}</del> {brl(pr)}
                      </>
                    ) : (
                      brl(pr)
                    )}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Depoimentos({ s }: { s: Extract<Secao, { tipo: "depoimentos" }> }) {
  return (
    <section className="lj-secao" aria-labelledby={`t-${s.id}`}>
      <h2 id={`t-${s.id}`} className="lj-titulo">
        {s.titulo}
      </h2>
      <ul className="lj-depoimentos">
        {s.itens.map((d) => (
          <li key={d.id}>
            <blockquote>“{d.texto}”</blockquote>
            <span className="lj-dep-quem">
              {d.foto ? <img src={d.foto} alt="" /> : <span aria-hidden="true">{d.nome.charAt(0)}</span>}
              <span>
                <b>{d.nome}</b>
                {d.cidade && <small>{d.cidade}</small>}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Parceiros({ s }: { s: Extract<Secao, { tipo: "parceiros" }> }) {
  return (
    <section className="lj-secao" aria-labelledby={`t-${s.id}`}>
      <h2 id={`t-${s.id}`} className="lj-titulo">
        {s.titulo}
      </h2>
      <ul className="lj-parceiros">
        {s.itens.map((x) => {
          const conteudo = x.imagem ? <img src={x.imagem} alt={x.nome} loading="lazy" /> : <b>{x.nome}</b>;
          return <li key={x.id}>{x.link ? <a href={x.link} target="_blank" rel="noopener">{conteudo}</a> : conteudo}</li>;
        })}
      </ul>
    </section>
  );
}

function Whatsapp({ s }: { s: Extract<Secao, { tipo: "whatsapp" }> }) {
  return (
    <section className="lj-secao lj-zap" aria-label={s.titulo}>
      <span className="lj-zap-icone">
        <Icone d={ICONES_LOJA.whatsapp} />
      </span>
      <div>
        <h2>{s.titulo}</h2>
        {s.texto && <p>{s.texto}</p>}
      </div>
      {s.link && (
        <a href={s.link} target="_blank" rel="noopener" className="lj-zap-btn">
          {s.botao || "Falar no WhatsApp"}
        </a>
      )}
    </section>
  );
}
