import type { Metadata } from "next";
import { TercoDigital } from "@/components/terco/TercoDigital";
import "../../home.css";

export const metadata: Metadata = {
  title: "Terço digital no app",
  robots: { index: false, follow: false },
  alternates: { canonical: "/terco" },
};

// Abre já no tema escuro, igual ao app (só nesta tela; não muda a preferência guardada do portal)
const TEMA_DO_APP = `document.documentElement.dataset.theme="dark";document.documentElement.style.colorScheme="dark"`;

/** Terço digital sozinho, sem topo nem rodapé do portal: é a tela que o app da rádio abre por dentro. */
export default function TercoNoAppPage() {
  return (
    <main className="nd-home terco-app">
      <script dangerouslySetInnerHTML={{ __html: TEMA_DO_APP }} />
      <TercoDigital id="terco-app" />
    </main>
  );
}
