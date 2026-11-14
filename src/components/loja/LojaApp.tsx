"use client";

import { useEffect, useMemo, useState } from "react";
import { brl, CATEGORIAS, PRODUTOS, type Produto } from "@/lib/loja";
import { SITE } from "@/lib/site";

const KEY = "cc-carrinho";
type Cart = Record<string, number>;

function readCart(): Cart {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Cart;
  } catch {
    return {};
  }
}

/** Catálogo com carrinho; o pedido sai pronto para o WhatsApp da rádio. */
export function LojaApp() {
  const [cart, setCart] = useState<Cart>({});
  const [cat, setCat] = useState<string>("Todos");
  const [open, setOpen] = useState(false);
  const [nome, setNome] = useState("");
  const [cidade, setCidade] = useState("");

  useEffect(() => {
    queueMicrotask(() => setCart(readCart()));
  }, []);

  const update = (slug: string, qty: number) => {
    setCart((c) => {
      const next = { ...c };
      if (qty <= 0) delete next[slug];
      else next[slug] = Math.min(qty, 20);
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* navegação privada */
      }
      return next;
    });
  };

  const items = useMemo(
    () => Object.entries(cart).map(([slug, qty]) => ({ p: PRODUTOS.find((x) => x.slug === slug)!, qty })).filter((i) => i.p),
    [cart],
  );
  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + (i.p.preco ?? 0) * i.qty, 0);
  const hasQuote = items.some((i) => i.p.preco === null);

  const message = useMemo(() => {
    const itens = items.map((i) => `• ${i.qty}x ${i.p.nome}: ${i.p.preco === null ? "sob consulta" : brl(i.p.preco * i.qty)}`);
    const totalLine = total
      ? `Total dos itens com preço: ${brl(total)}${hasQuote ? " (mais os itens sob consulta)" : ""}`
      : "Itens sob consulta.";
    const quem = [nome && `Nome: ${nome}`, cidade && `Cidade: ${cidade}`].filter(Boolean).join("\n");
    const blocos = [
      "Olá! Quero fazer um pedido na Loja da Rádio Conexão Católica:",
      itens.join("\n"),
      totalLine,
      quem,
      "Como faço o pagamento e a entrega?",
    ];
    return blocos.filter(Boolean).join("\n\n");
  }, [items, total, hasQuote, nome, cidade]);

  const whatsapp = `${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
  const shown = cat === "Todos" ? PRODUTOS : PRODUTOS.filter((p) => p.categoria === cat);

  return (
    <div>
      <nav aria-label="Categorias" className="scroll-x flex gap-2">
        {["Todos", ...CATEGORIAS].map((c) => (
          <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c} className="chip">
            {c}
          </button>
        ))}
      </nav>

      <h2 className="sr-only">Produtos</h2>
      <ul className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {shown.map((p) => (
          <li key={p.slug} className="flex">
            <ProductCard p={p} qty={cart[p.slug] ?? 0} onChange={(q) => update(p.slug, q)} />
          </li>
        ))}
      </ul>

      {/* Botão flutuante do carrinho */}
      {count > 0 && !open && (
        <button type="button" onClick={() => setOpen(true)} className="cart-fab">
          <span className="cart-badge">{count}</span>
          Ver pedido {total > 0 && <strong>{brl(total)}</strong>}
        </button>
      )}

      {open && (
        <div className="cart-sheet-backdrop" onClick={() => setOpen(false)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Seu pedido"
            className="cart-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="headline text-2xl font-extrabold">Seu pedido</h2>
              <button type="button" onClick={() => setOpen(false)} className="chip">Fechar</button>
            </div>

            {items.length === 0 ? (
              <p className="mt-4 text-[var(--tinta-2)]">Seu pedido está vazio. Escolha um produto para começar.</p>
            ) : (
              <>
                <ul className="mt-4 divide-y divide-[var(--linha)]">
                  {items.map(({ p, qty }) => (
                    <li key={p.slug} className="flex items-center gap-3 py-3">
                      <img src={p.imagem} alt="" className="size-14 rounded-lg bg-[var(--nevoa)] object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{p.nome}</p>
                        <p className="text-sm text-[var(--tinta-3)]">{p.preco === null ? "Sob consulta" : brl(p.preco * qty)}</p>
                      </div>
                      <Stepper qty={qty} onChange={(q) => update(p.slug, q)} label={p.nome} />
                    </li>
                  ))}
                </ul>
                <p className="mt-3 flex justify-between border-t border-[var(--linha)] pt-3 font-bold">
                  <span>Total</span>
                  <span>{total ? brl(total) : "Sob consulta"}{hasQuote && total ? " + itens sob consulta" : ""}</span>
                </p>

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <label className="text-sm">
                    <span className="font-semibold">Seu nome</span>
                    <input value={nome} onChange={(e) => setNome(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--linha)] px-3 py-2" autoComplete="name" />
                  </label>
                  <label className="text-sm">
                    <span className="font-semibold">Cidade</span>
                    <input value={cidade} onChange={(e) => setCidade(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--linha)] px-3 py-2" autoComplete="address-level2" />
                  </label>
                </div>

                <a href={whatsapp} target="_blank" rel="noopener" className="mt-5 flex items-center justify-center gap-2 rounded-full bg-[#25d366] px-5 py-3.5 text-base font-bold text-[#062b16]">
                  Enviar pedido pelo WhatsApp
                </a>
                <p className="mt-2 text-center text-xs text-[var(--tinta-3)]">
                  A equipe da rádio confirma disponibilidade, frete e forma de pagamento (Pix ou cartão).
                </p>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function Stepper({ qty, onChange, label }: { qty: number; onChange: (q: number) => void; label: string }) {
  return (
    <div className="stepper" role="group" aria-label={`Quantidade de ${label}`}>
      <button type="button" onClick={() => onChange(qty - 1)} aria-label="Diminuir">−</button>
      <span aria-live="polite">{qty}</span>
      <button type="button" onClick={() => onChange(qty + 1)} aria-label="Aumentar">+</button>
    </div>
  );
}

function ProductCard({ p, qty, onChange }: { p: Produto; qty: number; onChange: (q: number) => void }) {
  return (
    <article id={p.slug} className="product-card scroll-mt-40">
      <div className="product-media">
        <img src={p.imagem} alt={p.nome} loading="lazy" className="product-img" />
        <span className="product-cat">{p.categoria}</span>
        {p.destaque && <span className="product-badge">Mais pedido</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="headline text-[1.2rem] font-bold leading-tight">{p.nome}</h3>
        <p className="mt-1 line-clamp-3 text-sm text-[var(--tinta-2)]">{p.descricao}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          {p.preco === null ? (
            <span className="rounded-full bg-[var(--nevoa)] px-3 py-1 text-sm font-semibold text-[var(--acento)]">Sob consulta</span>
          ) : (
            <span className="leading-none">
              <span className="block text-[0.7rem] font-semibold text-[var(--tinta-3)]">por</span>
              <span className="headline text-[1.6rem] font-extrabold text-[var(--acento)]">{brl(p.preco)}</span>
            </span>
          )}
          {qty > 0 ? (
            <Stepper qty={qty} onChange={onChange} label={p.nome} />
          ) : (
            <button type="button" onClick={() => onChange(1)} className="pill-btn pill-gold">
              {p.preco === null ? "Pedir orçamento" : "Adicionar"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
