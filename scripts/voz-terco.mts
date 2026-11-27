/**
 * Gera as orações do terço com a voz "Ana Alice" do ElevenLabs e atualiza public/terco/voz/indice.json.
 * O terço toca as gravações; o que ainda não foi gravado usa a voz do aparelho.
 *
 * Uso (a chave fica só no terminal, nunca em arquivo):
 *   PowerShell:  $env:ELEVENLABS_API_KEY="sua-chave"; node scripts/voz-terco.mts
 * Opções: VOZ_NOME (padrão "Ana Alice"), VOZ_ID (pula a busca), MODELO (padrão eleven_multilingual_v2),
 *         REFAZER=1 (grava de novo o que já existe).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { MISTERIOS, ORACAO } from "../src/components/formacao/devocionario/oracoes.ts";

const CHAVE = process.env.ELEVENLABS_API_KEY;
if (!CHAVE && !process.env.SIMULAR) {
  console.error("Defina ELEVENLABS_API_KEY no terminal antes de rodar (ou SIMULAR=1 para só contar os caracteres).");
  process.exit(1);
}
const PASTA = join(import.meta.dirname, "..", "public", "terco", "voz");
const INDICE = join(PASTA, "indice.json");
const MODELO = process.env.MODELO ?? "eleven_multilingual_v2";
// Mesmos ajustes das amostras aprovadas (estabilidade 0,8 e semelhança 0,86)
const AJUSTES = { stability: 0.8, similarity_boost: 0.86, style: 0, use_speaker_boost: true };

async function idDaVoz() {
  if (process.env.VOZ_ID) return process.env.VOZ_ID;
  const nome = (process.env.VOZ_NOME ?? "Ana Alice").toLowerCase();
  const r = await fetch("https://api.elevenlabs.io/v1/voices", { headers: { "xi-api-key": CHAVE! } });
  if (!r.ok) throw new Error(`Não consegui listar as vozes (${r.status}).`);
  const { voices } = (await r.json()) as { voices: { voice_id: string; name: string }[] };
  const v = voices.find((x) => x.name.toLowerCase().includes(nome));
  if (!v) throw new Error(`A voz "${nome}" não está na sua conta. Adicione-a na biblioteca do ElevenLabs ou use VOZ_ID.`);
  console.log(`Voz: ${v.name} (${v.voice_id})`);
  return v.voice_id;
}

/** Texto para falar: sem V./R. e sem as referências bíblicas entre parênteses. */
const limpar = (t: string) => t.replace(/^[VR]\. /gm, "").replace(/\s*\([^)]*\)/g, "").replace(/\n+/g, " ").trim();
const primeiraLinha = (t: string) => t.split("\n")[0];

type Item = { id: string; parte: "inteira" | "puxa"; arquivo: string; texto: string };
const itens: Item[] = [];
const add = (id: string, parte: Item["parte"], arquivo: string, texto: string) => itens.push({ id, parte, arquivo, texto: limpar(texto) });

// Orações (as de dois coros também só com a parte de quem puxa, para o "Rezar em dupla")
const DOIS_COROS = new Set(["ave-maria", "pai-nosso", "gloria", "dolorosa-paixao"]);
for (const o of Object.values(ORACAO)) {
  if (o.id === "ave-maria" || o.id === "pai-nosso") continue; // já gravadas a partir das amostras aprovadas
  add(o.id, "inteira", `${o.id}-1.mp3`, o.texto);
  if (DOIS_COROS.has(o.id)) add(o.id, "puxa", `${o.id}-1-puxa.mp3`, primeiraLinha(o.texto));
}
// Mais duas Ave-Marias, para alternar ao longo das dezenas
for (const n of [3, 4]) {
  add("ave-maria", "inteira", `ave-maria-${n}.mp3`, ORACAO.aveMaria.texto);
  add("ave-maria", "puxa", `ave-maria-${n}-puxa.mp3`, primeiraLinha(ORACAO.aveMaria.texto));
}
// Os 20 mistérios: anúncio e meditação
const ORD = ["Primeiro", "Segundo", "Terceiro", "Quarto", "Quinto"];
for (const c of MISTERIOS) {
  c.misterios.forEach((m, k) => {
    const nome = c.nome.toLowerCase().replace(/s$/, "");
    add(`misterio-${c.id}-${k + 1}`, "inteira", `misterio-${c.id}-${k + 1}.mp3`, `${ORD[k]} mistério ${nome}: ${m.titulo}. ${m.meditacao}`);
  });
}

async function gravar(voz: string, it: Item) {
  const destino = join(PASTA, it.arquivo);
  if (existsSync(destino) && !process.env.REFAZER) return false;
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voz}?output_format=mp3_44100_96`, {
    method: "POST",
    headers: { "xi-api-key": CHAVE!, "Content-Type": "application/json" },
    body: JSON.stringify({ text: it.texto, model_id: MODELO, language_code: "pt", voice_settings: AJUSTES }),
  });
  if (!r.ok) throw new Error(`Falhou "${it.arquivo}" (${r.status}): ${(await r.text()).slice(0, 200)}`);
  writeFileSync(destino, Buffer.from(await r.arrayBuffer()));
  return true;
}

// SIMULAR=1: lista o que falta gravar e quantos caracteres o ElevenLabs vai cobrar, sem gravar nada
if (process.env.SIMULAR) {
  const faltam = itens.filter((it) => !existsSync(join(PASTA, it.arquivo)) || process.env.REFAZER);
  for (const it of faltam) console.log(`${it.arquivo}  (${it.texto.length} caracteres)`);
  console.log(`
${faltam.length} gravações, ${faltam.reduce((n, it) => n + it.texto.length, 0)} caracteres no total.`);
  process.exit(0);
}

mkdirSync(PASTA, { recursive: true });
const voz = await idDaVoz();
const indice = JSON.parse(readFileSync(INDICE, "utf8")) as { voz: string; oracoes: Record<string, { inteira?: string[]; puxa?: string[] }> };
let novas = 0;
for (const it of itens) {
  if (await gravar(voz, it)) {
    novas++;
    console.log(`gravada: ${it.arquivo}`);
  }
  const url = `/terco/voz/${it.arquivo}`;
  const o = (indice.oracoes[it.id] ??= {});
  const lista = (o[it.parte] ??= []);
  if (!lista.includes(url)) lista.push(url);
}
writeFileSync(INDICE, JSON.stringify(indice, null, 2) + "\n");
console.log(`Pronto: ${novas} gravações novas; índice com ${Object.keys(indice.oracoes).length} orações.`);
