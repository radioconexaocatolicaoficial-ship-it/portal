import { brl, PRODUTOS } from "@/lib/loja";
import { LojaCarrossel } from "./LojaCarrossel";

/** Seção "Conexão Shop": todos os produtos da loja da rádio num carrossel (os em destaque primeiro). */
export function LojaCapa() {
  const itens = [...PRODUTOS.filter((p) => p.destaque), ...PRODUTOS.filter((p) => !p.destaque)].map((p) => ({
    slug: p.slug,
    nome: p.nome,
    categoria: p.categoria,
    imagem: p.imagem,
    preco: p.preco === null ? "Sob consulta" : brl(p.preco),
  }));
  return (
    <section className="sec" id="loja">
      <div className="max-w-site">
        <LojaCarrossel itens={itens} />
      </div>
    </section>
  );
}
