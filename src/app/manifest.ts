import type { MetadataRoute } from "next";

/**
 * Manifesto do app (modelo MKTCenter): o ícone instalado ABRE O PORTAL (start_url "/");
 * o app em tela cheia fica a um toque pelo cartão "Abrir o app" e pelos atalhos.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rádio Conexão Católica",
    short_name: "Conexão Católica",
    description: "Rádio católica 24h, notícias das Dioceses de São Miguel Paulista e de Santos, formação e eventos.",
    id: "/app/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#061a4a",
    theme_color: "#061a4a",
    lang: "pt-BR",
    categories: ["music", "news", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Abrir o app da rádio", short_name: "App", url: "/app#/aovivo", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Liturgia e programação de hoje", short_name: "Hoje", url: "/app#/hoje", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Notícias das dioceses", short_name: "Notícias", url: "/app#/noticias", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
