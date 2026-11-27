/**
 * Grava capítulos da Bíblia com as vozes do ElevenLabs (masculina e feminina) e atualiza public/biblia/voz/indice.json,
 * com o tempo de início de cada versículo (o app destaca o versículo enquanto a voz lê).
 *
 * Uso (a chave fica só no terminal, nunca em arquivo):
 *   PowerShell:
 *     $env:ELEVENLABS_API_KEY="sua-chave"; $env:VOZ_FEMININA_ID="id"; $env:VOZ_MASCULINA_ID="id"
 *     node scripts/voz-biblia.mts genesis-1 genesis-2 salmos-22 sao-joao-1
 * Opções: MODELO (padrão eleven_multilingual_v2), REFAZER=1 (grava de novo o que já existe),
 *         SO=feminina ou SO=masculina (grava só uma das vozes).
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const CHAVE = process.env.ELEVENLABS_API_KEY;
if (!CHAVE) {
  console.error("Defina ELEVENLABS_API_KEY no terminal antes de rodar.");
  process.exit(1);
}
const VOZES = { feminina: process.env.VOZ_FEMININA_ID, masculina: process.env.VOZ_MASCULINA_ID } as const;
const PEDIDOS = process.argv.slice(2);
if (!PEDIDOS.length) {
  console.error("Diga os capítulos, por exemplo: node scripts/voz-biblia.mts genesis-2 salmos-22");
  process.exit(1);
}
const RAIZ = join(import.meta.dirname, "..", "public", "biblia");
const PASTA = join(RAIZ, "voz");
const INDICE = join(PASTA, "indice.json");
const MODELO = process.env.MODELO ?? "eleven_multilingual_v2";
const AJUSTES = { stability: 0.75, similarity_boost: 0.85, style: 0, use_speaker_boost: true };

type Gravacao = { url: string; ate: number; versos: [number, number][] };
const indice = JSON.parse(readFileSync(INDICE, "utf8")) as { capitulos: Record<string, Partial<Record<"feminina" | "masculina", Gravacao>>> };
const LIVROS = JSON.parse(readFileSync(join(import.meta.dirname, "..", "src", "lib", "biblia-livros.json"), "utf8")) as { slug: string; nome: string }[];

// Texto falado como nas amostras: nome do livro e capítulo, depois cada versículo com o número
const limpar = (t: string) => t.replace(/­/g, "").replace(/[“”"]/g, "").replace(/\s+/g, " ").trim();

for (const pedido of PEDIDOS) {
  const m = pedido.match(/^(.+)-(\d+)$/);
  const livro = m && LIVROS.find((l) => l.slug === m[1]);
  if (!m || !livro) {
    console.error(`Capítulo desconhecido: ${pedido}`);
    continue;
  }
  const cap = Number(m[2]);
  const json = JSON.parse(readFileSync(join(RAIZ, `${livro.slug}.json`), "utf8")) as { capitulos: [number, string][][] };
  const versos = json.capitulos[cap - 1];
  if (!versos) {
    console.error(`${livro.nome} não tem o capítulo ${cap}.`);
    continue;
  }
  let texto = `${livro.nome}, capítulo ${cap}.\n\n`;
  const inicios: [number, number][] = [];
  for (const [n, t] of versos) {
    inicios.push([n, texto.length]);
    texto += `${n === 1 ? "" : `${n}. `}${limpar(t)}\n`;
  }

  for (const genero of ["feminina", "masculina"] as const) {
    if (process.env.SO && process.env.SO !== genero) continue;
    const voz = VOZES[genero];
    if (!voz) {
      console.warn(`Sem VOZ_${genero.toUpperCase()}_ID: pulando a voz ${genero}.`);
      continue;
    }
    const arquivo = `${livro.slug}-${cap}-${genero}.mp3`;
    if (existsSync(join(PASTA, arquivo)) && !process.env.REFAZER) {
      console.log(`já existe: ${arquivo}`);
      continue;
    }
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voz}/with-timestamps?output_format=mp3_44100_96`, {
      method: "POST",
      headers: { "xi-api-key": CHAVE, "Content-Type": "application/json" },
      body: JSON.stringify({ text: texto, model_id: MODELO, language_code: "pt", voice_settings: AJUSTES }),
    });
    if (!r.ok) throw new Error(`Falhou ${arquivo} (${r.status}): ${(await r.text()).slice(0, 200)}`);
    const { audio_base64, alignment } = (await r.json()) as { audio_base64: string; alignment: { character_start_times_seconds: number[] } };
    writeFileSync(join(PASTA, arquivo), Buffer.from(audio_base64, "base64"));
    const tempos = alignment.character_start_times_seconds;
    const g: Gravacao = {
      url: `/biblia/voz/${arquivo}`,
      ate: versos[versos.length - 1][0],
      versos: inicios.map(([n, c]) => [n, n === 1 ? 0 : Math.round((tempos[c] ?? 0) * 100) / 100]),
    };
    (indice.capitulos[`${livro.slug}-${cap}`] ??= {})[genero] = g;
    writeFileSync(INDICE, JSON.stringify(indice, null, 2) + "\n");
    console.log(`gravado: ${arquivo}`);
  }
}
console.log(`Pronto: ${Object.keys(indice.capitulos).length} capítulos com voz gravada.`);
