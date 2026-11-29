import { Institucional } from "@/components/institucional/Institucional";
import { BotaoPreferencias } from "@/components/privacidade/AvisoPrivacidade";
import { metaDe } from "@/lib/seo-paginas";
import { SITE } from "@/lib/site";

export const metadata = metaDe("/politica-de-privacidade");

export default function PrivacidadePage() {
  return (
    <Institucional
      caminho="/politica-de-privacidade"
      selo="Institucional"
      titulo="Política de privacidade"
      intro="Quais dados o portal da Rádio Conexão Católica usa, para quê, onde ficam guardados e como você pode apagá-los. O portal não pede cadastro para ouvir a rádio nem para ler as notícias."
      atualizada="2026-11-29"
    >
      <h2 id="cookies">Cookies e a sua escolha</h2>
      <p>
        O portal <strong>não usa cookies de publicidade, de rastreamento nem ferramentas de análise de visitas</strong>. O que é necessário para funcionar (as preferências
        descritas abaixo) fica guardado no seu aparelho e não depende de aceite.
      </p>
      <p>
        Vídeos do YouTube e mapas do Google são serviços de outras empresas e podem gravar cookies delas. Na primeira visita, o portal pergunta se você aceita esses conteúdos.
        Em &quot;Só o necessário&quot;, eles não carregam sozinhos: aparece um aviso no lugar e o vídeo ou mapa só abre quando você tocar em &quot;Mostrar&quot;. A sua escolha
        fica guardada no seu aparelho e pode ser mudada a qualquer momento: <BotaoPreferencias className="cc-link-texto">mudar minhas preferências de privacidade</BotaoPreferencias>.
      </p>

      <h2>Localização</h2>
      <p>
        Para mostrar o tempo, o trânsito, a sua diocese, as missas e os eventos perto de você, o portal usa uma localização aproximada pela sua conexão. Se você tocar em
        &quot;Usar minha localização&quot;, o navegador pede permissão para o GPS. A localização fica guardada só no seu aparelho, por até 7 dias. Ela é enviada ao servidor do
        portal e ao serviço de previsão do tempo Open-Meteo apenas para buscar as informações da sua região, e não é usada para identificar você.
      </p>

      <h2>Preferências guardadas no aparelho</h2>
      <p>
        O portal guarda no próprio navegador (armazenamento local) as suas preferências: tema claro ou escuro, tamanho do texto, contraste, a última leitura da Bíblia, o progresso
        do terço e as opções do Espaço do Músico. Esses dados não saem do seu aparelho e podem ser apagados limpando os dados do site no navegador.
      </p>

      <h2>App e funcionamento sem internet</h2>
      <p>
        O portal instala um service worker para abrir mais rápido e funcionar como app no celular. Ele guarda cópias das páginas e arquivos do portal no aparelho, sem dados
        pessoais.
      </p>

      <h2>Formulários e enquetes</h2>
      <p>
        Os formulários da página da Diocese de Santos enviam somente as respostas que você preencher. Nas enquetes, para evitar votos repetidos, o portal guarda uma marca
        cifrada criada a partir do endereço de conexão e do navegador, que não permite identificar a pessoa.
      </p>

      <h2>Conteúdos de outros sites</h2>
      <p>
        Vídeos são exibidos pelo YouTube no modo de privacidade aprimorada (youtube-nocookie.com). Mapas abrem no Google Maps. Imagens e notícias de outras fontes são carregadas dos sites delas, que têm suas
        próprias políticas. A loja da rádio é um site separado, com política própria.
      </p>

      <h2>Pedidos pelo WhatsApp</h2>
      <p>Pedidos de música e de oração enviados pelo WhatsApp da rádio são usados apenas para a programação e o atendimento.</p>

      <h2>Seus direitos</h2>
      <p>
        Conforme a Lei Geral de Proteção de Dados (LGPD), você pode pedir informações sobre os seus dados ou a exclusão deles pelo e-mail{" "}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>
    </Institucional>
  );
}
