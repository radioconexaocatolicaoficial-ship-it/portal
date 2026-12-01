import type { NextConfig } from "next";

// Versão de cada publicação: troca o cache do service worker (/sw.js) a cada build.
const VERSAO_SITE = new Date().toISOString().replace(/\D/g, "").slice(0, 12);

const nextConfig: NextConfig = {
  env: { VERSAO_SITE },
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  // Build mais leve em memória: a hospedagem compartilhada da Hostinger encerra o build sem mensagem quando falta memória.
  experimental: { cpus: 2, webpackMemoryOptimizations: true },
  // O Tailwind é processado pelo postcss.config.mjs (padrão do Next.js), sem regra especial do Turbopack.
  async redirects() {
    return [
      // Uma versão só do site: https://conexaocatolica.com (o http já vai para https na hospedagem).
      { source: "/:caminho*", has: [{ type: "host", value: "www.conexaocatolica.com" }], destination: "https://conexaocatolica.com/:caminho*", permanent: true },
      // Endereços fáceis de lembrar, sempre para páginas que já existem (sem páginas novas por palavra-chave)
      { source: "/espaco-do-musico", destination: "/musicos", permanent: true },
      { source: "/liturgia/evangelho-do-dia", destination: "/liturgia#evangelho", permanent: true },
      { source: "/liturgia/salmo-do-dia", destination: "/liturgia#salmo", permanent: true },
      { source: "/noticias/vaticano", destination: "/noticias/igreja", permanent: true },
      { source: "/loja/camisetas", destination: "https://loja.conexaocatolica.com/categoria/vestuario", permanent: false },
      { source: "/loja/:categoria(tercos|livros|vestuario|acessorios)", destination: "https://loja.conexaocatolica.com/categoria/:categoria", permanent: false },
      { source: "/diocese-de-santos", destination: "/baixada-santista", permanent: true },
      // A rádio do litoral está fora do ar: a página leva à rádio principal (temporário, para quando voltar)
      { source: "/radio/litoral", destination: "/radio", permanent: false },
      // Conexão São Paulo ganhou endereço próprio; links antigos e o Google seguem para o novo (permanente).
      { source: "/noticias/sao-paulo", destination: "/conexaosaopaulo", permanent: true },
      { source: "/noticias/litoral", destination: "/conexaonoticias#conexao-litoral", permanent: true },
      { source: "/conexaosantos", destination: "/conexaonoticias#conexao-litoral", permanent: true },
      // Espaço do Músico em /musicos (as páginas de cada música continuam em /musicas/<nome>, junto dos dados)
      { source: "/musicas", destination: "/musicos", permanent: true },
      // A Liturgia diária virou o Espaço Litúrgico, em /liturgia (leituras, oração do dia, santo e homilia)
      { source: "/espaco-liturgico", destination: "/liturgia", permanent: true },
      // Aba Espaço do Músico da Formação: a grafia com acento leva ao endereço sem acento
      { source: "/forma%C3%A7%C3%A3omusicos", destination: "/formacaomusicos", permanent: true },
      // Toda entrada da Bíblia no portal vai para o app da Bíblia (ler, ouvir, Catecismo, documentos)
      { source: "/biblia", destination: "/biblia/app", permanent: false },
      { source: "/bibliacatolica", destination: "/biblia/app", permanent: false },
      // A loja virtual virou um site próprio
      { source: "/loja", destination: "https://loja.conexaocatolica.com", permanent: false },
      { source: "/admin/loja", destination: "https://loja.conexaocatolica.com/admin", permanent: false },
    ];
  },
  // App (PWA) do modelo em /app: página estática em public/app, com os dados do portal via /api/app.
  async rewrites() {
    return [
      { source: "/app", destination: "/app/index.html" },
      { source: "/app/", destination: "/app/index.html" },
      // Missas na Catedral de Santos: a página da Diocese de Santos, que abre na seção de missas, com endereço próprio
      { source: "/missassantos", destination: "/baixada-santista" },
    ];
  },
  async headers() {
    return [
      {
        // Proteções em todas as páginas. Sem "includeSubDomains" no HSTS para não afetar outros subdomínios.
        // A política de permissões só libera o que o portal usa (localização para clima e trânsito, tela cheia,
        // tela acesa do terço, área de transferência e compartilhar), libera o microfone só para o gravador de recados
        // do servidor da rádio (HoostCast, no app) e bloqueia câmera e pagamentos.
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
          {
            key: "Permissions-Policy",
            value: 'camera=(), microphone=(self "https://cast5.hoost.com.br"), payment=(), usb=(), browsing-topics=(), geolocation=(self), fullscreen=(self), screen-wake-lock=(self)',
          },
        ],
      },
      {
        // Arquivos do app (estilo, código, guia) e vozes do terço: o celular sempre confere se há versão nova
        // (sem isso guardava 7 dias e o app mostrava a tela nova com o estilo antigo).
        source: "/app/:arquivo*",
        headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }],
      },
      { source: "/terco/voz/:arquivo*", headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }] },
      { source: "/biblia/voz/:arquivo*", headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }] },
      {
        // O site da rádio (radio.conexaocatolica.com) usa os mesmos cards do topo e lê estas APIs públicas, só de leitura.
        source: "/api/:rota(local|cidade|transporte|transito|liturgia|fluxo|aeroportos|rodoviarias)",
        headers: [
          { key: "Access-Control-Allow-Origin", value: process.env.CORS_RADIO ?? "https://radio.conexaocatolica.com" },
          { key: "Access-Control-Allow-Methods", value: "GET" },
          { key: "Vary", value: "Origin" },
        ],
      },
      // Programação da rádio (só leitura): lida também pelos apps separados da Bíblia e do Terço
      { source: "/api/programacao", headers: [{ key: "Access-Control-Allow-Origin", value: "*" }, { key: "Access-Control-Allow-Methods", value: "GET" }] },
    ];
  },
};

export default nextConfig;
