import type { Metadata } from "next";
import { TercoAppTopo } from "@/components/terco/TercoAppTopo";
import { TercoDigital } from "@/components/terco/TercoDigital";
import { TrilhaMariana } from "@/components/terco/TrilhaMariana";
import "./home.css";

export const metadata: Metadata = {
  title: { absolute: "Terço digital: reze o terço guiado ou no seu ritmo | Conexão Católica" },
  description: "Terço digital da Rádio Conexão Católica: os mistérios do dia, as orações narradas, modo guiado ou manual e música para meditar.",
  alternates: { canonical: "/" },
};

/** App do terço (pasta própria, fora do portal): os mistérios do dia, a música para meditar e o terço digital. */
export default function TercoAppPage() {
  return (
    <main className="nd-home terco-app">
      <TercoAppTopo />
      <TrilhaMariana />
      <TercoDigital id="terco-app" />
    </main>
  );
}
