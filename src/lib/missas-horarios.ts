/**
 * Lê os horários de missa escritos à mão pelas paróquias ("Terça e Sexta-Feira: 19h", "Domingo: 8h, 10h e 19h")
 * e devolve dia da semana e hora, para a busca por dia e horário.
 */
export type HorarioMissa = {
  dia: number;
  min: number;
  nota?: string;
  local?: string;
  mensal?: boolean;
};

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const DIA_POR_PREFIXO: Record<string, number> = {
  dom: 0,
  seg: 1,
  ter: 2,
  qua: 3,
  qui: 4,
  sex: 5,
  sab: 6,
};
const NAO_E_MISSA = /laudes|terco|adora|confiss|secretaria|atendimento|facebook|instagram|celebracao da palavra|hora santa|batismo|catequese|whats|telefone/;
const HORA = /(\d{1,2})\s*h\s*(\d{2})?/g;

function diasDe(texto: string): number[] {
  const t = semAcento(texto);
  if (/diariamente|todos os dias/.test(t)) return [0, 1, 2, 3, 4, 5, 6];
  const achados = [...t.matchAll(/\b(dom|seg|ter|qua|qui|sex|sab)[a-z]*/g)].map((m) => ({
    dia: DIA_POR_PREFIXO[m[1]],
    fim: m.index! + m[0].length,
    ini: m.index!,
  }));
  const dias = new Set<number>();
  achados.forEach((a, i) => {
    dias.add(a.dia);
    const prox = achados[i + 1];
    // "Segunda a Sexta" é intervalo
    if (prox && /^\s*(a|ate)\s*$/.test(t.slice(a.fim, prox.ini).replace(/-feira/g, ""))) {
      for (let d = a.dia; d !== prox.dia; d = (d + 1) % 7) dias.add(d);
    }
  });
  return [...dias];
}

export function lerHorarios(linhas: string[]): HorarioMissa[] {
  const saida: HorarioMissa[] = [];
  let local: string | undefined;
  for (const bruta of linhas) {
    const linha = bruta.replace(/\s+/g, " ").trim();
    const norm = semAcento(linha);
    if (!linha || NAO_E_MISSA.test(semAcento(linha.replace(/\([^)]*\)/g, "")))) continue;
    const temHora = /\d{1,2}\s*h/.test(norm);
    if (!temHora) {
      if (linha.endsWith(":")) {
        const nome = linha
          .replace(/:$/, "")
          .replace(/,?\s*hor[áa]rios? de missas?/i, "")
          .trim();
        local = /^matriz$/i.test(nome) ? "Matriz" : nome.length > 2 && !/^par[óo]quia/i.test(nome) ? nome : undefined;
      }
      continue;
    }
    const dois = linha.indexOf(":");
    if (dois < 0) continue;
    const esquerda = linha.slice(0, dois);
    let direita = linha.slice(dois + 1);
    const dias = diasDe(esquerda);
    if (!dias.length) continue;
    const notaDia = esquerda.match(/\(([^)]*)\)/)?.[1]?.trim();
    const mensal = /primeir|1[ªºa]/i.test(esquerda);
    // Tira o que vem entre parênteses com hora (ex.: "Terço: 7h15"); parênteses sem hora viram observação.
    direita = direita.replace(/\([^)]*\d\s*h[^)]*\)/gi, "");
    const partes = direita.split(/,|\be\b/);
    for (const parte of partes) {
      const nota = parte.match(/\(([^)]*)\)/)?.[1]?.trim() ?? notaDia;
      for (const m of parte.matchAll(HORA)) {
        const h = Number(m[1]);
        const min = Number(m[2] ?? 0);
        if (h > 23 || min > 59) continue;
        for (const dia of dias)
          saida.push({
            dia,
            min: h * 60 + min,
            ...(nota ? { nota } : {}),
            ...(local ? { local } : {}),
            ...(mensal ? { mensal } : {}),
          });
      }
    }
  }
  return saida.sort((a, b) => a.dia - b.dia || a.min - b.min);
}

export const horaTexto = (min: number) => `${Math.floor(min / 60)}h${min % 60 ? String(min % 60).padStart(2, "0") : ""}`;
export const NOMES_DIA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
