import "server-only";
import { cacheLife } from "next/cache";
import { type HorarioMissa, horaTexto } from "@/lib/missas-horarios";

/**
 * Horários de missa do MassTimes (masstimes.org), base mundial mantida pelas próprias paróquias.
 * Usada para as catedrais e para as igrejas perto do visitante que o portal não tem na base própria.
 */
export type IgrejaMassTimes = {
  id: string;
  nome: string;
  catedral: boolean;
  lat: number;
  lon: number;
  endereco: string | null;
  cidade: string | null;
  telefone: string | null;
  site: string | null;
  atualizado: string | null;
  horarios: HorarioMissa[];
  confissoes: HorarioMissa[];
};

type Linha = {
  id: string;
  name: string;
  church_type_name: string | null;
  latitude: string;
  longitude: string;
  church_address_street_address: string | null;
  church_address_city_name: string | null;
  phone_number: string | null;
  url: string | null;
  last_update: string | null;
  church_worship_times?: { day_of_week: string; time_start: string; service_typename: string | null; comment: string | null; language: string | null }[];
};

/** Santos e títulos que o MassTimes às vezes traz em inglês (o nome vem traduzido do cadastro). */
const SANTOS: [RegExp, string][] = [
  [/\bsaint john (the )?baptist\b/gi, "São João Batista"],
  [/\bsaint john (the )?evangelist\b/gi, "São João Evangelista"],
  [/\bsaint francis of assisi\b/gi, "São Francisco de Assis"],
  [/\bsaint vincent de paul\b/gi, "São Vicente de Paulo"],
  [/\bsaint jude( thaddeus)?\b/gi, "São Judas Tadeu"],
  [/\bsaint michael( the)? archangel\b/gi, "São Miguel Arcanjo"],
  [/\bsaint (theresa|therese|teresinha|terezinha)( of the child jesus)?\b/gi, "Santa Teresinha"],
  [/\bsaint (isabel|elizabeth) queen\b/gi, "Santa Isabel Rainha"],
  [/\bsaint (hedwig|edwiges)\b/gi, "Santa Edwiges"],
  [/\bsaint anthony\b/gi, "Santo Antônio"],
  [/\bsaint expedit(us|o|e)\b/gi, "Santo Expedito"],
  [/\bsaint augustine\b/gi, "Santo Agostinho"],
  [/\bsaint ignatius\b/gi, "Santo Inácio"],
  [/\bsaint andrew\b/gi, "Santo André"],
  [/\bsaint (anne|ann)\b/gi, "Santa Ana"],
  [/\bsaint lucy\b/gi, "Santa Luzia"],
  [/\bsaint cecilia\b/gi, "Santa Cecília"],
  [/\bsaint clare\b/gi, "Santa Clara"],
  [/\bsaint rita( of cascia)?\b/gi, "Santa Rita de Cássia"],
  [/\bsaint helen\b/gi, "Santa Helena"],
  [/\bsaint monica\b/gi, "Santa Mônica"],
  [/\bsaint catherine\b/gi, "Santa Catarina"],
  [/\bsaint joseph\b/gi, "São José"],
  [/\bsaint peter\b/gi, "São Pedro"],
  [/\bsaint paul\b/gi, "São Paulo"],
  [/\bsaint benedict\b/gi, "São Bento"],
  [/\bsaint sebastian\b/gi, "São Sebastião"],
  [/\bsaint matthew\b/gi, "São Mateus"],
  [/\bsaint luke\b/gi, "São Lucas"],
  [/\bsaint mark\b/gi, "São Marcos"],
  [/\bsaint james\b/gi, "São Tiago"],
  [/\bsaint john\b/gi, "São João"],
  [/\bsaint roch\b/gi, "São Roque"],
  [/\bsaint christopher\b/gi, "São Cristóvão"],
  [/\bsaint lawrence\b/gi, "São Lourenço"],
  [/\bsaint (gerard|gerald)\b/gi, "São Geraldo"],
  [/\bsaint cajetan\b/gi, "São Caetano"],
  [/\bsaint george\b/gi, "São Jorge"],
  [/\bsaint francis\b/gi, "São Francisco"],
  [/\bsaint dominic\b/gi, "São Domingos"],
  [/\bsaint vincent\b/gi, "São Vicente"],
  [/\bsaints cosmas and damian\b/gi, "São Cosme e Damião"],
  [/\bsaint charles( borromeo)?\b/gi, "São Carlos Borromeu"],
  [/\bsaint pius\b/gi, "São Pio"],
];
const TITULOS: [RegExp, string][] = [
  [/\b(most )?sacred heart of jesus\b/gi, "Sagrado Coração de Jesus"],
  [/\bsacred heart of mary\b/gi, "Sagrado Coração de Maria"],
  [/\bimmaculate heart of mary\b/gi, "Imaculado Coração de Maria"],
  [/\bimmaculate conception\b/gi, "Imaculada Conceição"],
  [/\b(divine )?holy (spirit|ghost)\b/gi, "Divino Espírito Santo"],
  [/\b(most )?holy trinity\b/gi, "Santíssima Trindade"],
  [/\bholy family\b/gi, "Sagrada Família"],
  [/\bholy face\b/gi, "Santa Face"],
  [/\bholy cross\b/gi, "Santa Cruz"],
  [/\bblessed sacrament\b/gi, "Santíssimo Sacramento"],
  [/\bdivine mercy\b/gi, "Divina Misericórdia"],
  [/\bchrist the king\b/gi, "Cristo Rei"],
  [/\bchrist the redeemer\b/gi, "Cristo Redentor"],
  [/\bgood shepherd\b/gi, "Bom Pastor"],
  [/\bgood jesus\b/gi, "Bom Jesus"],
  [/\bour lady of (the )?(mount carmel|carmel)\b/gi, "Nossa Senhora do Carmo"],
  [/\bour lady of perpetual help\b/gi, "Nossa Senhora do Perpétuo Socorro"],
  [/\bour lady of (the )?(most holy )?rosary\b/gi, "Nossa Senhora do Rosário"],
  [/\bour lady of sorrows\b/gi, "Nossa Senhora das Dores"],
  [/\bour lady of (the )?graces?\b/gi, "Nossa Senhora das Graças"],
  [/\bour lady of (the )?(immaculate )?conception\b/gi, "Nossa Senhora da Conceição"],
  [/\bour lady of (the )?assumption\b/gi, "Nossa Senhora da Assunção"],
  [/\bour lady of (the )?(good )?health\b/gi, "Nossa Senhora da Saúde"],
  [/\bour lady of peace\b/gi, "Nossa Senhora da Paz"],
  [/\bour lady of glory\b/gi, "Nossa Senhora da Glória"],
  [/\bour lady of (the )?(good )?(journey|voyage)\b/gi, "Nossa Senhora da Boa Viagem"],
  [/\bour lady of (the )?sacred heart\b/gi, "Nossa Senhora do Sagrado Coração"],
  [/\bour lady of (the )?snows?\b/gi, "Nossa Senhora das Neves"],
  [/\bour lady of (the )?light\b/gi, "Nossa Senhora da Luz"],
  [/\bour lady help of christians\b/gi, "Nossa Senhora Auxiliadora"],
  [/\bour lady (of )?aparecida\b/gi, "Nossa Senhora Aparecida"],
  [/\bour lady of fatima\b/gi, "Nossa Senhora de Fátima"],
  [/\bour lady of lourdes\b/gi, "Nossa Senhora de Lourdes"],
  [/\bmother of god\b/gi, "Mãe de Deus"],
  [/\bour lady of (the )?exile\b/gi, "Nossa Senhora do Desterro"],
  [/\bour lady of (the )?good death\b/gi, "Nossa Senhora da Boa Morte"],
  [/\bour lady of (the )?navigators\b/gi, "Nossa Senhora dos Navegantes"],
  [/\bour lady of (the )?mercy\b/gi, "Nossa Senhora das Mercês"],
  [/\bour lady of (the )?victory\b/gi, "Nossa Senhora da Vitória"],
  [/\bour lady of (the )?hope\b/gi, "Nossa Senhora da Esperança"],
  [/\bour lady of (the )?consolation\b/gi, "Nossa Senhora da Consolação"],
  [/\bour lady of (the )?penha\b/gi, "Nossa Senhora da Penha"],
  [/\bour lady of (\p{L}+)/giu, "Nossa Senhora de $1"],
  [/\bour lady\b/gi, "Nossa Senhora"],
  [/\bsacred heart\b/gi, "Sagrado Coração"],
  [/\bmetropolitan cathedral\b/gi, "Catedral Metropolitana"],
  [/\bcathedral basilica\b/gi, "Catedral Basílica"],
  [/\bminor basilica\b/gi, "Basílica Menor"],
  [/\bmother church\b/gi, "Igreja Matriz"],
  [/\bcathedral\b/gi, "Catedral"],
  [/\bbasilica\b/gi, "Basílica"],
  [/\bsanctuary\b|\bshrine\b/gi, "Santuário"],
  [/\bparish\b/gi, "Paróquia"],
  [/\bchapel\b/gi, "Capela"],
  [/\bchurch\b/gi, "Igreja"],
  [/\bcommunity\b/gi, "Comunidade"],
];

const INGLES = /\b(saint|st\.|holy|our lady|sacred|cathedral|basilica|parish|church|chapel|sanctuary|shrine|immaculate|blessed|divine|christ the|good)\b/i;
const SOBROU_INGLES = /\b(saint|holy|lady|church|chapel|parish|blessed|sacred|heart|king|queen|of|the)\b/i;

/** Nome em português; null quando continua em inglês (aí o card não aparece). */
export function nomeEmPortugues(nome: string): string | null {
  if (!INGLES.test(nome)) return nome;
  let t = nome.replace(/\bst\.?\s+/gi, "Saint ");
  for (const [re, pt] of [...SANTOS, ...TITULOS]) t = t.replace(re, pt);
  t = t
    .replace(/\bof the\b/gi, "de")
    .replace(/\bof\b/gi, "de")
    .replace(/\s{2,}/g, " ")
    .trim()
    // "São José Paróquia" -> "Paróquia São José"
    .replace(/^(.+?) (Paróquia|Igreja|Capela|Santuário|Comunidade)$/, "$2 $1");
  return SOBROU_INGLES.test(t) ? null : t;
}

const DIAS: Record<string, number[]> = {
  sunday: [0],
  monday: [1],
  tuesday: [2],
  wednesday: [3],
  thursday: [4],
  friday: [5],
  saturday: [6],
  weekdays: [1, 2, 3, 4, 5],
  daily: [0, 1, 2, 3, 4, 5, 6],
};
const MISSA = /^(weekend|week ?days|holy ?days?|vigil|mass)/i;

function converter(c: Linha): IgrejaMassTimes | null {
  const horarios: HorarioMissa[] = [];
  const confissoes: HorarioMissa[] = [];
  for (const t of c.church_worship_times ?? []) {
    const dias = DIAS[t.day_of_week.trim().toLowerCase()];
    const [h, m] = t.time_start.split(":").map(Number);
    if (!dias || !Number.isFinite(h)) continue;
    const tipo = t.service_typename ?? "";
    const alvo = MISSA.test(tipo) ? horarios : /confess/i.test(tipo) ? confissoes : null;
    if (!alvo) continue;
    for (const dia of dias) alvo.push({ dia, min: h * 60 + (m || 0), ...(t.comment ? { nota: t.comment.trim() } : {}) });
  }
  const ordem = (a: HorarioMissa, b: HorarioMissa) => a.dia - b.dia || a.min - b.min;
  const unicos = (l: HorarioMissa[]) => l.sort(ordem).filter((x, i, a) => !i || a[i - 1].dia !== x.dia || a[i - 1].min !== x.min);
  const data = c.last_update ? new Date(c.last_update) : null;
  const nome = nomeEmPortugues(c.name.trim());
  if (!nome) return null;
  return {
    id: c.id,
    nome,
    catedral: c.church_type_name === "Cathedral" || /^catedral|cathedral/i.test(c.name),
    lat: Number(c.latitude),
    lon: Number(c.longitude),
    endereco: c.church_address_street_address?.trim() || null,
    cidade: c.church_address_city_name?.trim() || null,
    telefone: c.phone_number?.split(",")[0].trim() || null,
    site: c.url?.trim() || null,
    atualizado: data && !Number.isNaN(data.getTime()) ? data.toISOString().slice(0, 7) : null,
    horarios: unicos(horarios),
    confissoes: unicos(confissoes),
  };
}

/** As igrejas mais próximas de um ponto (30 por página), com os horários. Cache por região de ~1 km. */
export async function igrejasMassTimes(lat: number, lon: number, paginas = 1): Promise<IgrejaMassTimes[]> {
  "use cache";
  try {
    const todas: IgrejaMassTimes[] = [];
    for (let pg = 1; pg <= paginas; pg++) {
      const r = await fetch(`https://apiv4.updateparishdata.org/Churchs/?lat=${lat}&long=${lon}&pg=${pg}`, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; conexaocatolica-portal/1.0)", Accept: "application/json" },
        signal: AbortSignal.timeout(10000),
      });
      if (!r.ok) throw new Error(String(r.status));
      const d = (await r.json()) as Linha[];
      if (!Array.isArray(d) || !d.length) break;
      todas.push(...d.map(converter).filter((c) => c !== null));
    }
    cacheLife({ stale: 86400, revalidate: 86400 * 7, expire: 86400 * 30 });
    return todas;
  } catch {
    cacheLife({ stale: 60, revalidate: 900, expire: 3600 });
    return [];
  }
}

const NOMES = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const juntar = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} e ${l.at(-1)}`);

/** "Domingo: 7h30, 9h30 e 17h", "Segunda a sexta: 7h e 12h15"... juntando os dias com os mesmos horários. */
export function horariosEmTexto(horarios: HorarioMissa[]): string[] {
  const porDia = NOMES.map((_, d) => horarios.filter((h) => h.dia === d).map((h) => horaTexto(h.min)));
  const linhas: string[] = [];
  const ordem = [1, 2, 3, 4, 5, 6, 0];
  for (let i = 0; i < ordem.length; i++) {
    const hs = porDia[ordem[i]];
    if (!hs.length) continue;
    let j = i;
    while (j + 1 < ordem.length && ordem[j + 1] !== 0 && porDia[ordem[j + 1]].join() === hs.join()) j++;
    const dias = j === i ? NOMES[ordem[i]] : j === i + 1 ? `${NOMES[ordem[i]]} e ${NOMES[ordem[j]].toLowerCase()}` : `${NOMES[ordem[i]]} a ${NOMES[ordem[j]].toLowerCase()}`;
    linhas.push(`${dias}: ${juntar(hs)}`);
    i = j;
  }
  // Domingo primeiro, como nos murais das igrejas
  const dom = linhas.findIndex((l) => l.startsWith("Domingo"));
  return dom > 0 ? [linhas[dom], ...linhas.slice(0, dom), ...linhas.slice(dom + 1)] : linhas;
}

/** A catedral no MassTimes perto das coordenadas da catedral (até 1,5 km). */
export async function catedralMassTimes(lat: number, lon: number): Promise<IgrejaMassTimes | null> {
  const lista = await igrejasMassTimes(Math.round(lat * 1000) / 1000, Math.round(lon * 1000) / 1000, 2);
  const km = (c: IgrejaMassTimes) => Math.hypot((c.lat - lat) * 111, (c.lon - lon) * 111 * Math.cos((lat * Math.PI) / 180));
  const perto = (max: number, f: (c: IgrejaMassTimes) => boolean) => lista.filter((c) => f(c) && c.horarios.length && km(c) < max).sort((a, b) => km(a) - km(b))[0];
  // A catedral; sem ela no MassTimes, a basílica da cidade
  return perto(1.5, (c) => c.catedral) ?? perto(8, (c) => /bas[ií]lica/i.test(c.nome)) ?? null;
}
