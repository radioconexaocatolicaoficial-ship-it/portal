import Link from "next/link";
import { Institucional } from "@/components/institucional/Institucional";
import { metaDe } from "@/lib/seo-paginas";
import { SITE } from "@/lib/site";

export const metadata = metaDe("/sobre");

export default function SobrePage() {
  return (
    <Institucional
      caminho="/sobre"
      selo="Institucional"
      titulo="Sobre a Conexão Católica"
      intro="A Conexão Católica é o portal da Rádio Conexão Católica, web rádio católica nascida na Diocese de São Miguel Paulista, na Zona Leste de São Paulo, no ar desde 5 de dezembro de 2013."
      atualizada="2026-11-28"
    >
      <h2 id="nossa-historia">Nossa história</h2>
      <p>
        A Rádio Conexão Católica nasceu de um programa de evangelização criado em 2000 por Aurélio Batista e das transmissões da Caminhada da Ressurreição pela internet.
        Depois de uma transmissão experimental na Caminhada de 2013, o sinal entrou no ar de vez em 5 de dezembro de 2013. Em 2019 a rádio foi registrada como empresa
        jornalística. Hoje o projeto é conduzido por Aurélio Batista, Roberto Pires e Margarete Pires.
      </p>
      <p>
        A história completa, a programação e a equipe estão na página <Link href="/radio">A Rádio</Link>.
      </p>

      <h2 id="equipe">Equipe e autores</h2>
      <ul>
        <li>
          <strong>Roberto Pires</strong>, CEO da rádio.
        </li>
        <li>
          <strong>Aurélio Batista</strong>, sócio e jornalista: reportagens, coberturas e entrevistas.
        </li>
        <li>
          <strong>Vanessa Castelão</strong>, jornalista e apresentadora do Conexão Santos, na Baixada Santista.
        </li>
      </ul>

      <p>
        Responsáveis, contatos de pautas e de publicidade estão no <Link href="/expediente">expediente</Link>.
      </p>

      <h2>O que você encontra aqui</h2>
      <ul>
        <li>
          <Link href="/radio/sao-paulo">A rádio ao vivo</Link>, 24 horas, com terço, Santa Missa, louvor e música católica.
        </li>
        <li>
          <Link href="/noticias">Notícias</Link> da Igreja: as reportagens da própria rádio e uma seleção das fontes oficiais da Igreja, sempre com o nome da fonte e o link
          para a matéria original. Veja como isso funciona na <Link href="/politica-editorial">política editorial</Link>.
        </li>
        <li>
          <Link href="/conexaonoticias">Conexão Notícias</Link>, com a sua diocese pela localização, São Paulo, o litoral, o Brasil e o mundo.
        </li>
        <li>
          <Link href="/eventos">Eventos católicos</Link>, <Link href="/liturgia">liturgia diária</Link>, <Link href="/biblia/app">Bíblia</Link>,{" "}
          <Link href="/terco">terço digital</Link> e <Link href="/formacao">formação</Link>.
        </li>
      </ul>

      <h2>Fale com a gente</h2>
      <p>
        Pelo WhatsApp <a href={SITE.whatsapp}>{SITE.whatsappLabel}</a>, pelo e-mail <a href={`mailto:${SITE.email}`}>{SITE.email}</a> ou pelas redes sociais da rádio. Todos
        os canais estão na página de <Link href="/contato">contato</Link>.
      </p>
    </Institucional>
  );
}
