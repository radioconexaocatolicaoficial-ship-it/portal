import type { Metadata } from "next";
import { RadioLanding } from "@/components/radio/RadioLanding";
import { JsonLd, radioStationLd } from "@/lib/seo";
import { getLiturgia } from "@/lib/liturgia";
import { getNewsByEditoria } from "@/lib/news";
import { STATIONS } from "@/lib/site";

const st = STATIONS["sao-paulo"];

export const metadata: Metadata = {
  title: "Rádio Conexão Católica São Paulo ao vivo",
  description:
    "Rádio Conexão Católica São Paulo: ao vivo 24 horas, programação, pedidos de música e oração, história, Catedral de São Miguel Arcanjo, Caminhada da Ressurreição, vídeos e loja.",
  alternates: { canonical: st.href },
};

/** História da página "Sobre Nós" do site da rádio. */
const HISTORY = [
  { year: "2000", text: "Aurélio Batista idealiza um programa para evangelizar pela comunicação. Ele vai ao ar todos os domingos, das 7h às 9h, pela Rádio Conexão FM 98.4 MHz, rádio comunitária da Zona Leste, por quatro anos." },
  { year: "2010", text: "Na Caminhada da Ressurreição, a Missão Nova Visão inova com a transmissão via internet, ampliando o alcance da mensagem." },
  { year: "2012", text: "A Missão encerra a transmissão do evento, e Aurélio Batista começa os testes para continuar o trabalho." },
  { year: "2013", text: "Transmissão experimental da Caminhada da Ressurreição, com a equipe da Missão Nova Visão. Em 5 de dezembro, o sinal entra no ar definitivamente: nasce a Rádio Conexão Católica. Meses depois chega Gabriela Del Vagem e, logo após, Roberto Pires." },
  { year: "2019", text: "A rádio é registrada como empresa jornalística e radiodifusora, reconhecida como a primeira rádio católica na web, com Aurélio Batista e Leandro Gonçalves na sociedade." },
  { year: "2024", text: "Nova fase: Roberto Pires e Margarete Pires entram na sociedade ao lado de Aurélio Batista, mantendo a essência e os valores da missão." },
];

const PILARES = [
  ["Evangelizar", "Levar a Boa Nova todos os dias, com música católica, oração e formação espiritual."],
  ["Servir a Igreja", "Divulgar a vida da Diocese de São Miguel Paulista, paróquias, pastorais e movimentos."],
  ["Conectar pessoas", "Criar comunhão entre fiéis pela internet, unindo oração e partilha onde estiverem."],
  ["Estar no ar 24h", "Companhia espiritual contínua: a sintonia de vida no ar, dia e noite."],
];

/** Paróquias com ônibus para a Caminhada da Ressurreição (edição 2026, do site da rádio). */
const ONIBUS = [
  ["São Marcos", "Jardim Camargo Novo", "22h30"],
  ["São Pedro", "Vila Aricanduva", "22h30"],
  ["Jesus de Nazaré", "Jardim Senice", "21h30"],
  ["São Joaquim", "Jardim Helena", "21h30"],
  ["Sagrada Família", "Jardim Nélia", "22h"],
  ["São Benedito", "São Miguel", "22h"],
  ["Senhor Santo Cristo", "Chácara Santa Etelvina", "22h"],
  ["São Sebastião", "Vila Progresso", "22h"],
  ["N. Sra. das Graças", "Itaquera", "22h"],
  ["São José", "Jardim Lajeado", "22h30"],
  ["Santa Verônica", "Santa Etelvina II", "22h"],
  ["São José", "Cidade Tiradentes", "22h"],
  ["São Paulo Apóstolo", "Guaianases", "22h"],
  ["N. Sra. Aparecida", "Vila Nova União", "22h40"],
  ["Bom Jesus das Oliveiras", "Jardim das Oliveiras", "22h"],
  ["São Pedro Apóstolo", "Jardim Pedro Nunes", "22h"],
  ["São Paulo Apóstolo", "Cidade Kemel", "22h"],
];

const VIDEOS = [
  { id: "euw51CcF2WY", title: "Caminhada da Ressurreição 2026" },
  { id: "cSCElm610OQ", title: "Evangelizar transforma, com Padre PH" },
  { id: "YTeH5WtTEjY", title: "Dia de Nossa Senhora de Fátima, 13 de maio" },
  { id: "isbQUK_nv6o", title: "Caminhada da Ressurreição 2026: Comunicação" },
  { id: "ARn8LCJLVG4", title: "Caminhada da Ressurreição 2026: Enfermeira HSM" },
  { id: "JhB4lCfPasY", title: "Caminhada da Ressurreição 2026: Catarina e André" },
  { id: "W--jsyRl_x4", title: "Caminhada da Ressurreição 2026: Inspetores" },
  { id: "tHTNTBkdTFs", title: "Caminhada da Ressurreição 2026: José Neto, Conselheiro Tutelar" },
  { id: "NpYXaTJSybU", title: "Caminhada da Ressurreição 2026: Paulo do City Penha" },
];

const PHOTOS = [
  { src: "/midia/ig-2.webp", alt: "Procissão com estandartes pelas ruas de São Miguel Paulista" },
  { src: "/midia/ig-3.webp", alt: "Tapete de rua com a frase Quem como Deus?" },
  { src: "/midia/ig-5.webp", alt: "Missa campal com o altar montado ao ar livre" },
  { src: "/midia/ig-8.webp", alt: "Jovem conduz a imagem de Nossa Senhora Aparecida" },
  { src: "/midia/ig-2-b.webp", alt: "Fiéis reunidos na Catedral diante da cruz" },
  { src: "/midia/ig-1.webp", alt: "Arte do Dia de Nossa Senhora de Fátima" },
];

function About() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-2">
      <div>
        <h3 className="headline text-xl font-extrabold">Nossa história</h3>
        <ol className="mt-4 border-l-2 border-[var(--linha)]">
          {HISTORY.map((h) => (
            <li key={h.year} className="relative pb-4 pl-6">
              <span className="absolute -left-[7px] top-1.5 size-3 rounded-full border-2 border-white" style={{ background: st.color }} />
              <p className="headline text-xl font-extrabold" style={{ "--st": st.color } as React.CSSProperties} data-st="">{h.year}</p>
              <p className="text-[var(--tinta-2)]">{h.text}</p>
            </li>
          ))}
        </ol>
      </div>
      <div>
        <h3 className="headline text-xl font-extrabold">Nossa missão: comunicar a fé com tecnologia e coração</h3>
        <p className="mt-2 text-[var(--tinta-2)]">
          Usamos a internet para propagar valores cristãos, fortalecer a formação espiritual e divulgar as atividades das paróquias, pastorais, movimentos e comunidades da Diocese de São Miguel Paulista. Queremos ser ponte entre a Igreja e o povo, para que ninguém fique sem ouvir a Boa Nova.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {PILARES.map(([t, d]) => (
            <li key={t} className="rounded-lg bg-[var(--nevoa)] p-4">
              <p className="font-bold" style={{ "--st": st.color } as React.CSSProperties} data-st="">{t}</p>
              <p className="text-sm text-[var(--tinta-2)]">{d}</p>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] items-center sm:grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-xl p-4 text-white" style={{ background: st.color }}>
          <p className="headline text-3xl font-extrabold text-[var(--ouro)]">05/12/2013</p>
          <p className="text-sm text-white/85">Marco fundador: início da Rádio Conexão Católica, na Diocese de São Miguel Paulista, São Paulo.</p>
        </div>
      </div>
    </div>
  );
}

/** Parceiros do site da rádio: Rádio Santa Rita de Cássia e Padre PH. */
function Partners() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      <a href="https://www.instagram.com/radio_santaritadecassia/" target="_blank" rel="noopener" className="rounded-xl border border-[var(--linha)] p-5 hover:border-[var(--manto)]">
        <p className="text-xs font-bold text-[var(--tinta-3)]">Instagram</p>
        <h3 className="headline mt-1 text-xl font-extrabold">Rádio Santa Rita de Cássia</h3>
        <p className="mt-1 text-sm text-[var(--tinta-2)]">Programa “Razão e Fé”, aos sábados às 9h, com reflexões como “O luto e a fé: quando o amor permanece”.</p>
      </a>
      <a href="https://www.youtube.com/@PadrePH" target="_blank" rel="noopener" className="rounded-xl border border-[var(--linha)] p-5 hover:border-[var(--manto)]">
        <p className="text-xs font-bold text-[var(--tinta-3)]">YouTube</p>
        <h3 className="headline mt-1 text-xl font-extrabold">Padre PH</h3>
        <p className="mt-1 text-sm text-[var(--tinta-2)]">Pregações e formação. Padre PH celebra a Santa Missa pelas Almas na rádio, de segunda a sexta às 8h.</p>
      </a>
      <a href="https://www.youtube.com/watch?v=cSCElm610OQ" target="_blank" rel="noopener" className="card-link group block overflow-hidden rounded-xl bg-[var(--noite)] text-white">
        <img src="https://i.ytimg.com/vi/cSCElm610OQ/hqdefault.jpg" alt="Capa do vídeo Evangelizar transforma, com Padre PH" loading="lazy" className="aspect-video w-full object-cover opacity-90" />
        <p className="p-4 font-semibold">“Evangelizar transforma”, com Padre PH</p>
      </a>
    </div>
  );
}

const PRACA = {
  weather: { lat: -23.55, lon: -46.63, place: "São Paulo" },
  items: [
    { t: "Trânsito agora", d: "Lentidão nas principais vias, pela CET.", h: "https://ssl.cetsp.com.br/transito-agora/transito-nas-principais-vias.aspx" },
    { t: "Trens e metrô", d: "Situação das linhas da CPTM e do Metrô.", h: "https://www.diretodostrens.com.br/" },
    { t: "Combustível", d: "Média de preços em São Paulo (ANP).", h: "https://www.combustiveis-anp.com.br/estado/sp/sao-paulo" },
    { t: "Músicas da Missa", d: "Repertório litúrgico de cada domingo.", h: "https://musicasparamissa.com.br/" },
  ],
};

function Community() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-2">
      <article className="overflow-hidden rounded-xl border border-[var(--linha)]">
        <img src="/banners/catedral.webp" alt="Interior da Catedral de São Miguel Arcanjo" width={680} height={510} loading="lazy" className="aspect-[16/9] w-full object-cover" />
        <div className="p-5">
          <h3 className="headline text-2xl font-extrabold">Catedral de São Miguel Arcanjo</h3>
          <p className="mt-1 text-[var(--tinta-2)]">
            Igreja-mãe da Diocese de São Miguel Paulista, criada por São João Paulo II em 15 de março de 1989. A construção começou em 1950, com o Padre Aleixo Monteiro Mafra; a pedra fundamental é de 13 de janeiro de 1952, a inauguração de 22 de agosto de 1965 e a consagração de 31 de maio de 1992.
          </p>
          <p className="mt-2 text-sm text-[var(--tinta-2)]">
            No mesmo complexo fica a <strong>Capela de São Miguel Arcanjo</strong>, a Capela dos Índios, considerada a igreja mais antiga ainda existente no Estado de São Paulo: a origem remonta à missão de São José de Anchieta, por volta de 1560, e o prédio atual é de 1622.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[var(--linha)] p-3">
              <p className="font-bold">Missas</p>
              <ul className="mt-1 space-y-0.5 text-sm text-[var(--tinta-2)]">
                <li>Domingo: 8h, 10h e 19h</li>
                <li>Segunda a sábado: 12h</li>
                <li>Segunda e sexta: 16h</li>
                <li>Quarta: 19h30</li>
                <li>Quinta e sábado: 18h (Capela)</li>
              </ul>
            </div>
            <div className="rounded-lg border border-[var(--linha)] p-3">
              <p className="font-bold">Confissões</p>
              <ul className="mt-1 space-y-0.5 text-sm text-[var(--tinta-2)]">
                <li>Quarta: 17h às 19h</li>
                <li>Quinta a sábado: 9h às 11h30</li>
              </ul>
              <p className="mt-2 text-sm">Praça Padre Aleixo Monteiro Mafra, 11, São Miguel Paulista</p>
              <a href="https://wa.me/5511999089747" className="mt-1 inline-block text-sm font-semibold text-[var(--acento)] hover:underline">WhatsApp da Catedral: (11) 99908-9747</a>
            </div>
          </div>
          <div className="mt-4 rounded-lg bg-[var(--nevoa)] p-4">
            <p className="font-bold">Campanha “Quem ama cuida”: cuidar da Casa de Deus é preservar nossa fé</p>
            <p className="mt-1 text-sm text-[var(--tinta-2)]">
              Pintura, restauração e reforma da Catedral. Contribuição mensal (sugestão de R$ 40, R$ 60 ou R$ 100) ou única, de valor livre: Pix, débito, cartão ou na secretaria paroquial.
            </p>
            <ul className="mt-3 grid grid-cols-3 gap-2">
              {[1, 2, 3].map((n) => (
                <li key={n}>
                  <img src={`/midia/reforma-${n}.webp`} alt={`Arte da campanha de reforma da Catedral, parte ${n}`} loading="lazy" className="aspect-square w-full rounded-md object-cover" />
                </li>
              ))}
            </ul>
          </div>
          <a href="https://www.instagram.com/catedral_sm/" target="_blank" rel="noopener" className="pill-btn mt-4">Acompanhar a Catedral</a>
        </div>
      </article>

      <article className="rounded-xl border border-[var(--linha)] p-5">
        <h3 className="headline text-2xl font-extrabold">Caminhada da Ressurreição</h3>
        <p className="mt-1 text-[var(--tinta-2)]">
          O maior evento pascal da Zona Leste de São Paulo: realizada anualmente desde 1984 pela Diocese de São Miguel Paulista, na madrugada do Sábado de Aleluia, com 13 km de fé saindo da Basílica de Nossa Senhora da Penha. A edição mais recente, a 42ª, teve o tema “Eu vi o Senhor”. Foi transmitindo a Caminhada que a Rádio Conexão Católica nasceu, e a rádio cobre o evento todos os anos.
        </p>
        <h4 className="mt-5 font-bold">Saída dos ônibus das paróquias (edição 2026)</h4>
        <ul tabIndex={0} aria-label="Lista de saída dos ônibus por paróquia" className="mt-2 grid max-h-72 gap-x-4 overflow-y-auto pr-1 text-sm sm:grid-cols-2">
          {ONIBUS.map(([p, b, h]) => (
            <li key={p + b} className="flex justify-between gap-3 border-b border-[var(--linha)] py-2">
              <span>
                <span className="font-semibold">{p}</span> <span className="text-[var(--tinta-3)]">{b}</span>
              </span>
              <span className="font-bold tabular-nums" style={{ "--st": st.color } as React.CSSProperties} data-st="">{h}</span>
            </li>
          ))}
        </ul>
        <a href="https://www.caminhadadaressurreicao.com/" target="_blank" rel="noopener" className="pill-btn mt-4">Site da Caminhada</a>
      </article>
    </div>
  );
}

export default async function RadioSaoPauloPage() {
  const [news, lit] = await Promise.all([getNewsByEditoria("sao-paulo"), getLiturgia()]);
  return (
    <>
      <JsonLd data={radioStationLd(st)} />
      <RadioLanding
        station={st}
        banner="/brand/hero.jpg"
        liveNote="Ao vivo de São Paulo, 24 horas"
        regionNews={news.filter((a) => !a.isEvent)}
        regionEvents={news.filter((a) => a.isEvent)}
        regionLabel="Notícias de São Paulo"
        regionHref="/noticias/sao-paulo"
        mascot="fone"
        heroPhoto={{ src: "/brand/estudio.webp", alt: "Os mascotes da Rádio Conexão Católica no estúdio, com microfones, a Bíblia aberta e a mesa de som" }}
        about={<About />}
        community={<Community />}
        communityTitle="Comunidade"
        videos={VIDEOS}
        photos={PHOTOS}
        praca={PRACA}
        lit={lit}
        partners={{ title: "Parceiros", intro: "Programas e emissoras que caminham com a Conexão Católica.", node: <Partners /> }}
      />
    </>
  );
}
