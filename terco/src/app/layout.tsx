import type { Metadata, Viewport } from "next";
import { Archivo, Inter, Nunito, Source_Serif_4 } from "next/font/google";
import { PlayerProvider } from "@/components/player/PlayerProvider";
import { ProgramacaoDoPortal } from "@/components/ProgramacaoDoPortal";
import "./globals.css";
import "./celular.css";
import "./tema.css";
import "./app-celular.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-serifa", display: "swap" });
const nunito = Nunito({ subsets: ["latin"], weight: ["700", "800", "900"], variable: "--font-nunito", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://terco.conexaocatolica.com"),
  title: { default: "Terço digital | Conexão Católica", template: "%s | Conexão Católica" },
  applicationName: "Terço digital · Conexão Católica",
  icons: { icon: "/icons/favicon.png", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Terço digital", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#061a4a", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning data-theme="dark" style={{ colorScheme: "dark" }} className={`${archivo.variable} ${serif.variable} ${nunito.variable} ${inter.variable}`}>
      <body className="antialiased">
        <PlayerProvider>
          <ProgramacaoDoPortal />
          {children}
        </PlayerProvider>
      </body>
    </html>
  );
}
