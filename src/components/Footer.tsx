import { EDITORIAS } from "@/lib/news";
import { SITE } from "@/lib/site";
import { BannersRodape } from "./BannersRodape";
import { MASCOTS } from "./Mascot";
import { type GrupoLinks, RodapeVivo } from "./rodape/RodapeVivo";

const RADIO = "https://radio.conexaocatolica.com";

const GRUPOS: GrupoLinks[] = [
  { titulo: "Notícias", links: EDITORIAS.map((e) => ({ nome: e.name, href: `/noticias/${e.slug}` })) },
  {
    titulo: "Ouça e reze",
    links: [
      { nome: "Web Rádio ao vivo", href: RADIO },
      { nome: "Liturgia diária", href: "/liturgia" },
      { nome: "Bíblia Sagrada", href: "/biblia" },
      { nome: "Missas", href: "/missas" },
      { nome: "Podcasts", href: "/podcasts" },
      { nome: "Catequese", href: "/catequese" },
      { nome: "Pastorais", href: "/pastorais" },
      { nome: "Eventos católicos", href: "/eventos" },
    ],
  },
  {
    titulo: "A rádio",
    links: [
      { nome: "Programação", href: `${RADIO}/#programacao` },
      { nome: "Pedidos de música e oração", href: `${RADIO}/#pedidos` },
      { nome: "Nossa história", href: `${RADIO}/#historia` },
      { nome: "Catedral de São Miguel", href: `${RADIO}/catedral` },
      { nome: "Caminhada da Ressurreição", href: `${RADIO}/caminhada` },
      { nome: "Dioceses", href: "/dioceses" },
      { nome: "Espaço do Músico", href: "/musicas" },
      { nome: "Loja da rádio", href: "/loja" },
    ],
  },
];

export function Footer() {
  return (
    <>
      <BannersRodape />
      <RodapeVivo
        grupos={GRUPOS}
        logo="/brand/logo.png"
        mascotes={[MASCOTS.fone.portrait, MASCOTS.sorriso.portrait]}
        site={{
          nome: "conexaocatolica.com",
          url: "https://conexaocatolica.com",
          email: SITE.email,
          whatsapp: SITE.whatsapp,
          whatsappTexto: SITE.whatsappLabel,
          app: SITE.app,
          radio: RADIO,
        }}
        comBarraInferior
      />
    </>
  );
}
