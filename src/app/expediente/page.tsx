import Link from "next/link";
import { Institucional } from "@/components/institucional/Institucional";
import { metaDe } from "@/lib/seo-paginas";
import { SITE } from "@/lib/site";

export const metadata = metaDe("/expediente");

export default function ExpedientePage() {
  return (
    <Institucional
      caminho="/expediente"
      selo="Institucional"
      titulo="Expediente"
      intro="Quem responde pela Conexão Católica (conexaocatolica.com), o portal da Rádio Conexão Católica, e como falar com cada área."
      atualizada="2026-11-29"
    >
      <h2>Publicação</h2>
      <p>
        <strong>Conexão Católica</strong>, portal da <strong>Rádio Conexão Católica</strong>, web rádio católica no ar desde 5 de dezembro de 2013, nascida na Diocese de São
        Miguel Paulista, na Zona Leste de São Paulo. Registrada como empresa jornalística em 2019.
      </p>

      <h2>Direção</h2>
      <ul>
        <li>
          <strong>Roberto Pires</strong>, CEO da rádio
        </li>
        <li>
          <strong>Aurélio Batista</strong>, sócio e jornalista
        </li>
        <li>
          <strong>Margarete Pires</strong>, sócia
        </li>
      </ul>

      <h2>Jornalismo</h2>
      <ul>
        <li>
          <strong>Aurélio Batista</strong>, jornalista: reportagens, coberturas e entrevistas
        </li>
        <li>
          <strong>Vanessa Castelão</strong>, jornalista e apresentadora do Conexão Santos (Baixada Santista)
        </li>
      </ul>
      <p>
        Notícias de outras fontes trazem sempre o nome do veículo de origem e o link para a matéria original, como descrito na{" "}
        <Link href="/politica-editorial">política editorial</Link>.
      </p>

      <h2>Desenvolvimento do portal</h2>
      <p>
        <a href="https://mktcenter.com.br" target="_blank" rel="noopener">
          MKTCenter Digital
        </a>
      </p>

      <h2>Contatos</h2>
      <ul>
        <li>
          Pautas, correções e divulgação de eventos: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </li>
        <li>
          WhatsApp da rádio: <a href={SITE.whatsapp}>{SITE.whatsappLabel}</a>
        </li>
        <li>
          Anúncios e parcerias: peça o mídia kit na página <Link href="/radio">A Rádio</Link> ou escreva para o e-mail acima
        </li>
      </ul>
    </Institucional>
  );
}
