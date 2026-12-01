import type { Metadata } from "next";
import { BibliaApp } from "@/components/biblia/app/BibliaApp";
import "./home.css";
import "./biblia-app.css";

export const metadata: Metadata = {
  title: { absolute: "Bíblia Sagrada online: ler e ouvir os 73 livros | Conexão Católica" },
  description:
    "Bíblia católica completa para ler e ouvir narrada (todos os 73 livros) com música para meditar, organizada por livros e pela história da salvação. Com o Catecismo, os concílios, os documentos dos Papas e livros indicados.",
  alternates: { canonical: "/" },
};

/** App da Bíblia (pasta própria, fora do portal). */
export default function BibliaAppPage() {
  return (
    <main className="nd-home terco-app biblia-app">
      <BibliaApp />
    </main>
  );
}
