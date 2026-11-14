/** Em que pacote (00–ff) de public/musicas/p/ fica a música. Igual ao de scripts/importar-musicas.mjs. */
export function pacoteDe(slug: string) {
  let h = 5381;
  for (let i = 0; i < slug.length; i++) h = ((h * 33) ^ slug.charCodeAt(i)) >>> 0;
  return (h % 256).toString(16).padStart(2, "0");
}
