import type { Metadata } from "next";
import { TercoAppTopo } from "@/components/terco/TercoAppTopo";
import { TercoDigital } from "@/components/terco/TercoDigital";
import { TrilhaMariana } from "@/components/terco/TrilhaMariana";
import "../../home.css";

export const metadata: Metadata = {
  title: "Terço digital no app",
  robots: { index: false, follow: false },
  alternates: { canonical: "/terco" },
};

// Abre já no tema escuro, igual ao app (só nesta tela; não muda a preferência guardada do portal)
const TEMA_DO_APP = `document.documentElement.dataset.theme="dark";document.documentElement.style.colorScheme="dark"`;

/**
 * Tela do terço dentro do app da rádio (sem topo nem rodapé do portal): os mistérios do dia,
 * a música para meditar (marianas ou trilha da capela) e o terço digital do portal.
 */
export default function TercoNoAppPage() {
  return (
    <main className="nd-home terco-app">
      <script dangerouslySetInnerHTML={{ __html: TEMA_DO_APP }} />
      <TercoAppTopo />
      <TrilhaMariana />
      <TercoDigital id="terco-app" />
    </main>
  );
}
