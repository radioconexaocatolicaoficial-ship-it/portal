import type { Metadata } from "next";
import { BibliaApp } from "@/components/biblia/app/BibliaApp";
import "../../home.css";
import "./biblia-app.css";

export const metadata: Metadata = {
  title: "Bíblia Sagrada online: ler e ouvir os 73 livros",
  description:
    "Bíblia católica completa para ler e ouvir narrada (todos os 73 livros) com música para meditar, organizada por livros e pela história da salvação. Com o Catecismo, os concílios, os documentos dos Papas e livros indicados.",
  alternates: { canonical: "/biblia/app" },
  openGraph: { title: "Bíblia Sagrada online | Conexão Católica", url: "/biblia/app", images: ["/modelo/og-radio.jpg"] },
};

// Abre no tema escuro, como o app do terço (só nesta tela; não muda a preferência guardada do portal)
const TEMA_DO_APP = `document.documentElement.dataset.theme="dark";document.documentElement.style.colorScheme="dark"`;

/** App da Bíblia: tela própria, sem topo nem rodapé do portal; abre também dentro do app da rádio. */
export default function BibliaAppPage() {
  return (
    <main className="nd-home terco-app biblia-app">
      <script dangerouslySetInnerHTML={{ __html: TEMA_DO_APP }} />
      <BibliaApp />
    </main>
  );
}
