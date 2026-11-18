import type { Metadata } from "next";
import { PainelBaixada } from "@/components/baixada/PainelBaixada";

export const metadata: Metadata = {
  title: "Painel da Baixada Santista",
  robots: { index: false, follow: false },
};

export default function AdminBaixadaPage() {
  return (
    <main className="max-w-site py-8">
      <PainelBaixada />
    </main>
  );
}
