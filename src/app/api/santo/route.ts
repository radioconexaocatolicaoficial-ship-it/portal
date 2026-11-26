/**
 * Santos do dia pela Wikipédia em português (texto livre, CC BY-SA 4.0, publicado com crédito).
 *  ?dia=MM-DD&nome=…  -> o santo principal (o da liturgia, se houver) e os outros lembrados no dia
 *  ?titulo=…          -> a história completa de um santo, em seções, para ler numa janela do portal
 */
const WIKI = "https://pt.wikipedia.org";
// A Wikimedia pede que quem usa a API se identifique com um endereço de contato (aqui, o do próprio site).
const CABECALHOS = { "User-Agent": "PortalConexaoCatolica/1.0 (https://conexaocatolica.com)", "Api-User-Agent": "PortalConexaoCatolica/1.0 (https://conexaocatolica.com)", Accept: "application/json" };
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

type Resumo = { titulo: string; resumo: string; imagem: string | null; url: string };

// Guarda as respostas no servidor por algumas horas: menos pedidos à Wikipédia (que limita o excesso).
const memoria = new Map<string, { ate: number; valor: unknown }>();
async function lembrar<T>(chave: string, horas: number, f: () => Promise<T>): Promise<T> {
  const m = memoria.get(chave);
  if (m && m.ate > Date.now()) return m.valor as T;
  const valor = await f();
  if (valor) memoria.set(chave, { ate: Date.now() + horas * 3600_000, valor });
  return valor;
}

async function api<T>(params: Record<string, string>): Promise<T | null> {
  const r = await fetch(`${WIKI}/w/api.php?${new URLSearchParams({ ...params, format: "json", formatversion: "2" })}`, { headers: CABECALHOS, signal: AbortSignal.timeout(9000) });
  return r.ok ? ((await r.json()) as T) : null;
}

/** Resumo de uma página (pelo título exato). */
function resumoDe(titulo: string) {
  return lembrar(`resumo:${titulo}`, 24, async (): Promise<Resumo | null> => {
    const s = await fetch(`${WIKI}/api/rest_v1/page/summary/${encodeURIComponent(titulo.replace(/ /g, "_"))}`, { headers: CABECALHOS, signal: AbortSignal.timeout(9000) });
    if (!s.ok) return null;
    const d = (await s.json()) as { title: string; extract?: string; thumbnail?: { source: string }; content_urls?: { desktop?: { page?: string } }; type?: string };
    if (!d.extract || d.type === "disambiguation") return null;
    return { titulo: d.title, resumo: d.extract, imagem: d.thumbnail?.source ?? null, url: d.content_urls?.desktop?.page ?? `${WIKI}/wiki/${encodeURIComponent(titulo)}` };
  });
}

/** Procura a página de um santo pelo nome que vem da liturgia ("Santo André Dung-Lac"). */
function buscarPorNome(nome: string) {
  return lembrar(`busca:${nome}`, 24, async () => {
    const d = await api<{ query?: { search?: { title: string }[] } }>({ action: "query", list: "search", srsearch: nome, srlimit: "1" });
    const t = d?.query?.search?.[0]?.title;
    return t ? resumoDe(t) : null;
  });
}

const PARECE_SANTO = /\b(sant[oa]s?|são|mártir|beat[oa]|venerável|virgem|apóstol|papa|bispo|monge|religios[oa]|padroeir|eremita|abade|abadessa|imaculada|nossa senhora|canonizad)/i;
const NAO_CATOLICO = /protestante|puritan|anglican|luteran|calvinist|metodist|batista|pentecostal|ortodox[oa] grega/i;

/** Santos lembrados no dia, pela seção "Cristianismo" da página do dia na Wikipédia ("25 de novembro"). */
function santosDoDia(mes: number, dia: number) {
  return lembrar(`dia-v3:${mes}-${dia}`, 24, async () => {
    const pagina = `${dia} de ${MESES[mes - 1]}`;
    const secoes = await api<{ parse?: { sections?: { index: string; line: string }[] } }>({ action: "parse", page: pagina, prop: "sections" });
    const idx = secoes?.parse?.sections?.find((s) => /cristianismo/i.test(s.line))?.index;
    if (!idx) return [];
    const texto = await api<{ parse?: { wikitext?: string } }>({ action: "parse", page: pagina, prop: "wikitext", section: idx });
    const titulos = [...(texto?.parse?.wikitext ?? "").matchAll(/\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/g)].map((m) => m[1].trim()).filter((t) => !/^(Cristo Rei|Jesus)/i.test(t));
    const lista = titulos.slice(0, 12);
    // Os mais conhecidos primeiro: as visitas ao artigo nos últimos 30 dias (a lista do dia vem em ordem alfabética).
    const info = await api<{ query?: { pages?: { title: string; pageviews?: Record<string, number | null> }[]; redirects?: { from: string; to: string }[] } }>({
      action: "query",
      prop: "pageviews",
      pvipdays: "30",
      redirects: "1",
      titles: lista.join("|"),
    });
    const destino = new Map((info?.query?.redirects ?? []).map((r) => [r.from, r.to]));
    const visitas = new Map((info?.query?.pages ?? []).map((p) => [p.title, Object.values(p.pageviews ?? {}).reduce<number>((s, v) => s + (v ?? 0), 0)]));
    const ordenados = [...lista].sort((a, b) => (visitas.get(destino.get(b) ?? b) ?? 0) - (visitas.get(destino.get(a) ?? a) ?? 0));
    const resumos = await Promise.all(ordenados.slice(0, 10).map((t) => resumoDe(t).catch(() => null)));
    return resumos.filter((r): r is Resumo => Boolean(r && PARECE_SANTO.test(r.resumo.slice(0, 400)) && !NAO_CATOLICO.test(r.resumo.slice(0, 400))));
  });
}

/** História completa em seções (sem referências, ligações externas etc.). */
function historia(titulo: string) {
  return lembrar(`historia:${titulo}`, 24, async () => {
    const d = await api<{ query?: { pages?: { title: string; extract?: string }[] } }>({
      action: "query",
      prop: "extracts",
      explaintext: "1",
      exsectionformat: "wiki",
      redirects: "1",
      titles: titulo,
    });
    const pagina = d?.query?.pages?.[0];
    if (!pagina?.extract) return null;
    const FORA = /refer[eê]ncias|notas|ver também|ligações externas|bibliografia|leitura adicional|fontes/i;
    const secoes: { titulo: string; texto: string }[] = [];
    let atual = { titulo: "", texto: "" };
    for (const linha of pagina.extract.split("\n")) {
      const m = linha.match(/^(={2,})\s*(.*?)\s*\1$/);
      if (m) {
        if (atual.texto.trim()) secoes.push(atual);
        atual = { titulo: m[2], texto: "" };
      } else atual.texto += `${linha}\n`;
    }
    if (atual.texto.trim()) secoes.push(atual);
    const limpas = secoes.filter((s) => !FORA.test(s.titulo)).map((s) => ({ titulo: s.titulo, texto: s.texto.trim().replace(/\n{3,}/g, "\n\n") }));
    return { titulo: pagina.title, secoes: limpas, url: `${WIKI}/wiki/${encodeURIComponent(pagina.title.replace(/ /g, "_"))}` };
  });
}

const CACHE = { "Cache-Control": "public, s-maxage=43200, stale-while-revalidate=604800" };

export async function GET(req: Request) {
  const u = new URL(req.url).searchParams;
  try {
    const titulo = u.get("titulo")?.trim().slice(0, 200);
    if (titulo) {
      const h = await historia(titulo);
      return Response.json(h ? { ok: true, ...h } : { ok: false }, { headers: CACHE });
    }
    const dia = u.get("dia")?.match(/^(\d{2})-(\d{2})$/);
    const nome = u.get("nome")?.trim().slice(0, 120);
    const [daLiturgia, doDia] = await Promise.all([nome ? buscarPorNome(nome).catch(() => null) : null, dia ? santosDoDia(Number(dia[1]), Number(dia[2])).catch(() => []) : []]);
    const principal = daLiturgia ?? doDia[0] ?? null;
    const outros = doDia.filter((s) => s.titulo !== principal?.titulo);
    return Response.json({ ok: Boolean(principal), principal, outros }, { headers: CACHE });
  } catch {
    return Response.json({ ok: false, principal: null, outros: [] });
  }
}
