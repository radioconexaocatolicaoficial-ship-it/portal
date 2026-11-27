import type { Metadata } from "next";
import { PainelProgramacao } from "@/components/programacao/PainelProgramacao";

export const metadata: Metadata = {
  title: "Programação da rádio (painel)",
  robots: { index: false, follow: false },
};

export default function AdminProgramacaoPage() {
  return <PainelProgramacao />;
}
