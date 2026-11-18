import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // O Tailwind é processado pelo postcss.config.mjs (padrão do Next.js), sem regra especial do Turbopack.
  async redirects() {
    return [{ source: "/diocese-de-santos", destination: "/baixada-santista", permanent: false }];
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
