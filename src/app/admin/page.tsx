import type { Metadata } from "next";
import { PainelSite } from "@/components/editor/PainelSite";
import "./painel.css";

export const metadata: Metadata = {
  title: "Painel do portal",
  robots: { index: false, follow: false },
};

/** Painel do portal no estilo do WordPress: página inicial por seções (editor como o Elementor), menu do topo e mídia. */
export default function AdminPage() {
  return <PainelSite />;
}
