import type { Article } from "./news";

/**
 * Matérias da própria Rádio Conexão Católica. Entram na lista de notícias junto com as das fontes
 * e aparecem na seção de notícias, na editoria indicada. Para publicar outra, acrescente um item aqui.
 * Vídeos: o arquivo original fica na pasta Materias/ (fora do site, é grande demais para publicar);
 * no portal ele passa pelo YouTube da rádio (campo youtube).
 */
export const MATERIAS: Article[] = [
  {
    id: "rcc-vigilia-sao-paulo-2026-11",
    slug: "vigilia-em-sao-paulo",
    title: "Vigília em São Paulo",
    summary:
      "Que noite abençoada na Basílica Nossa Senhora da Penha, em São Paulo, na grande Vigília Canção Nova, do sábado à noite até a manhã de domingo. A Rádio Conexão Católica fez a cobertura.",
    body: [
      "Que noite abençoada tivemos na Basílica Nossa Senhora da Penha em São Paulo, na grande Vigília Canção Nova, que começou no último sábado, dia 14, à noite e se estendeu até a manhã de domingo! 🥹🙏",
      "A partir das 21h, o santuário ficou tomado por muitos irmãos e irmãs de fé, todos ali reunidos diante de Nossa Senhora, esperando o agir de Deus. A Rádio Conexão Católica de São Paulo esteve presente fazendo a cobertura desse momento maravilhoso, levando toda essa vigília também para os irmãos que acompanharam de casa pela rádio! 📻🔥",
      "A noite foi repleta de louvores, pregação da Palavra, Santa Missa, Terço da Misericórdia, adoração ao Santíssimo Sacramento, oração de cura e libertação, até o amanhecer, por volta das 5h da manhã! 🕯️",
      "Dá para sentir que o Senhor tocou muitos corações ali dentro. Muitos levaram suas angústias, suas famílias, seus pedidos, e depositaram tudo aos pés de Jesus e de Nossa Senhora da Penha. Que lindo ver o povo de Deus vigilante, orando durante toda a noite, crendo que Ele está agindo em nossas vidas! 💛",
      "Gratidão à Comunidade Canção Nova, aos padres, missionários, toda a equipe da Basílica e a equipe da Rádio Conexão Católica de São Paulo por essa cobertura! Que as bênçãos recebidas nessa vigília permaneçam em cada um de nós, em nossos lares e em nossa cidade de São Paulo! 🙏🕊️",
      "“Vigiai e orai!” Quer conhecer a rádio? Acesse conexaocatolica.com ✝️",
    ],
    image: "https://i.ytimg.com/vi/G2H5mYoaIIE/maxresdefault.jpg",
    imageAlt: "Vigília Canção Nova na Basílica Nossa Senhora da Penha, em São Paulo",
    link: "https://youtu.be/G2H5mYoaIIE",
    youtube: "G2H5mYoaIIE",
    source: "Rádio Conexão Católica",
    editoria: "sao-paulo",
    tags: ["sao-paulo", "igreja"],
    isEvent: false,
    date: "2026-11-16T12:00:00-03:00",
    author: null,
  },
];

/** A matéria da rádio que vai no banner de destaque da capa. */
export const MATERIA_DESTAQUE = MATERIAS[0];
