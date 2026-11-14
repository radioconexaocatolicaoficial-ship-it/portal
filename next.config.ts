import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // O Tailwind é processado pelo postcss.config.mjs (padrão do Next.js), sem regra especial do Turbopack.
};

export default nextConfig;
