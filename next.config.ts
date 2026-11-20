import type { NextConfig } from "next";

// Versão de cada publicação: troca o cache do service worker (/sw.js) a cada build.
const VERSAO_SITE = new Date().toISOString().replace(/\D/g, "").slice(0, 12);

const nextConfig: NextConfig = {
  env: { VERSAO_SITE },
  cacheComponents: true,
  partialPrefetching: true,
  // Build mais leve em memória: a hospedagem compartilhada da Hostinger encerra o build sem mensagem quando falta memória.
  experimental: { cpus: 2, webpackMemoryOptimizations: true },
  // O Tailwind é processado pelo postcss.config.mjs (padrão do Next.js), sem regra especial do Turbopack.
  async redirects() {
    return [{ source: "/diocese-de-santos", destination: "/baixada-santista", permanent: false }];
  },
  // App (PWA) do modelo em /app: página estática em public/app, com os dados do portal via /api/app.
  async rewrites() {
    return [
      { source: "/app", destination: "/app/index.html" },
      { source: "/app/", destination: "/app/index.html" },
    ];
  },
  async headers() {
    return [
      {
        // O site da rádio (radio.conexaocatolica.com) usa os mesmos cards do topo e lê estas APIs públicas, só de leitura.
        source: "/api/:rota(local|cidade|transporte|transito|liturgia|fluxo|aeroportos|rodoviarias)",
        headers: [
          { key: "Access-Control-Allow-Origin", value: process.env.CORS_RADIO ?? "https://radio.conexaocatolica.com" },
          { key: "Access-Control-Allow-Methods", value: "GET" },
          { key: "Vary", value: "Origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
