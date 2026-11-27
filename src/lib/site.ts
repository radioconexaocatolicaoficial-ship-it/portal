export const SITE = {
  name: "conexão+",
  /** Nome completo, usado em títulos e na busca. */
  fullName: "conexão+ | Portal católico",
  domain: "conexaocatolica.com",
  slogan: "A sintonia de vida no ar",
  // Endereço oficial: NEXT_PUBLIC_SITE_URL (defina "https://conexaocatolica.com" quando o domínio
  // estiver conectado na Vercel); senão, o domínio de produção da Vercel.
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://conexaocatolica.com"),
  radioSite: "https://www.radioconexaocatolica.com.br",
  // E-mail divulgado na página de contato do site da rádio.
  email: "radioconexaocatolicaoficial@gmail.com",
  whatsapp: "https://wa.me/5511961605164",
  /** Loja virtual da rádio (site próprio, repositório "loja"). */
  loja: "https://loja.conexaocatolica.com",
  whatsappLabel: "(11) 96160-5164",
  // App novo (PWA, sem loja). O app antigo da Play Store fica só como menção discreta no rodapé.
  app: "/app",
  appAndroidAntigo: "https://play.google.com/store/apps/details?id=hoostcomv2.ogvopund",
  founded: "2013-12-05",
  social: {
    instagram: "https://www.instagram.com/radioconexaocatolicaoficial/",
    instagramLitoral: "https://www.instagram.com/radioconexaocatolicalitoral/",
    facebook: "https://www.facebook.com/radioconexaocatolicaofical",
    youtube: "https://www.youtube.com/@radioconexaocatolicaofical",
    tiktok: "https://www.tiktok.com/@radioconexaocatolica",
  },
};

export type StationSlug = "sao-paulo" | "litoral";

export type Station = {
  slug: StationSlug;
  name: string;
  /** Nome curto usado no seletor do player. */
  short: string;
  region: string;
  tagline: string;
  logo: string;
  href: string;
  color: string;
  /** Stream próprio. Se for null, a rádio retransmite o sinal de `relay`. */
  stream: string | null;
  nowPlayingApi: string | null;
  relay?: StationSlug;
  instagram: string;
};

export const STATIONS: Record<StationSlug, Station> = {
  "sao-paulo": {
    slug: "sao-paulo",
    name: "Rádio Conexão Católica São Paulo",
    short: "São Paulo",
    region: "Zona Leste de São Paulo",
    tagline: "Web rádio católica 24 horas, nascida na Diocese de São Miguel Paulista.",
    logo: "/brand/logo.png",
    href: "/radio/sao-paulo",
    color: "#123C9C",
    stream: "https://cast5.hoost.com.br:8195/stream",
    nowPlayingApi: "https://cast5.hoost.com.br/api/nowplaying/ogvopund",
    instagram: "https://www.instagram.com/radioconexaocatolicaoficial/",
  },
  litoral: {
    slug: "litoral",
    name: "Rádio Conexão Católica Baixada Santista",
    short: "Baixada Santista",
    region: "Baixada Santista",
    tagline: "Evangelizando na Baixada Santista. Afiliada à Rádio Conexão Católica.",
    logo: "/brand/litoral.png",
    href: "/radio/litoral",
    color: "#1E5FD8",
    // Quando o Litoral tiver sinal próprio, preencha stream e nowPlayingApi.
    // Enquanto isso, retransmite a programação de São Paulo.
    stream: null,
    nowPlayingApi: null,
    relay: "sao-paulo",
    instagram: "https://www.instagram.com/radioconexaocatolicalitoral/",
  },
};

export const STATION_LIST = [STATIONS["sao-paulo"], STATIONS.litoral];

export function streamOf(slug: StationSlug): string {
  const st = STATIONS[slug];
  return st.stream ?? STATIONS[st.relay ?? "sao-paulo"].stream!;
}

export function nowPlayingApiOf(slug: StationSlug): string | null {
  const st = STATIONS[slug];
  return st.nowPlayingApi ?? (st.relay ? STATIONS[st.relay].nowPlayingApi : null);
}

export const isRelay = (slug: StationSlug) => !STATIONS[slug].stream;

export type Program = { hora: string; nome: string; desc: string };

const SEG_SEX: Program[] = [
  { hora: "06:00", nome: "Manhã com Fé", desc: "Louvor, oração e palavra para começar o dia" },
  { hora: "08:00", nome: "Santa Missa pelas Almas", desc: "Com Padre PH, ao vivo" },
  { hora: "10:00", nome: "Terço das Crianças", desc: "Rezando juntos pela família" },
  { hora: "12:00", nome: "Ângelus", desc: "Oração do meio-dia com reflexão" },
  { hora: "15:00", nome: "Hora da Misericórdia", desc: "Coroa da Misericórdia Divina" },
  { hora: "18:00", nome: "Terço da Família", desc: "Rezando o terço ao entardecer" },
  { hora: "21:00", nome: "Noite de Louvor", desc: "Música católica e adoração" },
];
const SABADO: Program[] = [
  { hora: "09:00", nome: "Encontro de Oração", desc: "Formação e espiritualidade" },
  { hora: "11:00", nome: "Terço da Misericórdia", desc: "Oração comunitária ao vivo" },
  { hora: "15:00", nome: "Hora Santa", desc: "Adoração ao Santíssimo Sacramento" },
  { hora: "19:00", nome: "Louvor da Noite", desc: "Música e adoração ao entardecer" },
];
const DOMINGO: Program[] = [
  { hora: "08:00", nome: "Terço Matinal", desc: "Começando o domingo em oração" },
  { hora: "10:00", nome: "Missa Dominical", desc: "Santa Missa ao vivo" },
  { hora: "15:00", nome: "Hora da Misericórdia", desc: "Coroa da Misericórdia Divina" },
  { hora: "19:00", nome: "Domingo de Louvor", desc: "Especial de música e adoração" },
];

export const WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

/** 0 = domingo … 6 = sábado */
export function programsFor(day: number): Program[] {
  if (day === 0) return DOMINGO;
  if (day === 6) return SABADO;
  return SEG_SEX;
}

export const SCHEDULE_GROUPS = [
  { label: "Segunda a sexta", items: SEG_SEX },
  { label: "Sábado", items: SABADO },
  { label: "Domingo", items: DOMINGO },
];

export const MUSICAL: Program = {
  hora: "",
  nome: "Conexão Musical",
  desc: "Música católica e mensagens de fé, 24 horas",
};

/** Hora atual em São Paulo, independente do fuso de quem acessa. */
export function nowInSaoPaulo(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "0";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  const minutes = (Number(get("hour")) % 24) * 60 + Number(get("minute"));
  return { day, minutes };
}

const toMin = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));

/** Programa no ar: cada atração ocupa uma hora; fora disso a programação é musical. */
export function currentProgram(date = new Date()) {
  const { day, minutes } = nowInSaoPaulo(date);
  const list = programsFor(day);
  const live = list.find((p) => minutes >= toMin(p.hora) && minutes < toMin(p.hora) + 60);
  const next = list.find((p) => toMin(p.hora) > minutes) ?? null;
  return { program: live ?? MUSICAL, isSpecial: Boolean(live), next, day, minutes };
}

export function isProgramLive(p: Program, minutes: number) {
  return minutes >= toMin(p.hora) && minutes < toMin(p.hora) + 60;
}

export function isProgramPast(p: Program, minutes: number) {
  return minutes >= toMin(p.hora) + 60;
}

/** Faixa "ao vivo" de uma rádio, usada pelos botões de play. */
export const liveTrack = (station: StationSlug) => ({ kind: "live" as const, station });
