import { AvisoPrivacidade } from "@/components/privacidade/AvisoPrivacidade";
import type { Metadata, Viewport } from "next";
import { Archivo, Inter, Nunito, Source_Serif_4 } from "next/font/google";
import { Footer } from "@/components/Footer";
import { AbasCelular } from "@/components/AbasCelular";
import { Header } from "@/components/Header";
import { PlayerBar } from "@/components/player/PlayerBar";
import { PlayerProvider } from "@/components/player/PlayerProvider";
import { ForaDoPainel } from "@/components/ForaDoPainel";
import { PlayerFixo } from "@/components/player/PlayerFixo";
import { BannerNasPaginas } from "@/components/home/BannerNasPaginas";
import { RegistrarSW } from "@/components/app/RegistrarSW";
import { ProgramacaoInicial } from "@/components/ProgramacaoInicial";
import { lerSite } from "@/lib/editor/site-dados";
import { ModalCartoes } from "@/components/ModalCartoes";
import { lerProgramacao } from "@/lib/programacao-dados";
import { A11Y_BOOT } from "@/components/a11y/prefs";
import { SecoesAcessiveis } from "@/components/a11y/SecoesAcessiveis";
import { getLiturgia, liturgicalColor } from "@/lib/liturgia";
import { EDITORIAS } from "@/lib/news";
import { JsonLd, siteLd } from "@/lib/seo";
import { SITE } from "@/lib/site";
import "./globals.css";
import "./celular.css";
import "./tema.css";
import "./app-celular.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-serifa", display: "swap" });
// Identidade do modelo MKTCenter: Nunito nos títulos, Inter no texto.
const nunito = Nunito({ subsets: ["latin"], weight: ["700", "800", "900"], variable: "--font-nunito", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Conexão Católica: notícias católicas, rádio ao vivo, liturgia e Bíblia",
    template: "%s | Conexão Católica",
  },
  description:
    "Portal católico da Rádio Conexão Católica: notícias da Igreja e do Papa Leão XIV, rádio ao vivo 24h, liturgia diária, Bíblia Sagrada, eventos e loja católica.",
  applicationName: "Conexão Católica",
  keywords: ["rádio católica", "rádio católica ao vivo", "web rádio católica", "Rádio Conexão Católica", "liturgia diária", "terço online", "Bíblia Ave-Maria", "notícias católicas", "Diocese de São Miguel Paulista", "Diocese de Santos"],
  formatDetection: { telephone: false },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
  icons: { icon: "/icons/favicon.png", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Conexão Católica", statusBarStyle: "black-translucent" },
  openGraph: {
    siteName: "Conexão Católica",
    locale: "pt_BR",
    type: "website",
    // Imagem padrão 1200x630 do modelo (as notícias usam a foto da matéria)
    images: [{ url: "/modelo/og-radio.jpg", width: 1200, height: 630, alt: "Conexão Católica, portal da Rádio Conexão Católica: a sintonia de vida no ar" }],
  },
  twitter: { card: "summary_large_image", site: SITE.perfilX, images: ["/modelo/og-radio.jpg"] },
};

export const viewport: Viewport = { themeColor: "#061a4a", viewportFit: "cover" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [lit, programacao, site] = await Promise.all([getLiturgia(), lerProgramacao(), lerSite()]);
  const color = liturgicalColor(lit?.cor);
  const label = lit ? `${lit.liturgia}, cor litúrgica ${color.label}` : "Tempo litúrgico";

  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${archivo.variable} ${serif.variable} ${nunito.variable} ${inter.variable}`}
      style={{ "--lit": color.hex } as React.CSSProperties}
    >
      <head>
        {/* Aplica as preferências de acessibilidade (tema, texto, contraste) antes de a página aparecer */}
        <script dangerouslySetInnerHTML={{ __html: A11Y_BOOT }} />
      </head>
      <body className="antialiased">
        <JsonLd data={siteLd()} />
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-[var(--ouro)] focus:px-4 focus:py-2 focus:font-bold focus:text-[#0b2668]">
          Pular para o conteúdo
        </a>
        <PlayerProvider>
          <ProgramacaoInicial lista={programacao} />
          <ForaDoPainel>
            <Header editorias={EDITORIAS.map(({ slug, name, color }) => ({ slug, name, color }))} liturgyLabel={label} menu={site.menu} />
          </ForaDoPainel>
          <div id="conteudo">{children}</div>
          <ForaDoPainel>
            <BannerNasPaginas />
            <Footer />
            <PlayerBar />
            <PlayerFixo />
            <AbasCelular />
            <RegistrarSW />
            <SecoesAcessiveis />
            <AvisoPrivacidade />
            <ModalCartoes />
          </ForaDoPainel>
        </PlayerProvider>
      </body>
    </html>
  );
}
