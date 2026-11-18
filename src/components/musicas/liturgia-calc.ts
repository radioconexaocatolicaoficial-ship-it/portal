/**
 * Calendário litúrgico (rito romano, com as transferências da CNBB) de qualquer data.
 * Gera os slugs candidatos do Músicas para Missa, do mais provável ao menos; o primeiro que existir no repertório vale.
 */

const DIA = 86_400_000;
const utc = (a: number, m: number, d: number) => Date.UTC(a, m - 1, d);
const semana = (ms: number) => new Date(ms).getUTCDay();
const domingoEmOuDepois = (ms: number) => ms + ((7 - semana(ms)) % 7) * DIA;

function pascoa(a: number) {
  const x = a % 19;
  const b = Math.floor(a / 100);
  const c = a % 100;
  const h = (19 * x + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((x + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  return utc(a, mes, ((h + l - 7 * m + 114) % 31) + 1);
}

function advento1(a: number) {
  const natal = utc(a, 12, 25);
  return natal - ((semana(natal) || 7) + 21) * DIA;
}

// No Brasil, a Epifania é no domingo entre 2 e 8 de janeiro.
const epifania = (a: number) => domingoEmOuDepois(utc(a, 1, 2));

/** Batismo do Senhor: domingo depois da Epifania (segunda-feira, se a Epifania cair em 7 ou 8). */
function batismo(a: number) {
  const e = epifania(a);
  return new Date(e).getUTCDate() >= 7 ? e + DIA : e + 7 * DIA;
}

const DIAS_FEIRA = ["", "2a-feira", "3a-feira", "4a-feira", "5a-feira", "6a-feira", "sabado"];
const DIAS_EXTENSO = ["", "segunda-feira", "terca-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sabado"];
const ORDINAL = ["", "primeira", "segunda", "terceira", "quarta", "quinta", "sexta", "setima"];

/** Precedência (menor vence): tríduo e oitavas, domingos fortes, solenidades, festas do Senhor, domingos comuns, festas, féria privilegiada, memória, féria. */
type Candidato = { rank: number; slugs: string[] };

function variantes(base: string, l: string) {
  // Quando falta a versão do ano, a de outro ano serve (as leituras do dia de semana pouco mudam).
  return [base, `${base}-ano-${l}`, l === "c" ? `${base}-anos-b-c` : `${base}-anos-a-e-b`, `${base}-anos-a-e-b`, `${base}-anos-b-c`];
}

function temporal(ms: number, a: number, l: string): Candidato {
  const p = pascoa(a);
  const dow = semana(ms);
  const d = new Date(ms).getUTCDate();
  const m = new Date(ms).getUTCMonth() + 1;
  const wd = DIAS_FEIRA[dow];
  const cinzas = p - 46 * DIA;
  const adv = advento1(a);
  const pent = p + 49 * DIA;
  const par = a % 2 === 0 ? "par" : "impar";

  // Natal até o Batismo
  if (m === 12 && d >= 25) {
    if (d === 25)
      return {
        rank: 1,
        slugs: ["missas-do-natal-dia-25", "natal-do-senhor-missa-do-dia"],
      };
    const sf = [26, 27, 28, 29, 30, 31].map((x) => utc(a, 12, x)).find((x) => semana(x) === 0) ?? utc(a, 12, 30);
    if (ms === sf)
      return {
        rank: 4,
        slugs: [`festa-da-sagrada-familia-jesus-maria-e-jose-ano-${l}`],
      };
    return { rank: 7, slugs: [`${d - 24}o-dia-na-oitava-do-natal`] };
  }
  const bat = batismo(a);
  if (ms <= bat) {
    const epi = epifania(a);
    if (m === 1 && d === 1) return { rank: 3, slugs: ["solenidade-da-santa-mae-de-deus-maria"] };
    if (ms === epi) return { rank: 2, slugs: ["solenidade-da-epifania-senhor"] };
    if (ms === bat) return { rank: 4, slugs: [`batismo-do-senhor-ano-${l}`] };
    if (ms < epi)
      return {
        rank: 9,
        slugs: [`primeiros-dias-do-ano-${String(d).padStart(2, "0")}-de-janeiro`],
      };
    return {
      rank: 9,
      slugs: [`${DIAS_EXTENSO[dow]}-depois-da-epifania`, `${DIAS_EXTENSO[dow]}-antes-batismo`],
    };
  }

  // Quaresma, Semana Santa e Páscoa
  if (ms >= cinzas && ms < p) {
    const dias = (p - ms) / DIA;
    if (ms === cinzas) return { rank: 1, slugs: ["quarta-feira-de-cinzas"] };
    if (dias === 1) return { rank: 1, slugs: [`vigilia-pascal-ano-${l}`, "vigilia-pascal"] };
    if (dias === 2) return { rank: 1, slugs: ["missas-sexta-feira-santa"] };
    if (dias === 3) return { rank: 1, slugs: ["5a-feira-da-semana-santa-santa-ceia"] };
    if (dias <= 6) return { rank: 1, slugs: [`${wd}-da-semana-santa`] };
    if (dias === 7)
      return {
        rank: 2,
        slugs: [`domingo-de-ramos-da-paixao-do-senhor-ano-${l}`],
      };
    if (ms < cinzas + 4 * DIA) return { rank: 7, slugs: [`${wd}-depois-das-cinzas`] };
    const k = Math.floor((ms - (cinzas + 4 * DIA)) / (7 * DIA)) + 1;
    if (dow === 0) return { rank: 2, slugs: [`${k}o-domingo-da-quaresma-ano-${l}`] };
    return {
      rank: 7,
      slugs: variantes(`${wd}-da-${k}a-semana-da-quaresma`, l),
    };
  }
  if (ms >= p && ms <= pent) {
    const dias = (ms - p) / DIA;
    if (dias === 0) return { rank: 1, slugs: ["domingo-da-pascoa"] };
    if (dias < 7)
      return {
        rank: 1,
        slugs: [`${wd}-da-oitava-da-pascoa`, `${DIAS_EXTENSO[dow]}-da-oitava-da-pascoa`],
      };
    if (dias === 42) return { rank: 2, slugs: [`ascensao-do-senhor-ano-${l}`] };
    if (dias === 49) return { rank: 2, slugs: ["domingo-de-pentecostes"] };
    const k = Math.floor(dias / 7) + 1;
    if (dow === 0) return { rank: 2, slugs: [`${k}o-domingo-da-pascoa-ano-${l}`] };
    const extra = dias === 48 ? ["sabado-vigilia-de-pentecostes"] : [];
    return {
      rank: 9,
      slugs: [...variantes(`${wd}-da-${k}a-semana-da-pascoa`, l), ...variantes(`${wd}-da-${ORDINAL[k]}-semana-da-pascoa`, l), ...extra],
    };
  }

  // Advento
  if (ms >= adv) {
    const k = Math.floor((ms - adv) / (7 * DIA)) + 1;
    if (dow === 0) return { rank: 2, slugs: [`${k}o-domingo-do-advento-ano-${l}`] };
    if (m === 12 && d === 24)
      return {
        rank: 7,
        slugs: ["missas-do-natal-dia-24", "ultimos-dias-antes-do-natal-24-de-dezembro", "24-de-dezembro-vigilia-do-natal"],
      };
    if (m === 12 && d >= 17)
      return {
        rank: 7,
        slugs: [`ultimos-dias-antes-do-natal-${d}-de-dezembro`],
      };
    return { rank: 9, slugs: variantes(`${wd}-da-${k}a-semana-do-advento`, l) };
  }

  // Solenidades móveis depois de Pentecostes
  const depois = (ms - pent) / DIA;
  if (depois === 7)
    return {
      rank: 3,
      slugs: [`solenidade-da-santissima-trindade-tempo-comum-ano-${l}`],
    };
  if (depois === 11) return { rank: 3, slugs: [`solenidade-corpus-christi-ano-${l}`] };
  if (depois === 19)
    return {
      rank: 3,
      slugs: [`solenidade-do-sagrado-coracao-de-jesus-ano-${l}`],
    };

  // Tempo Comum
  let n: number;
  if (ms < cinzas) {
    const ref = semana(bat) === 0 ? bat : bat - DIA;
    n = Math.floor((ms - ref) / (7 * DIA)) + 1;
  } else {
    const cristoRei = adv - 7 * DIA;
    n = 34 - (cristoRei - (ms - dow * DIA)) / (7 * DIA);
  }
  if (dow === 0) {
    if (n === 34)
      return {
        rank: 3,
        slugs: [`34o-domingo-do-tempo-comum-solenidade-de-nosso-senhor-jesus-cristo-rei-do-universo-ano-${l}`],
      };
    return { rank: 5, slugs: [`${n}o-domingo-do-tempo-comum-ano-${l}`] };
  }
  const memorias: Record<number, string> = {
    1: "memoria-virgem-maria-mae-da-igreja",
    20: "memoria-do-imaculado-coracao-de-maria",
  };
  if (memorias[depois])
    return {
      rank: 8,
      slugs: [memorias[depois], `${wd}-da-${n}a-semana-do-tempo-comum-${par}`],
    };
  return { rank: 9, slugs: [`${wd}-da-${n}a-semana-do-tempo-comum-${par}`] };
}

/** Santoral de data fixa (só o que o Músicas para Missa costuma usar: solenidades, festas e memórias obrigatórias). */
const FIXAS: Record<string, [number, ...string[]]> = {
  "01-25": [6, "festa-da-conversao-de-sao-paulo-apostolo"],
  "01-26": [8, "memoria-sao-timoteo-e-sao-tito"],
  "02-02": [4, "festa-da-apresentacao-do-senhor"],
  "02-22": [6, "festa-da-catedra-de-sao-pedro-apostolo"],
  "03-19": [3, "solenidade-de-sao-jose-esposo-de-nossa-senhora"],
  "03-25": [3, "solenidade-da-anunciacao-do-senhor"],
  "04-25": [6, "festa-de-sao-marcos-evangelista"],
  "05-01": [8, "sao-jose-operario", "1o-de-maio"],
  "05-03": [6, "festa-sao-filipe-e-sao-tiago-apostolos", "festa-sao-felipe-e-sao-tiago-apostolos"],
  "05-13": [8, "memoria-de-nossa-senhora-de-fatima", "13-de-maio"],
  "05-14": [6, "festa-do-apostolo-sao-matias"],
  "05-31": [6, "festa-da-visitacao-de-nossa-senhora"],
  "06-11": [8, "memoria-do-apostolo-sao-barnabe"],
  "06-13": [8, "festa-santo-antonio-de-padua", "santo-antonio-de-padua"],
  "06-24": [3, "solenidade-da-natividade-de-sao-joao-batista"],
  "07-03": [6, "festa-de-sao-tome-apostolo"],
  "07-16": [8, "festa-de-nossa-senhora-do-carmo", "festa-bem-aventurada-virgem-maria-do-monte-carmelo"],
  "07-22": [6, "memoria-de-santa-maria-madalena"],
  "07-25": [6, "festa-de-sao-tiago-apostolo"],
  "07-26": [8, "memoria-de-sao-joaquim-e-santana-pais-de-nossa-senhora", "santos-joaquim-e-ana-pais-da-bem-aventurada"],
  "07-29": [8, "memoria-dos-santos-marta-maria-e-lazaro", "memoria-de-santa-marta"],
  "08-10": [6, "festa-de-sao-lourenco-diacono-e-martir"],
  "08-22": [8, "memoria-de-nossa-senhora-rainha"],
  "08-23": [6, "festa-de-santa-rosa-de-lima-virgem"],
  "08-24": [6, "festa-de-sao-bartolomeu-apostolo"],
  "08-29": [8, "memoria-do-martirio-de-sao-joao-batista"],
  "09-08": [6, "festa-da-natividade-de-nossa-senhora"],
  "09-14": [4, "exaltacao-da-santa-cruz"],
  "09-15": [8, "memoria-de-nossa-senhora-das-dores"],
  "09-21": [6, "festa-de-sao-mateus-apostolo-e-evangelista"],
  "09-29": [6, "festa-de-sao-miguel-sao-gabriel-e-sao-rafael-arcanjos"],
  "10-02": [8, "memoria-dos-santos-anjos-da-guarda"],
  "10-07": [8, "memoria-de-nossa-senhora-do-rosario"],
  "10-12": [3, "solenidade-de-nossa-senhora-da-conceicao-aparecida"],
  "10-18": [6, "festa-de-sao-lucas-evangelista"],
  "10-28": [6, "festa-de-sao-simao-e-sao-judas-apostolos"],
  "11-02": [3, "finados", "solenidade-da-comemoracao-de-todos-fieis-defuntos-missa-i"],
  "11-09": [4, "festa-dedicacao-da-basilica-latrao"],
  "11-21": [8, "memoria-da-apresentacao-de-nossa-senhora"],
  "12-08": [3, "solenidade-imaculada-conceicao-de-nossa-senhora"],
  "12-12": [6, "festa-de-nossa-senhora-de-guadalupe"],
  "12-26": [6, "festa-de-santo-estevao-o-primeiro-martir"],
  "12-27": [6, "festa-de-sao-joao-apostolo-e-evangelista"],
  "12-28": [6, "festa-dos-santos-inocentes-martires"],
};

function santoral(ms: number, a: number, l: string, adv: number): Candidato | null {
  const mmdd = new Date(ms).toISOString().slice(5, 10);
  // Transferidas para o domingo no Brasil
  if (ms === domingoEmOuDepois(utc(a, 8, 15))) return { rank: 3, slugs: ["assuncao-de-nossa-senhora"] };
  if (ms === domingoEmOuDepois(utc(a, 11, 1))) return { rank: 3, slugs: ["solenidade-de-todos-os-santos"] };
  if (ms === domingoEmOuDepois(utc(a, 6, 29)))
    return {
      rank: 3,
      slugs: ["solenidade-de-sao-pedro-e-sao-paulo-apostolos"],
    };
  if (mmdd === "08-06")
    return {
      rank: 4,
      slugs: [`festa-da-transfiguracao-do-senhor-ano-${l}`, "festa-da-transfiguracao-do-senhor-ano-a-dia-semana"],
    };
  if (mmdd === "11-30")
    return {
      rank: 6,
      slugs: [ms >= adv ? "festa-de-santo-andre-apostolo-advento" : "festa-de-santo-andre-apostolo-comum"],
    };
  const f = FIXAS[mmdd];
  return f ? { rank: f[0], slugs: f.slice(1) as string[] } : null;
}

/** Slugs candidatos para o dia `iso` (aaaa-mm-dd), na ordem de preferência. */
export function candidatosDoDia(iso: string): string[] {
  const [a, m, d] = iso.split("-").map(Number);
  const ms = utc(a, m, d);
  const adv = advento1(a);
  const anoLit = ms >= adv ? a + 1 : a;
  const l = ["c", "a", "b"][anoLit % 3];
  const t = temporal(ms, a, l);
  const s = santoral(ms, a, l, adv);
  // Memórias não entram na Quaresma nem nos dias 17 a 24 de dezembro (féria privilegiada, rank 7).
  const ganha = s && s.rank < t.rank && !(s.rank === 8 && t.rank <= 7);
  return ganha ? [...s.slugs, ...t.slugs] : [...t.slugs, ...(s?.slugs ?? [])];
}
