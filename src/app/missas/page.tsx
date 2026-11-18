import type { Metadata } from "next";
import { OuvirSecao } from "@/components/a11y/Acessibilidade";
import { SubMenuBaixada } from "@/components/baixada/BaixadaSantista";
import { CaminhadaBanner } from "@/components/caminhada/Caminhada2027";
import { EspacoLiturgicoCard } from "@/components/liturgico/EspacoLiturgicoCard";
import { MissasPerto, type ParoquiaMissa } from "@/components/missas/MissasPerto";
import { NovenasDoCalendario } from "@/components/missas/NovenasDoCalendario";
import { MusicasCard } from "@/components/musicas/MusicasCard";
import { TopCard } from "@/components/news/Cards";
import { RadioAoVivo } from "@/components/radio/RadioAoVivo";
import { getAgendaSantos } from "@/lib/agenda-santos";
import { getLiturgia } from "@/lib/liturgia";
import { horaTexto, lerHorarios, NOMES_DIA } from "@/lib/missas-horarios";
import { getCalendario } from "@/lib/musicas";
import { getAllNews } from "@/lib/news";
import paroquias from "@/lib/paroquias-santos.json";

export const metadata: Metadata = {
  title: "Missas: horários perto de você, cantos, liturgia e novenas",
  description:
    "Encontre missas perto de você por dia, horário, bairro, cidade ou país. Cantos para cada missa, leituras do dia, novenas das paróquias e notícias sobre a Eucaristia.",
  alternates: { canonical: "/missas" },
};

const SECOES = [
  { id: "catedrais", label: "Catedrais" },
  { id: "perto", label: "Perto de você" },
  { id: "cantos", label: "Cantos e liturgia" },
  { id: "novenas", label: "Novenas" },
  { id: "noticias", label: "Notícias" },
];

type Catedral = {
  nome: string;
  diocese: string;
  endereco: string;
  confissoes?: string;
  whatsapp?: string;
  horarios: string[];
  cor: string;
};

const CATEDRAIS: Catedral[] = [
  {
    nome: "Catedral de São Miguel Arcanjo",
    diocese: "Diocese de São Miguel Paulista",
    endereco: "Praça Padre Aleixo Monteiro Mafra, 11 · São Miguel Paulista, São Paulo",
    confissoes: "Quarta: 17h às 19h · Quinta a sábado: 9h às 11h30",
    whatsapp: "https://wa.me/5511999089747",
    horarios: [
      "Domingo: 8h, 10h e 19h",
      "Segunda a sábado: 12h",
      "Segunda e sexta: 16h",
      "Quarta: 19h30",
      "Quinta e sábado: 18h (Capela dos Índios)",
    ],
    cor: "#0b2668",
  },
  {
    nome: "Catedral de Santos",
    diocese: "Diocese de Santos",
    endereco: "Praça Mauá, s/n · Centro Histórico, Santos, SP",
    confissoes: "Antes das missas",
    whatsapp: "https://wa.me/5513999999999",
    horarios: [
      "Domingo: 7h, 9h, 11h e 19h",
      "Segunda a sexta: 7h e 18h30",
      "Sábado: 8h e 18h",
    ],
    cor: "#1a3a6b",
  },
];

const TEMA = /\bmissa|eucarist|santíssimo|adoração|celebração eucarística/i;
const NOVENA = /\bnovenas?\b/i;
const WHATSAPP_RADIO = "https://wa.me/5511961605164";

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** "Rua X, 28, Jardim Casqueiro - Cubatão - SP | CEP" -> "Jardim Casqueiro" */
function bairroDe(endereco: string | null, cidade: string) {
  if (!endereco) return null;
  const partes = endereco
    .split("|")[0]
    .split(/\s+[-–]\s+|,/)
    .map((p) => p.trim())
    .filter(Boolean);
  const c = semAcento(cidade);
  const i = partes.findIndex((p) => semAcento(p).startsWith(c));
  const antes = i >= 0 ? partes.slice(0, i) : partes;
  return (
    [...antes]
      .reverse()
      .find(
        (p) =>
          /[a-zà-ú]{3}/i.test(p) && !/^(rua|r\.|av\.?|avenida|pra[cç]a|travessa|alameda|estrada|rodovia|largo)\b/i.test(p) && !/^(n[º°o.]|\d)/i.test(p) && !/cep|sp\b/i.test(p),
      ) ?? null
  );
}

type Paroquia = {
  nome: string;
  cidade: string;
  telefone: string | null;
  endereco: string | null;
  missas: string[];
  lat?: number;
  lng?: number;
};

export default async function MissasPage() {
  const [news, lit, calendario, agenda] = await Promise.all([getAllNews(), getLiturgia(), getCalendario(), getAgendaSantos()]);
  const lista = paroquias as Paroquia[];

  const perto: ParoquiaMissa[] = lista.map((p) => ({
    nome: p.nome.trim(),
    cidade: p.cidade,
    bairro: bairroDe(p.endereco, p.cidade),
    endereco: p.endereco?.split("|")[0].trim() ?? null,
    telefone: p.telefone,
    lat: p.lat ?? null,
    lng: p.lng ?? null,
    horarios: lerHorarios(p.missas),
  }));

  const noticias = news.filter((a) => TEMA.test(`${a.title} ${a.summary}`));
  const cardsNoticias = [...noticias.filter((a) => a.image), ...noticias.filter((a) => !a.image)].slice(0, 8);

  // Novenas: as semanais das paróquias, as da agenda da diocese e as que estão nas notícias
  const semanais = lista.flatMap((p) =>
    p.missas
      .filter((l) => NOVENA.test(l))
      .map((l) => {
        const dia = NOMES_DIA.findIndex((d) => semAcento(l).includes(semAcento(d)));
        const hora = l.match(/(\d{1,2})\s*h\s*(\d{2})?/);
        return {
          titulo: l.split(/,|:/)[0].trim(),
          onde: `${p.nome.trim()}, ${p.cidade}`,
          quando: `${dia >= 0 ? `Toda ${NOMES_DIA[dia].toLowerCase()}${dia > 0 && dia < 6 ? "-feira" : ""}` : "Toda semana"}${hora ? `, às ${horaTexto(Number(hora[1]) * 60 + Number(hora[2] ?? 0))}` : ""}`,
          link: null as string | null,
        };
      }),
  );
  const daAgenda = agenda
    .filter((e) => NOVENA.test(e.titulo))
    .slice(0, 6)
    .map((e) => {
      const d = new Date(`${e.inicio}T12:00:00`);
      const fim = e.fim ? new Date(`${e.fim}T12:00:00`) : null;
      return {
        titulo: e.titulo,
        onde: "Diocese de Santos",
        quando: `${d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}${fim ? ` a ${fim.toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}` : ""}${e.hora ? `, ${e.hora.replace(/^0/, "").replace(":00", "h").replace(":", "h")}` : ""}`,
        link: e.link as string | null,
      };
    });
  const novenas = [...daAgenda, ...semanais];
  const noticiasNovena = news.filter((a) => NOVENA.test(`${a.title} ${a.summary}`)).slice(0, 4);

  return (
    <main>
      <SubMenuBaixada secoes={SECOES} marca="Missas" />
      <RadioAoVivo larguraTotal />
      <CaminhadaBanner />

      <div className="max-w-site">
        <h1 className="sr-only">Missas: horários perto de você, cantos para a missa, liturgia do dia, novenas e notícias</h1>

        <section id="catedrais" className="dio-secao dio-secao-topo" aria-labelledby="mi-catedrais-t">
          <div className="section-title" style={{ "--ed": "var(--ouro-2)" } as React.CSSProperties}>
            <h2 id="mi-catedrais-t" className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">
              Missas nas catedrais
            </h2>
            <OuvirSecao />
          </div>
          <ul className="mi-catedrais-grade">
            {CATEDRAIS.map((c) => (
              <li key={c.nome} className="mi-catedral-card">
                <div className="mi-catedral-card-header" style={{ background: c.cor }}>
                  <svg viewBox="0 0 24 24" className="mi-catedral-card-icone" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 21h18M6 21V10M18 21V10M12 3l9 7H3l9-7ZM12 3v4M10 7h4" />
                  </svg>
                  <div>
                    <p className="mi-catedral-card-diocese">{c.diocese}</p>
                    <h3 className="mi-catedral-card-nome">{c.nome}</h3>
                    <p className="mi-catedral-card-ende">{c.endereco}</p>
                  </div>
                </div>
                <div className="mi-catedral-card-corpo">
                  <ul className="mi-catedral-card-horas">
                    {c.horarios.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                  {c.confissoes && (
                    <p className="mi-catedral-card-conf">
                      <span className="font-semibold">Confissões:</span> {c.confissoes}
                    </p>
                  )}
                  {c.whatsapp && (
                    <a href={c.whatsapp} target="_blank" rel="noopener" className="pill-btn mi-catedral-card-cta">
                      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1Z" />
                      </svg>
                      WhatsApp
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="perto" className="dio-secao" aria-labelledby="mi-perto-t">
          <div className="section-title" style={{ "--ed": "var(--lit)" } as React.CSSProperties}>
            <h2 id="mi-perto-t" className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">
              Missas perto de você
            </h2>
            <OuvirSecao />
          </div>
          <p className="mt-2 max-w-[62ch] text-[var(--tinta-2)]">Escolha o dia e o horário e busque pelo bairro, pela cidade, pelo município ou pelo país.</p>
          <MissasPerto paroquias={perto} />
        </section>

        <section id="cantos" className="dio-secao" aria-labelledby="mi-cantos-t">
          <div className="section-title" style={{ "--ed": "var(--lit)" } as React.CSSProperties}>
            <h2 id="mi-cantos-t" className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">
              Músicas para a missa e Espaço Litúrgico
            </h2>
            <OuvirSecao />
          </div>
          <div className="mi-duas">
            <MusicasCard dias={calendario} />
            <EspacoLiturgicoCard lit={lit} />
          </div>
        </section>

        <section id="novenas" className="dio-secao" aria-labelledby="mi-novenas-t">
          <div className="section-title" style={{ "--ed": "var(--ouro-2)" } as React.CSSProperties}>
            <h2 id="mi-novenas-t" className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">
              Novenas nas paróquias
            </h2>
            <OuvirSecao />
          </div>
          <ul className="mi-novenas">
            {novenas.map((n) => {
              const corpo = (
                <>
                  <span className="mi-novena-selo">Novena</span>
                  <span className="mi-novena-titulo">{n.titulo}</span>
                  <span className="mi-novena-quando">{n.quando}</span>
                  <span className="mi-novena-onde">{n.onde}</span>
                </>
              );
              return (
                <li key={n.titulo + n.quando}>
                  {n.link ? (
                    <a href={n.link} target="_blank" rel="noopener" className="mi-novena">
                      {corpo}
                    </a>
                  ) : (
                    <div className="mi-novena">{corpo}</div>
                  )}
                </li>
              );
            })}
            <NovenasDoCalendario quantas={(4 - ((novenas.length + 1) % 4)) % 4 || 4} />
            <li>
              <a
                href={`${WHATSAPP_RADIO}?text=${encodeURIComponent("Olá! Quero divulgar a novena da minha paróquia no portal Conexão Católica.")}`}
                target="_blank"
                rel="noopener"
                className="mi-novena mi-novena-convite"
              >
                <span className="mi-novena-titulo">Sua paróquia vai fazer uma novena?</span>
                <span className="mi-novena-quando">Mande o nome, as datas e os horários pelo WhatsApp da rádio que a gente divulga aqui.</span>
                <span className="mi-novena-cta">Divulgar a novena</span>
              </a>
            </li>
          </ul>
          {noticiasNovena.length > 0 && (
            <ul className="dio-noticias-grade">
              {noticiasNovena.map((a) => (
                <li key={a.id}>
                  <TopCard article={a} />
                </li>
              ))}
            </ul>
          )}
        </section>

        {cardsNoticias.length > 0 && (
          <section id="noticias" className="dio-secao" aria-labelledby="mi-noticias-t">
            <div className="section-title" style={{ "--ed": "var(--lit)" } as React.CSSProperties}>
              <h2 id="mi-noticias-t" className="headline text-[1.6rem] font-extrabold leading-none text-[var(--tinta)]">
                Notícias sobre a Santa Missa
              </h2>
              <OuvirSecao />
            </div>
            <ul className="dio-noticias-grade">
              {cardsNoticias.map((a) => (
                <li key={a.id}>
                  <TopCard article={a} />
                </li>
              ))}
            </ul>
          </section>
        )}

      </div>
    </main>
  );
}
