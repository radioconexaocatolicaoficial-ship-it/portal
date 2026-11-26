import type { MetadataRoute } from "next";

/**
 * Manifesto do app: o ícone instalado ABRE O APP DA RÁDIO (/app), com o player ao vivo em destaque.
 * O portal completo continua no mesmo app (escopo "/"): o botão "Portal" do app e o atalho "Portal completo" levam a ele.
 * O id "/app/" não muda, para quem já instalou continuar com o mesmo app.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rádio Conexão Católica",
    short_name: "Conexão Católica",
    description: "Rádio católica ao vivo 24h, liturgia do dia, notícias das Dioceses de São Miguel Paulista e de Santos, formação e eventos.",
    id: "/app/",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    // Sem trava de orientação: o app gira no tablet e abre em janela normal no computador.
    background_color: "#061a4a",
    theme_color: "#061a4a",
    lang: "pt-BR",
    dir: "ltr",
    categories: ["music", "news", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Capturas mostradas na janela de instalação do Android, do Chrome e do Edge.
    screenshots: [
      { src: "/app/telas/app-celular.webp", sizes: "390x844", type: "image/webp", form_factor: "narrow", label: "Rádio Conexão Católica ao vivo no celular" },
      { src: "/app/telas/portal-computador.webp", sizes: "1264x711", type: "image/webp", form_factor: "wide", label: "Portal Conexão Católica no computador" },
    ],
    // Permite ao portal saber, no Chrome do Android, que o app já está instalado (botão vira "Abrir a rádio").
    related_applications: [{ platform: "webapp", url: "https://conexaocatolica.com/manifest.webmanifest" }],
    shortcuts: [
      { name: "Ouvir a rádio ao vivo", short_name: "Ao vivo", url: "/app#/aovivo", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Liturgia e programação de hoje", short_name: "Hoje", url: "/app#/hoje", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Notícias das dioceses", short_name: "Notícias", url: "/app#/noticias", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Portal completo Conexão Católica", short_name: "Portal", url: "/", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
