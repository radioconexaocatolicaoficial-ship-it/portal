import type { MetadataRoute } from "next";

/** Permite instalar o portal na tela inicial do celular como um app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "conexão+ | Portal católico",
    short_name: "conexão+",
    description: "Rádio católica ao vivo, podcasts, liturgia diária e notícias da Igreja.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    lang: "pt-BR",
    categories: ["music", "news", "lifestyle"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Ouvir ao vivo", url: "/radio" },
      { name: "Liturgia diária", url: "/liturgia" },
      { name: "Podcasts", url: "/podcasts" },
    ],
  };
}
