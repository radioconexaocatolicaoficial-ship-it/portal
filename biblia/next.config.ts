import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Pasta própria dentro do repositório do portal: a raiz do app é esta pasta
  outputFileTracingRoot: path.join(__dirname),
  turbopack: { root: path.join(__dirname) },
  async headers() {
    return [{ source: "/:caminho*", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] }];
  },
};

export default nextConfig;
