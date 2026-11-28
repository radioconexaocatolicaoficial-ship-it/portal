/**
 * Endereço de cada editoria de notícias. São Paulo tem página própria em /conexaosaopaulo e Santos é a seção Conexão Litoral de /conexaonoticias
 * (os antigos /noticias/sao-paulo e /noticias/litoral redirecionam para lá, ver next.config.ts).
 */
export const ROTA_CONEXAO_SP = "/conexaosaopaulo";

export const ROTA_CONEXAO_SANTOS = "/conexaonoticias#conexao-litoral";

export const editoriaHref = (slug: string) =>
  slug === "sao-paulo" ? ROTA_CONEXAO_SP : slug === "litoral" ? ROTA_CONEXAO_SANTOS : `/noticias/${slug}`;
