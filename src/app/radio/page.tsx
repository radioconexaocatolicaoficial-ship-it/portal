import type { Metadata } from "next";
import { metaDe } from "@/lib/seo-paginas";
import { ContagemCaminhada } from "@/components/caminhada/Caminhada2027";
import { PaginaHero } from "@/components/PaginaHero";
import { SCHEDULE_GROUPS, SITE } from "@/lib/site";
import "../home.css";

export const metadata: Metadata = metaDe("/radio");

const WHATS_PATROCINIO = "https://wa.me/5511999566716";
const WHATS_PATROCINIO_LABEL = "(11) 99956-6716";
const whats = (base: string, texto: string) => `${base}?text=${encodeURIComponent(texto)}`;

function Icone({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const HISTORIA = [
  { ano: "2000", titulo: "Um programa aos domingos", texto: "Aurélio Batista cria um programa de evangelização na Rádio Conexão FM 98.4 MHz. Ficou quatro anos no ar, aos domingos, das 7h às 9h." },
  { ano: "2010", titulo: "A Caminhada chega à internet", texto: "Na Caminhada da Ressurreição, a Missão Nova Visão transmite o evento pela internet e amplia o alcance da mensagem." },
  { ano: "2012", titulo: "Fim de um ciclo, começo de outro", texto: "A Missão deixa a transmissão da Caminhada. No mesmo ano, Aurélio Batista começa os testes para continuar o trabalho." },
  { ano: "2013", titulo: "Transmissão experimental", texto: "Na Caminhada de 2013, uma transmissão experimental com a mesma equipe dá certo e abre caminho para a evangelização digital." },
  { ano: "5 dez 2013", titulo: "Nasce a Rádio Conexão Católica", texto: "O sinal entra no ar de vez pela internet. Meses depois chega Gabriela Del Vagem e, logo em seguida, Roberto Pires, que ajudam a estruturar a rádio.", destaque: true },
  { ano: "2019", titulo: "Empresa jornalística", texto: "A rádio é registrada como empresa jornalística e radiodifusora, reconhecida como a primeira Rádio Católica na Web." },
  { ano: "2024", titulo: "Uma nova fase", texto: "Roberto Pires e Margarete Pires entram na sociedade ao lado de Aurélio Batista, mantendo a essência e os valores do início." },
];

const MARCOS = [
  { valor: "26 anos", rotulo: "de história desde o primeiro programa" },
  { valor: "12 anos", rotulo: "de rádio na web" },
  { valor: "24h", rotulo: "no ar todos os dias" },
];

const CAMINHADA = [
  { valor: "1984", rotulo: "acontece desde" },
  { valor: "13 km", rotulo: "da Penha a São Miguel" },
  { valor: "6 horas", rotulo: "de caminhada na madrugada" },
  { valor: "15 mil+", rotulo: "seguidores no Instagram" },
];

const PILARES = [
  { titulo: "No ar o tempo todo", texto: "Música católica, oração, informação e a Palavra de Deus, 24 horas por dia.", d: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" },
  { titulo: "Voz da Diocese", texto: "Divulga a vida da Diocese de São Miguel Paulista: paróquias, pastorais, movimentos e comunidades.", d: "M3 21h18M5 21V10l7-6 7 6v11M10 21v-5h4v5" },
  { titulo: "Presença nos eventos", texto: "Cobertura de caminhadas, celebrações e encontros, com fotos e vídeos no site e nas redes.", d: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3" },
  { titulo: "Conectar pessoas", texto: "Criar comunhão entre os fiéis pela internet, unindo oração e partilha onde cada um estiver.", d: "M16 11a4 4 0 1 0-8 0M3 21a9 9 0 0 1 18 0M12 7V3" },
];

const PARTICIPE = [
  { titulo: "Pedido de oração", texto: "Sua intenção é rezada no ar, no terço e na Hora da Misericórdia." },
  { titulo: "Peça sua música", texto: "Escolha um louvor e ofereça para quem você ama." },
  { titulo: "Recado ao vivo", texto: "Mande um abraço, um aniversário ou um aviso da sua comunidade." },
  { titulo: "Divulgue sua paróquia", texto: "Festas, missas especiais e eventos da sua comunidade." },
];

const NUMEROS = [
  { valor: "+1.800", rotulo: "seguidores somando Instagram, TikTok e YouTube" },
  { valor: "1.371", rotulo: "seguidores no Instagram oficial · 950 publicações" },
  { valor: "2.686", rotulo: "curtidas no TikTok · 260 seguidores" },
  { valor: "12 anos", rotulo: "de rádio na web, desde dezembro de 2013" },
];

const CANAIS = [
  { nome: "Rádio ao vivo 24h", detalhe: "Portal, site da rádio e Radios.com.br", dado: "24 horas", sigla: "ON", cor: "var(--blue-600)", href: "/radio/sao-paulo" },
  { nome: "Instagram oficial", detalhe: "@radioconexaocatolicaoficial", dado: "1.371 seguidores", sigla: "IG", cor: "linear-gradient(135deg,#F58529,#DD2A7B,#8134AF)", href: SITE.social.instagram },
  { nome: "TikTok", detalhe: "@radioconexaocatolica", dado: "260 · 2.686 curtidas", sigla: "TT", cor: "#111", href: SITE.social.tiktok },
  { nome: "YouTube", detalhe: "@radioconexaocatolicaofical", dado: "51 inscritos · 22 vídeos", sigla: "YT", cor: "#FF0000", href: SITE.social.youtube },
  { nome: "Facebook", detalhe: "/radioconexaocatolicaofical", dado: "página oficial", sigla: "FB", cor: "#1877F2", href: SITE.social.facebook },
  { nome: "X", detalhe: "@souradioconexao", dado: "perfil oficial", sigla: "X", cor: "#000", href: SITE.social.x },
  { nome: "Aplicativo Android", detalhe: "Ouvir ao vivo e pedir músicas", dado: "grátis", sigla: "APP", cor: "#34A853", href: SITE.appAndroidAntigo },
];

const MOTIVOS = [
  { titulo: "Confiança", texto: "O ouvinte católico valoriza marcas que apoiam a fé e a comunidade.", d: "M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9Z" },
  { titulo: "Frequência", texto: "Rádio 24h e redes sociais: sua marca é lembrada várias vezes ao dia.", d: "M21 12a9 9 0 1 1-3-6.7M21 4v5h-5" },
  { titulo: "Família", texto: "Conteúdo para todas as idades, um ambiente seguro para a sua imagem.", d: "M3 21h18M5 21V10l7-6 7 6v11" },
];

const FORMATOS = [
  { titulo: "Spot comercial", texto: "Anúncio gravado de 15\", 30\" ou 60\" na programação." },
  { titulo: "Patrocínio de programa", texto: "“Este programa é um oferecimento de…” na abertura e no encerramento." },
  { titulo: "Menção ao vivo", texto: "O apresentador fala da sua marca com naturalidade, ao vivo." },
  { titulo: "Posts patrocinados", texto: "Conteúdo da sua marca no Instagram, TikTok, Facebook e YouTube." },
  { titulo: "Banner no site e no app", texto: "Sua marca visível para quem acessa a rádio pelo site e pelo aplicativo." },
  { titulo: "Cobertura de eventos", texto: "Reportagem no seu evento, com divulgação no ar e nas redes." },
];

const EQUIPE = [
  { nome: "Aurélio Batista", papel: "sócio e jornalista" },
  { nome: "Roberto Pires", papel: "CEO da rádio" },
  { nome: "Vanessa Castelão", papel: "jornalista · Conexão Santos" },
];

const VOZES = [
  { nome: "Roberto Pires", papel: "CEO da rádio", foto: "/radio/roberto-mascote.webp", texto: "Integra o projeto desde os primeiros anos e conduz o crescimento e a estruturação da rádio, com simpatia e proximidade com o ouvinte." },
  { nome: "Aurélio Batista", papel: "Sócio e jornalista", foto: "/radio/aurelio-mascote.webp", texto: "Criou o programa que deu origem à rádio, em 2000, e colocou a Rádio Conexão Católica no ar em 2013. Leva a rádio para a rua com reportagens, coberturas e entrevistas." },
  { nome: "Vanessa Castelão", papel: "Jornalista · apresentadora do Conexão Santos", foto: "/radio/vanessa-mascote.webp", texto: "Apresenta o Conexão Santos e leva ao ouvinte as notícias e a vida da Igreja na Baixada Santista." },
];

const PLANOS = [
  { nome: "Bronze", sub: "Para começar", itens: ["Spots de 30\" diários na programação", "1 post patrocinado por mês", "Logo na página de parceiros do site"] },
  { nome: "Prata", sub: "Presença constante", destaque: true, itens: ["Spots de 30\" diários em mais horários", "Patrocínio de 1 programa", "2 menções ao vivo por semana", "2 posts patrocinados por mês", "Banner no site"] },
  { nome: "Ouro", sub: "Máxima visibilidade", itens: ["Spots de 30\" diários em todos os períodos", "Patrocínio de 2 programas", "Menções ao vivo diárias", "4 posts e 1 vídeo por mês", "Banner no site e no app", "1 cobertura de evento"] },
];

export default function RadioPage() {
  return (
    <main className="nd-home rd-pagina pt-0">
      <PaginaHero
        selo="Web rádio católica 24 horas · desde 2013"
        titulo="A Rádio"
        intro="A Rádio Conexão Católica nasceu na Diocese de São Miguel Paulista e leva oração, música católica, formação e notícias da Igreja a cada lar, pelo computador, pelo celular e pelo app."
      />

      {/* Nossa história (70%) e a contagem regressiva da Caminhada da Ressurreição (30%) */}
      <section className="sec" id="historia" aria-labelledby="historia-titulo">
        <div className="max-w-site rd-7030">
          <div className="rd-col-txt">
            <span className="eyebrow">Quem somos · desde 5 de dezembro de 2013</span>
            <h2 id="historia-titulo">Nossa história</h2>
            <p className="lead">
              A Rádio Conexão Católica nasceu de um programa criado em 2000 por <strong>Aurélio Batista</strong> para evangelizar por meio
              da comunicação. Durante quatro anos, aos domingos das 7h às 9h, ele foi ao ar pela Rádio Conexão FM 98.4, uma rádio
              comunitária com forte papel social e espiritual.
            </p>
            <p className="lead">
              Em 2010 a Caminhada da Ressurreição chegou à internet com a Missão Nova Visão e, depois de uma transmissão experimental na
              Caminhada de 2013, o sinal entrou no ar de vez em <strong>5 de dezembro de 2013</strong>. Em 2019 a rádio foi registrada como
              empresa jornalística, reconhecida como a primeira Rádio Católica na Web. Hoje Aurélio conduz o projeto ao lado de
              <strong> Roberto Pires</strong> e <strong>Margarete Pires</strong>.
            </p>
            <ul className="rd-numeros" aria-label="Marcos da rádio">
              {MARCOS.map((n) => (
                <li key={n.rotulo}>
                  <b>{n.valor}</b>
                  <span>{n.rotulo}</span>
                </li>
              ))}
            </ul>
          </div>
          <aside className="rd-contagem rd-contagem-card" aria-labelledby="contagem-titulo">
            <img src="/banners/caminhada-logo.webp" alt="" width={160} height={160} />
            <p className="rd-contagem-edicao">43ª edição</p>
            <h3 id="contagem-titulo" className="rd-contagem-titulo">Caminhada da Ressurreição</h3>
            <p className="rd-contagem-data">Sábado de Aleluia, 27 de março de 2027</p>
            <p className="rd-contagem-faltam">Faltam</p>
            <ContagemCaminhada />
            <div className="rd-contagem-ctas">
              <a className="btn btn-gold" href="https://www.caminhadadaressurreicao.com/" target="_blank" rel="noopener">Site da Caminhada</a>
              <a className="btn btn-glass" href="https://www.instagram.com/caminhadadaressurreicao/" target="_blank" rel="noopener">Instagram</a>
            </div>
          </aside>
        </div>
      </section>

      {/* Linha do tempo com os personagens da rádio */}
      <section className="sec sec-alt" id="linha-do-tempo" aria-labelledby="linha-titulo">
        <div className="max-w-site rd-duas">
          <div className="rd-col-txt">
            <span className="eyebrow">Linha do tempo</span>
            <h2 id="linha-titulo">De um programa de domingo à primeira rádio católica da web</h2>
            <p className="lead">
              Em mais de duas décadas, a Conexão Católica passou de um programa aos domingos ao sinal 24 horas na internet. Conheça os
              momentos que marcaram essa caminhada e quem faz a rádio acontecer.
            </p>
            <figure className="rd-equipe">
              <img
                src="/radio/equipe.webp"
                alt="Aurélio Batista, Roberto Pires e Vanessa Castelão com a marca da Rádio Conexão Católica: a sintonia de vida no ar"
                width={1024}
                height={853}
                loading="lazy"
              />
              <figcaption>
                {EQUIPE.map((m) => (
                  <span key={m.nome}>
                    <b>{m.nome}</b>
                    {m.papel}
                  </span>
                ))}
              </figcaption>
            </figure>
          </div>
          <ol className="rd-linha">
            {HISTORIA.map((h) => (
              <li key={h.ano} className={h.destaque ? "is-destaque" : undefined}>
                <span className="rd-ano">{h.ano}</span>
                <div>
                  <h3>{h.titulo}</h3>
                  <p>{h.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Caminhada da Ressurreição: o evento que deu origem à rádio */}
      <section className="sec" id="caminhada" aria-labelledby="caminhada-titulo">
        <div className="max-w-site">
          <article className="rd-caminhada rd-duas">
            <div className="rd-caminhada-txt">
              <span className="eyebrow light">Onde tudo começou</span>
              <h2 id="caminhada-titulo">Caminhada da Ressurreição</h2>
              <p>
                O maior evento de Páscoa da cidade de São Paulo. Todo <strong>Sábado de Aleluia</strong>, os fiéis se reúnem às 23h na
                Basílica de Nossa Senhora da Penha, recebem a bênção e caminham a madrugada inteira, com bandas católicas, até a Missa do
                amanhecer na Capela de São Miguel Arcanjo, a Capela dos Índios.
              </p>
              <p>
                A rádio nasceu das transmissões da Caminhada e, até hoje, cobre o evento ao vivo do começo ao fim. Desde 2007 ela faz
                parte do calendário oficial da cidade (Lei Municipal 14.565).
              </p>
            </div>
            <ul className="rd-caminhada-num">
              {CAMINHADA.map((c) => (
                <li key={c.rotulo}>
                  <b>{c.valor}</b>
                  <span>{c.rotulo}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {/* Missão e pilares */}
      <section className="sec sec-alt" id="proposta" aria-labelledby="proposta-titulo">
        <div className="max-w-site rd-duas">
          <div className="rd-col-txt">
            <span className="eyebrow">Nossa missão</span>
            <h2 id="proposta-titulo">Comunicar a fé com tecnologia e coração</h2>
            <p className="lead">
              Usar a internet para propagar valores cristãos, fortalecer a formação espiritual e ser <strong>ponte entre a Igreja e o
              povo</strong>, para que ninguém fique sem ouvir a Boa Nova.
            </p>
            <blockquote className="rd-lema">
              <p>“Ide por todo o mundo e pregai o Evangelho a toda criatura.”</p>
              <cite>Marcos 16,15 · lema da rádio</cite>
            </blockquote>
          </div>
          <ul className="rd-cards">
            {PILARES.map((p) => (
              <li key={p.titulo}>
                <Icone d={p.d} />
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Programação semanal */}
      <section className="sec" id="programacao" aria-labelledby="prog-titulo">
        <div className="max-w-site rd-duas">
          <div className="rd-col-txt">
            <span className="eyebrow">Programação</span>
            <h2 id="prog-titulo">O que toca na Conexão</h2>
            <p className="lead">
              Nos demais horários, <strong>Conexão Musical</strong>: música católica e mensagens de fé, 24 horas. Horário de Brasília.
            </p>
            <div className="participe">
              <h3>Participe da programação</h3>
              <p>A Conexão é feita com o ouvinte. Fale com a gente pelo WhatsApp e participe ao vivo.</p>
              <ul className="rd-participe-lista">
                {PARTICIPE.map((p) => (
                  <li key={p.titulo}>
                    <b>{p.titulo}</b>
                    <span>{p.texto}</span>
                  </li>
                ))}
              </ul>
              <a className="btn btn-gold" href={whats(SITE.whatsapp, "Olá, Rádio Conexão Católica! Quero fazer um pedido de oração / pedir uma música.")} target="_blank" rel="noopener">
                Pedir oração ou música
              </a>
            </div>
          </div>
          <div className="rd-grade">
            {SCHEDULE_GROUPS.map((g) => (
              <div key={g.label} className={g.items.length > 4 ? "rd-grade-longa" : undefined}>
                <h3>{g.label}</h3>
                <ul className="sched">
                  {g.items.map((p) => (
                    <li key={p.hora + p.nome}>
                      <time>{p.hora.replace(":00", "h")}</time>
                      <div>
                        <b>{p.nome}</b>
                        <small>{p.desc}</small>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mídia kit 1: números e canais */}
      <section className="sec sec-alt" id="numeros" aria-labelledby="numeros-titulo">
        <div className="max-w-site rd-duas">
          <div className="rd-col-txt">
            <span className="eyebrow">Mídia kit · nossos números</span>
            <h2 id="numeros-titulo">Uma comunidade que acompanha e participa</h2>
            <p className="lead">Uma campanha na Rádio Conexão Católica é ouvida ao vivo e também vista nas redes, no site e no aplicativo.</p>
            <ul className="rd-stats">
              {NUMEROS.map((n) => (
                <li key={n.rotulo}>
                  <b>{n.valor}</b>
                  <span>{n.rotulo}</span>
                </li>
              ))}
            </ul>
            <p className="rd-fonte">Números públicos dos perfis oficiais da rádio, coletados em 31 de outubro de 2026.</p>
          </div>
          <ul className="rd-canais" aria-label="Canais da rádio">
            {CANAIS.map((c) => (
              <li key={c.nome}>
                <a href={c.href} target={c.href.startsWith("/") ? undefined : "_blank"} rel={c.href.startsWith("/") ? undefined : "noopener"}>
                  <span className="rd-canal-sigla" style={{ background: c.cor }}>{c.sigla}</span>
                  <span className="rd-canal-txt">
                    <b>{c.nome}</b>
                    <small>{c.detalhe}</small>
                  </span>
                  <span className="rd-canal-dado">{c.dado}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Mídia kit 2: por que anunciar, vozes da rádio e formatos */}
      <section className="sec" id="anuncie" aria-labelledby="anuncie-titulo">
        <div className="max-w-site rd-duas">
          <div className="rd-col-txt">
            <span className="eyebrow">Por que anunciar</span>
            <h2 id="anuncie-titulo">Uma audiência fiel, num ambiente de valores</h2>
            <ul className="rd-motivos">
              {MOTIVOS.map((p) => (
                <li key={p.titulo}>
                  <Icone d={p.d} />
                  <div>
                    <h3>{p.titulo}</h3>
                    <p>{p.texto}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="rd-kit-formatos">
              <h3>Formatos de anúncio</h3>
              <ol>
                {FORMATOS.map((f) => (
                  <li key={f.titulo}>
                    <b>{f.titulo}</b>
                    <span>{f.texto}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="rd-col-dir">
            <h3 className="rd-subtitulo">Vozes que geram confiança</h3>
            <p className="rd-apoio">Quando a sua marca é citada pelos nossos comunicadores, ela chega com a credibilidade de quem o ouvinte já acompanha.</p>
            <ul className="rd-vozes">
              {VOZES.map((v) => (
                <li key={v.nome}>
                  <span className="rd-voz-foto">
                    <img src={v.foto} alt={v.nome} width={355} height={820} loading="lazy" />
                  </span>
                  <div>
                    <h4>{v.nome}</h4>
                    <span>{v.papel}</span>
                    <p>{v.texto}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Mídia kit 3: planos de patrocínio e contato comercial */}
      <section className="sec sec-alt" id="planos" aria-labelledby="planos-titulo">
        <div className="max-w-site rd-duas">
          <div className="rd-col-txt">
            <span className="eyebrow">Planos de patrocínio</span>
            <h2 id="planos-titulo">Escolha como sua marca entra no ar</h2>
            <p className="lead">Planos mensais. Todos podem ser personalizados para a sua necessidade.</p>
            <div className="rd-especiais">
              <h3>Projetos especiais</h3>
              <p>Datas comemorativas (Páscoa, Natal, festas de padroeiro), campanhas solidárias e ações em eventos da comunidade, montados sob medida.</p>
            </div>
            <aside className="participe rd-kit-cta">
              <h3>Vamos colocar sua marca no ar?</h3>
              <p>Fale com o nosso comercial e receba uma proposta personalizada.</p>
              <ul className="rd-kit-contato">
                <li><span>Patrocínio · WhatsApp</span>{WHATS_PATROCINIO_LABEL}</li>
                <li><span>Rádio · fale conosco</span>{SITE.whatsappLabel}</li>
              </ul>
              <a className="btn btn-gold" href={whats(WHATS_PATROCINIO, "Olá! Quero receber o mídia kit e patrocinar a Rádio Conexão Católica.")} target="_blank" rel="noopener">
                Seja patrocinador
              </a>
            </aside>
          </div>
          <ul className="rd-planos">
            {PLANOS.map((p) => (
              <li key={p.nome} className={p.destaque ? "is-destaque" : undefined}>
                {p.destaque && <span className="rd-plano-tag">Mais procurado</span>}
                <h3>{p.nome}</h3>
                <small>{p.sub}</small>
                <ul>
                  {p.itens.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
                <p className="rd-plano-preco">Sob consulta</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
