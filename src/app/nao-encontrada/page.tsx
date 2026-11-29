import type { Metadata } from "next";
import NotFound from "../not-found";

/** Corpo das respostas 404 do proxy (notícia que saiu da lista, editoria, podcast ou música que não existe). */
export const metadata: Metadata = { title: "Página não encontrada", robots: { index: false, follow: true } };

export default function NaoEncontrada() {
  return <NotFound />;
}
