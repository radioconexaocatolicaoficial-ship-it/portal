/** Tarifas de transporte público pesquisadas por cidade, e operadoras de cada região. */
export type OpcaoTransporte = {
  nome: string;
  tarifa: string;
  detalhe?: string;
  icone: "onibus" | "trem" | "barco" | "moto";
};
export type InfoTransporte = {
  opcoes: OpcaoTransporte[];
  pagamento: string;
  nota?: string;
  atualizado: string;
};

export const TRANSPORTE: Record<string, InfoTransporte> = {
  Santos: {
    opcoes: [
      { nome: "Ônibus municipal (Rodocat)", tarifa: "R$ 5,25", detalhe: "Dinheiro ou BR Card", icone: "onibus" },
      { nome: "VLT Linha 1 – Valongo↔Barreiros", tarifa: "R$ 5,60", detalhe: "BR Card", icone: "trem" },
      { nome: "VLT Linha 2 – Valongo↔Chico de Paulo", tarifa: "R$ 5,60", detalhe: "BR Card", icone: "trem" },
      { nome: "Integração ônibus + VLT (até 60 min)", tarifa: "R$ 6,00", detalhe: "Somente BR Card", icone: "trem" },
    ],
    pagamento: "Dinheiro, BR Card (Bilhete Único Metropolitano)",
    nota: "O segundo trecho do VLT (Conselheiro Nébias–Valongo) pode ter tarifa gratuita — confirme no momento do embarque.",
    atualizado: "jan/2026",
  },
  "São Vicente": {
    opcoes: [
      { nome: "Ônibus municipal (Sancetur)", tarifa: "R$ 4,95", icone: "onibus" },
    ],
    pagamento: "Dinheiro ou cartão transporte",
    atualizado: "jan/2025",
  },
  Cubatão: {
    opcoes: [
      { nome: "Ônibus municipal", tarifa: "~R$ 5,25", icone: "onibus" },
      { nome: "Intermunicipal EMTU (p/ Santos)", tarifa: "A partir de R$ 6,00", detalhe: "Varia pelo trecho", icone: "onibus" },
    ],
    pagamento: "Dinheiro ou Bilhete Único Metropolitano",
    atualizado: "jan/2026",
  },
  Guarujá: {
    opcoes: [
      { nome: "Ônibus municipal (Guatransporte)", tarifa: "R$ 5,30", icone: "onibus" },
      { nome: "Balsa Santos–Guarujá (pedestres)", tarifa: "~R$ 7,00", detalhe: "Embarque no cais do Paquetá (Santos)", icone: "barco" },
    ],
    pagamento: "Dinheiro ou cartão transporte",
    atualizado: "fev/2026",
  },
  "Praia Grande": {
    opcoes: [
      { nome: "Ônibus municipal (Via. Piracicabana)", tarifa: "R$ 5,25", icone: "onibus" },
    ],
    pagamento: "Dinheiro ou cartão transporte",
    atualizado: "fev/2025",
  },
  Itanhaém: {
    opcoes: [
      { nome: "Ônibus municipal", tarifa: "R$ 4,20 (dinheiro) / R$ 4,00 (cartão)", icone: "onibus" },
    ],
    pagamento: "Dinheiro ou cartão transporte",
    atualizado: "jan/2025",
  },
  Peruíbe: {
    opcoes: [
      { nome: "Ônibus municipal", tarifa: "~R$ 4,50", icone: "onibus" },
    ],
    pagamento: "Dinheiro ou cartão transporte",
    atualizado: "2025",
  },
  Bertioga: {
    opcoes: [
      { nome: "Ônibus municipal", tarifa: "~R$ 5,50", icone: "onibus" },
    ],
    pagamento: "Dinheiro ou cartão transporte",
    atualizado: "2025",
  },
  Mongaguá: {
    opcoes: [
      { nome: "Ônibus municipal", tarifa: "R$ 4,30", icone: "onibus" },
    ],
    pagamento: "Dinheiro ou cartão transporte",
    atualizado: "nov/2025",
  },
};

export const ICONE_TRANSPORTE: Record<OpcaoTransporte["icone"], string> = {
  onibus: "M4 16V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9M4 16h16M4 16v2.5M20 16v2.5M4 11h16M4 7h16M7 18.5h.01M17 18.5h.01",
  trem: "M6 3h12a2 2 0 0 1 2 2v12H4V5a2 2 0 0 1 2-2ZM4 11h16M4 7h16M7 17v3M17 17v3M7.5 14h.01M16.5 14h.01",
  barco: "M12 3v4M6 7h12l2 9H4L6 7ZM4 16h16M2 20h20",
  moto: "M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2.5M19 16v2.5M3.5 11h17M8 13.5h.01M16 13.5h.01",
};

export type Operadora = { nome: string; desc: string; site: string; sigla: string };

const SPTRANS: Operadora = { nome: "SPTrans", desc: "Ônibus da cidade de São Paulo", site: "https://www.sptrans.com.br/", sigla: "SP" };
const METRO: Operadora = { nome: "Metrô de São Paulo", desc: "Linhas, estações e situação", site: "https://www.metro.sp.gov.br/", sigla: "M" };
const CPTM: Operadora = { nome: "CPTM", desc: "Trens metropolitanos da Grande SP", site: "https://www.cptm.sp.gov.br/", sigla: "T" };
const EMTU: Operadora = { nome: "EMTU", desc: "Ônibus intermunicipais da Grande SP e da Baixada", site: "https://www.emtu.sp.gov.br/", sigla: "EM" };

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** Municípios da Grande São Paulo atendidos por Metrô, CPTM ou EMTU. */
const GRANDE_SP = new Set(
  [
    "São Paulo", "Guarulhos", "Osasco", "Santo André", "São Bernardo do Campo", "São Caetano do Sul", "Diadema", "Mauá", "Ribeirão Pires",
    "Rio Grande da Serra", "Itaquaquecetuba", "Mogi das Cruzes", "Suzano", "Ferraz de Vasconcelos", "Poá", "Arujá", "Carapicuíba", "Barueri",
    "Jandira", "Itapevi", "Santana de Parnaíba", "Cotia", "Taboão da Serra", "Embu das Artes", "Itapecerica da Serra", "Francisco Morato",
    "Franco da Rocha", "Caieiras", "Cajamar", "Mairiporã", "Biritiba-Mirim", "Guararema", "Salesópolis", "Santa Isabel",
  ].map(semAcento),
);

/** Tarifas (quando o portal tem) e operadoras para chegar de transporte público a uma igreja nesta cidade. */
export function transporteDaCidade(cidade: string | null) {
  if (!cidade) return { info: null, operadoras: [] as Operadora[] };
  const c = semAcento(cidade);
  const chave = Object.keys(TRANSPORTE).find((k) => semAcento(k) === c);
  const info = chave ? TRANSPORTE[chave] : null;
  const operadoras: Operadora[] = [];
  if (c === "sao paulo") operadoras.push(SPTRANS, METRO, CPTM, EMTU);
  else if (GRANDE_SP.has(c)) operadoras.push(CPTM, METRO, EMTU);
  else if (chave) operadoras.push(EMTU);
  return { info, operadoras, cidade: chave ?? cidade };
}
