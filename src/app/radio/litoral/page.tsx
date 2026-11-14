import type { Metadata } from "next";
import { RadioLanding } from "@/components/radio/RadioLanding";
import { JsonLd, radioStationLd } from "@/lib/seo";
import { getLiturgia } from "@/lib/liturgia";
import { getNewsByEditoria } from "@/lib/news";
import { isRelay, SITE, STATIONS } from "@/lib/site";

const st = STATIONS.litoral;

export const metadata: Metadata = {
  title: "Rádio Conexão Católica Litoral ao vivo",
  description:
    "Rádio Conexão Católica Litoral: música católica, oração e Palavra de Deus na Baixada Santista. Programação, pedidos, paróquias, notícias da Diocese de Santos, eventos e loja.",
  alternates: { canonical: st.href },
};

const PILLARS = [
  { title: "Música e oração", text: "Música católica, Palavra de Deus e momentos de oração para o litoral paulista." },
  { title: "Perto das paróquias", text: "Celebrações, acampamentos e eventos das comunidades da Baixada Santista." },
  { title: "Mesma missão", text: "Afiliada à Rádio Conexão Católica, com a mesma programação de fé e evangelização." },
];

/** Cidades da Diocese de Santos (nove municípios do litoral paulista). */
const CIDADES = ["Santos", "São Vicente", "Guarujá", "Cubatão", "Praia Grande", "Bertioga", "Mongaguá", "Itanhaém", "Peruíbe"];

function About({ relay }: { relay: boolean }) {
  return (
    <div>
      <p className="max-w-[62ch] text-[var(--tinta-2)]">
        Evangelizando na Baixada Santista. A Rádio Conexão Católica Litoral é afiliada à Web Rádio Conexão Católica: a mesma missão de levar música, oração e Palavra de Deus, agora perto das comunidades do litoral.
        {relay && " O sinal próprio do Litoral está sendo preparado; até lá, a rádio transmite a programação da Conexão Católica São Paulo."}
      </p>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {PILLARS.map((p) => (
          <div key={p.title} className="rounded-xl p-6 text-white" style={{ background: st.color }}>
            <h3 className="headline text-xl font-extrabold">{p.title}</h3>
            <p className="mt-2 text-white/85">{p.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Eventos do Litoral (links do site da rádio). */
const EVENTOS_LITORAL = [
  { t: "Festas e carreatas: Diocese de Santos", d: "Festas, comidas beneficentes e carreatas anunciadas pela Diocese.", h: "https://www.facebook.com/diocesedesantos" },
  { t: "Agenda da Diocese de Santos", d: "Festas, comidas, carreatas e próximos eventos no Instagram oficial.", h: "https://www.instagram.com/diocesedesantossp/" },
  { t: "Paróquia N. Sra. da Conceição, Itanhaém", d: "Festas e agenda paroquial no Instagram oficial.", h: "https://www.instagram.com/nsconceicaoitanhaem/" },
];

function Partners() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      <a href="https://www.instagram.com/freizecaoficial/" target="_blank" rel="noopener" className="rounded-xl p-5 text-white" style={{ background: st.color }}>
        <p className="text-xs font-bold text-white/90">Instagram</p>
        <h3 className="headline mt-1 text-2xl font-extrabold">Frei Zeca</h3>
        <p className="mt-1 text-white/85">Evangelizando através da música católica. Agenda semanal de shows e celebrações.</p>
      </a>
      <a href="https://www.instagram.com/p/DWbpCq_jbax/" target="_blank" rel="noopener" className="rounded-xl border border-[var(--linha)] p-5 hover:border-[var(--manto)]">
        <h3 className="headline text-xl font-extrabold">Cruzeiro Católico Mariano</h3>
        <p className="mt-1 text-sm text-[var(--tinta-2)]">Frei Zeca com presença confirmada a bordo do MSC Virtuosa, de 2 a 9 de janeiro de 2027.</p>
      </a>
      <a href="https://www.instagram.com/p/DbFGACVNDzp/" target="_blank" rel="noopener" className="rounded-xl border border-[var(--linha)] p-5 hover:border-[var(--manto)]">
        <h3 className="headline text-xl font-extrabold">Agenda semanal</h3>
        <p className="mt-1 text-sm text-[var(--tinta-2)]">Onde o Frei Zeca vai estar nesta semana, no Instagram oficial.</p>
      </a>
    </div>
  );
}

const PRACA = {
  weather: { lat: -23.96, lon: -46.33, place: "Santos" },
  items: [
    { t: "Trânsito na Baixada", d: "Mapa ao vivo do trânsito no litoral (Waze).", h: "https://www.waze.com/pt-BR/live-map?lat=-23.9608&lng=-46.3336&zoom=12" },
    { t: "Esportes na Baixada", d: "Santos, Portuguesa Santista e a região (ge).", h: "https://ge.globo.com/sp/santos-e-regiao/" },
    { t: "Diocese de Santos", d: "Notícias, horários e paróquias.", h: "https://www.diocesedesantos.org.br/" },
    { t: "Músicas da Missa", d: "Repertório litúrgico de cada domingo.", h: "https://musicasparamissa.com.br/" },
  ],
};

function Community() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[1.2fr_1fr]">
      <article className="rounded-xl border border-[var(--linha)] p-5">
        <h3 className="headline text-2xl font-extrabold">Sua paróquia na Rádio Litoral</h3>
        <p className="mt-1 text-[var(--tinta-2)]">
          Paróquias, pastorais e movimentos da Baixada Santista podem divulgar missas, festas, retiros, acampamentos e eventos na programação e aqui no portal.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={SITE.whatsapp} className="pill-btn">Enviar pelo WhatsApp</a>
          <a href="https://www.diocesedesantos.org.br/" target="_blank" rel="noopener" className="chip">Diocese de Santos</a>
        </div>
      </article>
      <article className="rounded-xl border border-[var(--linha)] p-5 lg:col-span-2">
        <h3 className="headline text-2xl font-extrabold">Eventos do Litoral</h3>
        <p className="mt-1 text-sm text-[var(--tinta-2)]">Festas, comidas, carreatas e agenda paroquial da Baixada Santista.</p>
        <ul className="mt-3 grid gap-3 md:grid-cols-3">
          {EVENTOS_LITORAL.map((e) => (
            <li key={e.t}>
              <a href={e.h} target="_blank" rel="noopener" className="praca-card">
                <p className="praca-label">{e.t}</p>
                <p className="text-sm text-[var(--tinta-2)]">{e.d}</p>
              </a>
            </li>
          ))}
        </ul>
      </article>
      <article className="rounded-xl bg-[var(--nevoa)] p-5 lg:col-span-2">
        <h3 className="headline text-xl font-extrabold">Diocese de Santos</h3>
        <p className="mt-1 text-sm text-[var(--tinta-2)]">Nove cidades do litoral paulista:</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {CIDADES.map((c) => (
            <li key={c} className="rounded-full bg-[var(--papel)] px-3 py-1 text-sm font-semibold">{c}</li>
          ))}
        </ul>
      </article>
    </div>
  );
}

export default async function RadioLitoralPage() {
  const [news, lit] = await Promise.all([getNewsByEditoria("litoral"), getLiturgia()]);
  const relay = isRelay("litoral");
  return (
    <>
      <JsonLd data={radioStationLd(st)} />
      <RadioLanding
        station={st}
        banner="/brand/litoral-banner.jpg"
        liveNote={relay ? "No ar com a programação da Conexão Católica" : "Ao vivo da Baixada Santista"}
        regionNews={news.filter((a) => !a.isEvent)}
        regionEvents={news.filter((a) => a.isEvent)}
        regionLabel="Notícias da Diocese de Santos"
        regionHref="/noticias/litoral"
        mascot="sorriso"
        about={<About relay={relay} />}
        community={<Community />}
        communityTitle="Paróquias"
        videos={[]}
        photos={[]}
        praca={PRACA}
        lit={lit}
        partners={{ title: "Frei Zeca", intro: "Música católica e evangelização no litoral, com o Frei Zeca.", node: <Partners /> }}
      />
    </>
  );
}
