import { getLiturgia, getLiturgiaDoDia, liturgicalColor } from "@/lib/liturgia";

/**
 * Liturgia (leituras, salmo, Evangelho, antífonas e orações).
 * Sem parâmetro: a de hoje (janela da barra de informações). Com ?data=aaaa-mm-dd: a de qualquer dia
 * (Espaço Litúrgico e Salmista).
 */
export async function GET(req: Request) {
  const data = new URL(req.url).searchParams.get("data");
  if (data && !/^\d{4}-\d{2}-\d{2}$/.test(data)) return Response.json({ ok: false }, { status: 400 });
  const lit = data ? await getLiturgiaDoDia(data) : await getLiturgia();
  if (!lit) return Response.json({ ok: false });
  const cor = liturgicalColor(lit.cor);
  const um = <T,>(x: T[] | undefined) => (x && x.length ? x[0] : null);
  return Response.json(
    {
      ok: true,
      data: lit.data,
      celebracao: lit.liturgia,
      cor: { nome: cor.label, hex: cor.hex },
      primeira: um(lit.leituras.primeiraLeitura),
      salmo: um(lit.leituras.salmo),
      segunda: um(lit.leituras.segundaLeitura),
      evangelho: um(lit.leituras.evangelho),
      antifonas: lit.antifonas ?? null,
      oracoes: lit.oracoes ?? null,
    },
    { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" } },
  );
}
