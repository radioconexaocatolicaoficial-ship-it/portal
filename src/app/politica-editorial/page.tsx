import Link from "next/link";
import { Institucional } from "@/components/institucional/Institucional";
import { metaDe } from "@/lib/seo-paginas";
import { SITE } from "@/lib/site";

export const metadata = metaDe("/politica-editorial");

const FONTES = [
  "Vatican News",
  "CNBB",
  "A12 (Santuário Nacional de Aparecida)",
  "Canção Nova e Canção Nova São Paulo",
  "RCC Brasil",
  "Aleteia",
  "Arquidiocese de São Paulo",
  "Diocese de São Miguel Paulista",
  "Diocese de Santos",
];

export default function PoliticaEditorialPage() {
  return (
    <Institucional
      caminho="/politica-editorial"
      selo="Institucional"
      titulo="Política editorial"
      intro="Como o portal da Rádio Conexão Católica escolhe, apresenta e corrige as notícias, e como identifica a autoria de cada conteúdo."
      atualizada="2026-11-28"
    >
      <h2>Linha editorial</h2>
      <p>
        O portal cobre a vida da Igreja Católica: o Papa e o Vaticano, a CNBB, as dioceses, as paróquias, os movimentos e os eventos católicos, além de fatos do Brasil e do
        mundo vistos pelo olhar da fé. A prioridade é a Diocese de São Miguel Paulista, onde a rádio nasceu, e a Diocese de Santos, na Baixada Santista.
      </p>

      <h2>Reportagens da rádio</h2>
      <p>
        As matérias produzidas pela equipe da Rádio Conexão Católica (coberturas, entrevistas e reportagens) aparecem com a fonte <strong>Rádio Conexão Católica</strong>. A
        equipe está apresentada na página <Link href="/sobre">Sobre o portal</Link>.
      </p>

      <h2>Notícias de outras fontes</h2>
      <p>O portal também reúne notícias publicadas por veículos e instituições da Igreja. Em cada uma delas:</p>
      <ul>
        <li>o nome da fonte aparece no card e na página da notícia;</li>
        <li>o portal mostra o título, um resumo e a foto divulgada pela fonte;</li>
        <li>o botão &quot;Ler a matéria completa&quot; leva à publicação original, no site da fonte;</li>
        <li>quando a fonte informa o autor, o nome dele é exibido.</li>
      </ul>
      <p>As principais fontes acompanhadas são:</p>
      <ul>
        {FONTES.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <p>
        Nas editorias de assunto (esporte, cinema, entretenimento, educação e saúde), notícias de outros veículos são encontradas pela busca de notícias do Bing e do Google e
        trazem sempre o nome do veículo de origem.
      </p>

      <h2>Datas</h2>
      <p>
        Cada notícia mostra a data e a hora de publicação informadas pela fonte. As notícias de outras fontes ficam no portal enquanto estão entre as mais recentes; depois disso,
        a página deixa de existir e o leitor encontra a matéria no site da fonte.
      </p>

      <h2 id="correcoes">Correções</h2>
      <p>
        Erros nas matérias da rádio são corrigidos assim que confirmados. Em notícias de outras fontes, o portal reproduz o que a fonte publicou: se ela corrigir a matéria, a
        correção chega ao portal na atualização seguinte. Para pedir uma correção, escreva para <a href={`mailto:${SITE.email}`}>{SITE.email}</a> ou mande uma mensagem no{" "}
        <a href={SITE.whatsapp}>WhatsApp {SITE.whatsappLabel}</a> com o endereço da página e o que está errado.
      </p>

      <h2>Publicidade e apoio</h2>
      <p>
        Anúncios e conteúdos de parceiros são identificados como tais e não se confundem com as notícias. A <a href={SITE.loja}>loja da rádio</a> ajuda a manter a evangelização no
        ar.
      </p>
    </Institucional>
  );
}
