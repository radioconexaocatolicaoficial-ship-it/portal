// Gera public/biblia/*.json a partir do repositório fidalgobr/bibliaAveMariaJSON.
// Uso: node scripts/gerar-biblia.mjs
// Saída: livros.json (índice) + um arquivo por livro, para o leitor baixar só o livro aberto.
import { mkdir, writeFile } from "node:fs/promises";

const SRC = "https://raw.githubusercontent.com/fidalgobr/bibliaAveMariaJSON/main/bibliaAveMaria.json";

const ABREV = {
  "Gênesis": "Gn", "Êxodo": "Ex", "Levítico": "Lv", "Números": "Nm", "Deuteronômio": "Dt", "Josué": "Js", "Juízes": "Jz",
  "Rute": "Rt", "I Samuel": "1Sm", "II Samuel": "2Sm", "I Reis": "1Rs", "II Reis": "2Rs", "I Crônicas": "1Cr",
  "II Crônicas": "2Cr", "Esdras": "Esd", "Neemias": "Ne", "Tobias": "Tb", "Judite": "Jt", "Ester": "Est", "Jó": "Jó",
  "Salmos": "Sl", "I Macabeus": "1Mc", "II Macabeus": "2Mc", "Provérbios": "Pr", "Eclesiastes": "Ecl",
  "Cântico dos Cânticos": "Ct", "Sabedoria": "Sb", "Eclesiástico": "Eclo", "Isaías": "Is", "Jeremias": "Jr",
  "Lamentações": "Lm", "Baruc": "Br", "Ezequiel": "Ez", "Daniel": "Dn", "Oséias": "Os", "Joel": "Jl", "Amós": "Am",
  "Abdias": "Ab", "Jonas": "Jn", "Miquéias": "Mq", "Naum": "Na", "Habacuc": "Hab", "Sofonias": "Sf", "Ageu": "Ag",
  "Zacarias": "Zc", "Malaquias": "Ml", "São Mateus": "Mt", "São Marcos": "Mc", "São Lucas": "Lc", "São João": "Jo",
  "Atos dos Apóstolos": "At", "Romanos": "Rm", "I Coríntios": "1Cor", "II Coríntios": "2Cor", "Gálatas": "Gl",
  "Efésios": "Ef", "Filipenses": "Fl", "Colossenses": "Cl", "I Tessalonicenses": "1Ts", "II Tessalonicenses": "2Ts",
  "I Timóteo": "1Tm", "II Timóteo": "2Tm", "Tito": "Tt", "Filêmon": "Fm", "Hebreus": "Hb", "São Tiago": "Tg",
  "I São Pedro": "1Pd", "II São Pedro": "2Pd", "I São João": "1Jo", "II São João": "2Jo", "III São João": "3Jo",
  "São Judas": "Jd", "Apocalipse": "Ap",
};

const slugify = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const data = await (await fetch(SRC)).json();
await mkdir("public/biblia", { recursive: true });

const index = [];
for (const [testamento, livros] of [["AT", data.antigoTestamento], ["NT", data.novoTestamento]]) {
  for (const livro of livros) {
    const slug = slugify(livro.nome);
    const capitulos = livro.capitulos.map((c) =>
      // Remove os asteriscos de notas de rodapé (as notas não vêm no arquivo).
      c.versiculos.map((v) => [v.versiculo, v.texto.replace(/\s*\*/g, "").replace(/\s+/g, " ").trim()]),
    );
    await writeFile(`public/biblia/${slug}.json`, JSON.stringify({ nome: livro.nome, capitulos }));
    index.push({ slug, nome: livro.nome, abrev: ABREV[livro.nome] ?? livro.nome.slice(0, 3), testamento, capitulos: capitulos.length });
  }
}
await writeFile("public/biblia/livros.json", JSON.stringify(index));
await writeFile("src/lib/biblia-livros.json", JSON.stringify(index));
console.log(`${index.length} livros gerados`);
