import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { Busca } from "@/components/musicas/Busca";
import { Calendario } from "@/components/musicas/Calendario";
import { getCalendario } from "@/lib/musicas";

export const metadata: Metadata = {
  title: "Espaço do Músico: músicas para a missa, letras, cifras e calendário",
  description: "Cantos para a Santa Missa com letra, cifra que muda de tom e vídeo, e as sugestões de músicas para cada celebração do calendário litúrgico.",
  alternates: { canonical: "/musicas" },
};

export default async function MusicasPage() {
  const dias = await getCalendario();
  return (
    <main className="max-w-site pt-8">
      <PageHeader selo="Formação"
        title="Espaço do Músico"
        intro="Para quem canta e toca na celebração: as sugestões de cantos de cada missa, e mais de 5 mil músicas com letra, cifra que muda de tom e vídeo."
        color="var(--lit)"
      />
      <div className="mt-8">
        <Calendario dias={dias} />
      </div>
      <div className="mt-12">
        <Busca />
      </div>
      <p className="mt-10 text-xs text-[var(--tinta-2)]">Repertório e sugestões: Músicas para Missa (musicasparamissa.com.br), com autorização.</p>
    </main>
  );
}
