/**
 * "Trilha da capela": música de meditação gerada ao vivo no aparelho (Web Audio), sem arquivo e sem direitos autorais.
 * Acordes longos de órgão suave com eco de igreja, um bordão grave e notas de harpa soltas.
 * A harmonia muda com os mistérios: Gozosos (luz), Luminosos (claridade), Dolorosos (recolhimento),
 * Gloriosos (elevação) e Misericórdia (súplica).
 */

type Modo = { tonica: number; escala: number[]; graus: number[][] };

// Escalas em semitons a partir da tônica (MIDI). Cada grau é um acorde (índices na escala).
const MODOS: Record<string, Modo> = {
  gozosos: { tonica: 50, escala: [0, 2, 4, 5, 7, 9, 11], graus: [[0, 2, 4], [3, 5, 0], [5, 0, 2], [4, 6, 1]] }, // Ré maior
  luminosos: { tonica: 52, escala: [0, 2, 4, 5, 7, 9, 10], graus: [[0, 2, 4], [6, 1, 3], [3, 5, 0], [0, 2, 4]] }, // Mi mixolídio
  dolorosos: { tonica: 45, escala: [0, 2, 3, 5, 7, 8, 10], graus: [[0, 2, 4], [5, 0, 2], [3, 5, 0], [4, 6, 1]] }, // Lá menor
  gloriosos: { tonica: 48, escala: [0, 2, 4, 6, 7, 9, 11], graus: [[0, 2, 4], [1, 3, 5], [4, 6, 1], [0, 2, 4]] }, // Dó lídio
  misericordia: { tonica: 50, escala: [0, 2, 3, 5, 7, 9, 10], graus: [[0, 2, 4], [3, 5, 0], [6, 1, 3], [0, 2, 4]] }, // Ré dórico
};

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export class Capela {
  private ctx: AudioContext;
  private saida: GainNode;
  private eco: ConvolverNode;
  private seco: GainNode;
  private molhado: GainNode;
  private modo: Modo = MODOS.gozosos;
  private passo = 0;
  private timers: number[] = [];
  private ligada = false;

  constructor(ctx: AudioContext, destino: AudioNode) {
    this.ctx = ctx;
    this.saida = ctx.createGain();
    this.saida.gain.value = 0;
    this.seco = ctx.createGain();
    this.seco.gain.value = 0.55;
    this.molhado = ctx.createGain();
    this.molhado.gain.value = 0.85;
    this.eco = ctx.createConvolver();
    this.eco.buffer = this.respostaDeIgreja(5.5);
    this.seco.connect(this.saida);
    this.eco.connect(this.molhado).connect(this.saida);
    this.saida.connect(destino);
  }

  /** Eco de nave de igreja: ruído que se apaga devagar (gerado, sem arquivo). */
  private respostaDeIgreja(segundos: number) {
    const taxa = this.ctx.sampleRate;
    const n = Math.floor(taxa * segundos);
    const buf = this.ctx.createBuffer(2, n, taxa);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / n) ** 3.2;
    }
    return buf;
  }

  private entrada() {
    const g = this.ctx.createGain();
    g.connect(this.seco);
    g.connect(this.eco);
    return g;
  }

  /** Uma nota de órgão suave: dois osciladores levemente desafinados, filtro e entrada/saída lentas. */
  private orgao(midi: number, inicio: number, dur: number, vol: number) {
    const t = this.ctx;
    const env = t.createGain();
    const filtro = t.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = 900 + Math.random() * 500;
    filtro.Q.value = 0.4;
    env.gain.setValueAtTime(0, inicio);
    env.gain.linearRampToValueAtTime(vol, inicio + 2.8);
    env.gain.setValueAtTime(vol, inicio + dur - 3.2);
    env.gain.linearRampToValueAtTime(0, inicio + dur + 1.5);
    filtro.connect(env).connect(this.entrada());
    for (const [tipo, desafino, ganho] of [
      ["sine", -4, 0.7],
      ["triangle", 5, 0.35],
    ] as const) {
      const o = t.createOscillator();
      const g = t.createGain();
      o.type = tipo;
      o.frequency.value = hz(midi);
      o.detune.value = desafino;
      g.gain.value = ganho;
      o.connect(g).connect(filtro);
      o.start(inicio);
      o.stop(inicio + dur + 2);
    }
  }

  /** Nota de harpa: ataque rápido e som que se apaga em poucos segundos. */
  private harpa(midi: number, inicio: number, vol: number) {
    const t = this.ctx;
    const o = t.createOscillator();
    const o2 = t.createOscillator();
    const env = t.createGain();
    o.type = "sine";
    o2.type = "sine";
    o.frequency.value = hz(midi);
    o2.frequency.value = hz(midi) * 2.01;
    const g2 = t.createGain();
    g2.gain.value = 0.18;
    env.gain.setValueAtTime(0, inicio);
    env.gain.linearRampToValueAtTime(vol, inicio + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, inicio + 3.6);
    o.connect(env);
    o2.connect(g2).connect(env);
    env.connect(this.entrada());
    o.start(inicio);
    o2.start(inicio);
    o.stop(inicio + 3.8);
    o2.stop(inicio + 3.8);
  }

  private nota(grau: number, oitava = 0) {
    const e = this.modo.escala;
    return this.modo.tonica + e[((grau % e.length) + e.length) % e.length] + 12 * (oitava + Math.floor(grau / e.length));
  }

  /** Toca o próximo acorde (cerca de 9 s) e agenda o seguinte; entre eles, notas de harpa soltas. */
  private acorde = () => {
    if (!this.ligada) return;
    const agora = this.ctx.currentTime + 0.05;
    const dur = 9;
    const graus = this.modo.graus[this.passo % this.modo.graus.length];
    this.passo++;
    this.orgao(this.modo.tonica - 12, agora, dur, 0.05); // bordão grave
    graus.forEach((g, k) => this.orgao(this.nota(g, 0), agora + k * 0.25, dur, 0.035));
    this.orgao(this.nota(graus[0], 1), agora + 0.8, dur - 1, 0.018);
    // Harpa: 2 a 4 notas do acorde, em pontos soltos do compasso
    const quantas = 2 + Math.floor(Math.random() * 3);
    for (let k = 0; k < quantas; k++) {
      const g = graus[Math.floor(Math.random() * graus.length)] + (Math.random() < 0.4 ? 7 : 0);
      this.harpa(this.nota(g, 1), agora + 1.5 + Math.random() * (dur - 3), 0.05 + Math.random() * 0.03);
    }
    this.timers.push(window.setTimeout(this.acorde, (dur - 1.2) * 1000));
  };

  /** Troca a harmonia (mistérios); vale a partir do próximo acorde. */
  mudarModo(chave: string) {
    const m = MODOS[chave];
    if (m && m !== this.modo) {
      this.modo = m;
      this.passo = 0;
    }
  }

  ligar(volume = 1) {
    if (this.ligada) return;
    this.ligada = true;
    const t = this.ctx.currentTime;
    this.saida.gain.cancelScheduledValues(t);
    this.saida.gain.setValueAtTime(this.saida.gain.value, t);
    this.saida.gain.linearRampToValueAtTime(volume, t + 2);
    this.acorde();
  }

  desligar() {
    this.ligada = false;
    this.timers.forEach((x) => clearTimeout(x));
    this.timers = [];
    const t = this.ctx.currentTime;
    this.saida.gain.cancelScheduledValues(t);
    this.saida.gain.setValueAtTime(this.saida.gain.value, t);
    this.saida.gain.linearRampToValueAtTime(0, t + 1.5);
  }
}
