/**
 * Endereço de cada editoria de notícias. São Paulo tem página própria em /conexaosaopaulo
 * (o antigo /noticias/sao-paulo redireciona para lá, ver next.config.ts).
 */
export const ROTA_CONEXAO_SP = "/conexaosaopaulo";

export const editoriaHref = (slug: string) => (slug === "sao-paulo" ? ROTA_CONEXAO_SP : `/noticias/${slug}`);
