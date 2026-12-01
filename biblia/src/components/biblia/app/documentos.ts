/**
 * Documentos da Igreja abertos ao público, com o texto oficial em português no site da Santa Sé.
 * Os resumos são do portal; o texto integral fica no site do Vaticano.
 */

const VAT2 = "https://www.vatican.va/archive/hist_councils/ii_vatican_council/documents/";

export type Documento = { nome: string; tipo: string; ano: number; autor?: string; tema: string; url: string };

export const VATICANO_II: { grupo: string; texto: string; docs: Documento[] }[] = [
  {
    grupo: "Constituições",
    texto: "Os quatro pilares do Concílio: a Liturgia, a Igreja, a Revelação e a Igreja no mundo.",
    docs: [
      { nome: "Sacrosanctum Concilium", tipo: "Constituição", ano: 1963, tema: "A sagrada Liturgia, fonte e ápice da vida da Igreja", url: `${VAT2}vat-ii_const_19631204_sacrosanctum-concilium_po.html` },
      { nome: "Lumen Gentium", tipo: "Constituição dogmática", ano: 1964, tema: "A Igreja, povo de Deus, e a vocação universal à santidade", url: `${VAT2}vat-ii_const_19641121_lumen-gentium_po.html` },
      { nome: "Dei Verbum", tipo: "Constituição dogmática", ano: 1965, tema: "A Revelação divina: Escritura, Tradição e Magistério", url: `${VAT2}vat-ii_const_19651118_dei-verbum_po.html` },
      { nome: "Gaudium et Spes", tipo: "Constituição pastoral", ano: 1965, tema: "A Igreja no mundo de hoje: família, cultura, economia e paz", url: `${VAT2}vat-ii_const_19651207_gaudium-et-spes_po.html` },
    ],
  },
  {
    grupo: "Decretos",
    texto: "Orientações práticas para a vida e a missão da Igreja.",
    docs: [
      { nome: "Inter Mirifica", tipo: "Decreto", ano: 1963, tema: "Os meios de comunicação social", url: `${VAT2}vat-ii_decree_19631204_inter-mirifica_po.html` },
      { nome: "Orientalium Ecclesiarum", tipo: "Decreto", ano: 1964, tema: "As Igrejas católicas orientais", url: `${VAT2}vat-ii_decree_19641121_orientalium-ecclesiarum_po.html` },
      { nome: "Unitatis Redintegratio", tipo: "Decreto", ano: 1964, tema: "O ecumenismo e a unidade dos cristãos", url: `${VAT2}vat-ii_decree_19641121_unitatis-redintegratio_po.html` },
      { nome: "Christus Dominus", tipo: "Decreto", ano: 1965, tema: "O múnus pastoral dos bispos", url: `${VAT2}vat-ii_decree_19651028_christus-dominus_po.html` },
      { nome: "Perfectae Caritatis", tipo: "Decreto", ano: 1965, tema: "A renovação da vida religiosa", url: `${VAT2}vat-ii_decree_19651028_perfectae-caritatis_po.html` },
      { nome: "Optatam Totius", tipo: "Decreto", ano: 1965, tema: "A formação sacerdotal", url: `${VAT2}vat-ii_decree_19651028_optatam-totius_po.html` },
      { nome: "Apostolicam Actuositatem", tipo: "Decreto", ano: 1965, tema: "O apostolado dos leigos", url: `${VAT2}vat-ii_decree_19651118_apostolicam-actuositatem_po.html` },
      { nome: "Ad Gentes", tipo: "Decreto", ano: 1965, tema: "A atividade missionária da Igreja", url: `${VAT2}vat-ii_decree_19651207_ad-gentes_po.html` },
      { nome: "Presbyterorum Ordinis", tipo: "Decreto", ano: 1965, tema: "O ministério e a vida dos presbíteros", url: `${VAT2}vat-ii_decree_19651207_presbyterorum-ordinis_po.html` },
    ],
  },
  {
    grupo: "Declarações",
    texto: "Posições da Igreja sobre a educação, as outras religiões e a liberdade religiosa.",
    docs: [
      { nome: "Gravissimum Educationis", tipo: "Declaração", ano: 1965, tema: "A educação cristã", url: `${VAT2}vat-ii_decl_19651028_gravissimum-educationis_po.html` },
      { nome: "Nostra Aetate", tipo: "Declaração", ano: 1965, tema: "A Igreja e as religiões não cristãs", url: `${VAT2}vat-ii_decl_19651028_nostra-aetate_po.html` },
      { nome: "Dignitatis Humanae", tipo: "Declaração", ano: 1965, tema: "A liberdade religiosa", url: `${VAT2}vat-ii_decl_19651207_dignitatis-humanae_po.html` },
    ],
  },
];

/** Os 21 concílios ecumênicos, com o que cada um ensinou. */
export const CONCILIOS: { n: number; nome: string; ano: string; papa: string; ensinou: string }[] = [
  { n: 1, nome: "Niceia I", ano: "325", papa: "São Silvestre I", ensinou: "Jesus é consubstancial ao Pai, verdadeiro Deus (contra Ário). Primeira parte do Credo." },
  { n: 2, nome: "Constantinopla I", ano: "381", papa: "São Dâmaso I", ensinou: "A divindade do Espírito Santo; completa o Credo niceno-constantinopolitano." },
  { n: 3, nome: "Éfeso", ano: "431", papa: "São Celestino I", ensinou: "Maria é Theotokos, Mãe de Deus, porque Jesus é uma só Pessoa divina." },
  { n: 4, nome: "Calcedônia", ano: "451", papa: "São Leão Magno", ensinou: "Em Cristo há duas naturezas, divina e humana, unidas numa só Pessoa." },
  { n: 5, nome: "Constantinopla II", ano: "553", papa: "Vigílio", ensinou: "Confirma Calcedônia e esclarece a unidade da Pessoa de Cristo." },
  { n: 6, nome: "Constantinopla III", ano: "680–681", papa: "Santo Agatão", ensinou: "Cristo tem duas vontades, divina e humana, em perfeita harmonia." },
  { n: 7, nome: "Niceia II", ano: "787", papa: "Adriano I", ensinou: "Legitima a veneração das imagens sagradas (contra a iconoclastia)." },
  { n: 8, nome: "Constantinopla IV", ano: "869–870", papa: "Adriano II", ensinou: "Questões de disciplina e unidade da Igreja no Oriente." },
  { n: 9, nome: "Latrão I", ano: "1123", papa: "Calisto II", ensinou: "Liberdade da Igreja na escolha dos bispos (Concordata de Worms)." },
  { n: 10, nome: "Latrão II", ano: "1139", papa: "Inocêncio II", ensinou: "Reforma do clero e da disciplina eclesiástica." },
  { n: 11, nome: "Latrão III", ano: "1179", papa: "Alexandre III", ensinou: "Regras para a eleição do Papa, com dois terços dos cardeais." },
  { n: 12, nome: "Latrão IV", ano: "1215", papa: "Inocêncio III", ensinou: "Define a transubstanciação e pede confissão e comunhão ao menos uma vez por ano." },
  { n: 13, nome: "Lyon I", ano: "1245", papa: "Inocêncio IV", ensinou: "Defesa da Igreja diante do imperador Frederico II." },
  { n: 14, nome: "Lyon II", ano: "1274", papa: "Beato Gregório X", ensinou: "Tentativa de união com os gregos; regras do conclave." },
  { n: 15, nome: "Vienne", ano: "1311–1312", papa: "Clemente V", ensinou: "A alma é a forma do corpo; reforma da Igreja." },
  { n: 16, nome: "Constança", ano: "1414–1418", papa: "Martinho V", ensinou: "Põe fim ao Grande Cisma do Ocidente." },
  { n: 17, nome: "Basileia-Ferrara-Florença", ano: "1431–1445", papa: "Eugênio IV", ensinou: "União com Igrejas orientais e ensino sobre os sete sacramentos." },
  { n: 18, nome: "Latrão V", ano: "1512–1517", papa: "Júlio II e Leão X", ensinou: "A imortalidade da alma de cada pessoa." },
  { n: 19, nome: "Trento", ano: "1545–1563", papa: "Paulo III, Júlio III e Pio IV", ensinou: "Responde à Reforma: cânon da Bíblia, justificação, sete sacramentos, Missa; cria os seminários." },
  { n: 20, nome: "Vaticano I", ano: "1869–1870", papa: "Beato Pio IX", ensinou: "Fé e razão (Dei Filius); primado e infalibilidade do Papa (Pastor Aeternus)." },
  { n: 21, nome: "Vaticano II", ano: "1962–1965", papa: "São João XXIII e São Paulo VI", ensinou: "Renovação da Liturgia, da Igreja e do diálogo com o mundo. 16 documentos, abertos abaixo." },
];

/** Encíclicas, exortações e outros documentos dos Papas, do mais recente ao mais antigo. */
export const MAGISTERIO: Documento[] = [
  { nome: "Magnifica Humanitas", tipo: "Encíclica", ano: 2026, autor: "Leão XIV", tema: "A pessoa humana na era da inteligência artificial", url: "https://www.vatican.va/content/leo-xiv/pt/encyclicals/documents/20260515-magnifica-humanitas.html" },
  { nome: "Dilexi Te", tipo: "Exortação apostólica", ano: 2025, autor: "Leão XIV", tema: "O amor para com os pobres", url: "https://www.vatican.va/content/leo-xiv/pt/apost_exhortations/documents/20251004-dilexi-te.html" },
  { nome: "Dilexit Nos", tipo: "Encíclica", ano: 2024, autor: "Francisco", tema: "O amor humano e divino do Coração de Jesus", url: "https://www.vatican.va/content/francesco/pt/encyclicals/documents/20241024-enciclica-dilexit-nos.html" },
  { nome: "Fratelli Tutti", tipo: "Encíclica", ano: 2020, autor: "Francisco", tema: "A fraternidade e a amizade social", url: "https://www.vatican.va/content/francesco/pt/encyclicals/documents/papa-francesco_20201003_enciclica-fratelli-tutti.html" },
  { nome: "Gaudete et Exsultate", tipo: "Exortação apostólica", ano: 2018, autor: "Francisco", tema: "A santidade no mundo atual", url: "https://www.vatican.va/content/francesco/pt/apost_exhortations/documents/papa-francesco_esortazione-ap_20180319_gaudete-et-exsultate.html" },
  { nome: "Amoris Laetitia", tipo: "Exortação apostólica", ano: 2016, autor: "Francisco", tema: "O amor na família", url: "https://www.vatican.va/content/francesco/pt/apost_exhortations/documents/papa-francesco_esortazione-ap_20160319_amoris-laetitia.html" },
  { nome: "Laudato Si'", tipo: "Encíclica", ano: 2015, autor: "Francisco", tema: "O cuidado da casa comum", url: "https://www.vatican.va/content/francesco/pt/encyclicals/documents/papa-francesco_20150524_enciclica-laudato-si.html" },
  { nome: "Evangelii Gaudium", tipo: "Exortação apostólica", ano: 2013, autor: "Francisco", tema: "O anúncio do Evangelho no mundo atual", url: "https://www.vatican.va/content/francesco/pt/apost_exhortations/documents/papa-francesco_esortazione-ap_20131124_evangelii-gaudium.html" },
  { nome: "Lumen Fidei", tipo: "Encíclica", ano: 2013, autor: "Francisco (com Bento XVI)", tema: "A luz da fé", url: "https://www.vatican.va/content/francesco/pt/encyclicals/documents/papa-francesco_20130629_enciclica-lumen-fidei.html" },
  { nome: "Verbum Domini", tipo: "Exortação apostólica", ano: 2010, autor: "Bento XVI", tema: "A Palavra de Deus na vida e na missão da Igreja", url: "https://www.vatican.va/content/benedict-xvi/pt/apost_exhortations/documents/hf_ben-xvi_exh_20100930_verbum-domini.html" },
  { nome: "Caritas in Veritate", tipo: "Encíclica", ano: 2009, autor: "Bento XVI", tema: "O desenvolvimento humano integral na caridade e na verdade", url: "https://www.vatican.va/content/benedict-xvi/pt/encyclicals/documents/hf_ben-xvi_enc_20090629_caritas-in-veritate.html" },
  { nome: "Spe Salvi", tipo: "Encíclica", ano: 2007, autor: "Bento XVI", tema: "A esperança cristã", url: "https://www.vatican.va/content/benedict-xvi/pt/encyclicals/documents/hf_ben-xvi_enc_20071130_spe-salvi.html" },
  { nome: "Sacramentum Caritatis", tipo: "Exortação apostólica", ano: 2007, autor: "Bento XVI", tema: "A Eucaristia, fonte e ápice da vida e da missão da Igreja", url: "https://www.vatican.va/content/benedict-xvi/pt/apost_exhortations/documents/hf_ben-xvi_exh_20070222_sacramentum-caritatis.html" },
  { nome: "Deus Caritas Est", tipo: "Encíclica", ano: 2005, autor: "Bento XVI", tema: "Deus é amor", url: "https://www.vatican.va/content/benedict-xvi/pt/encyclicals/documents/hf_ben-xvi_enc_20051225_deus-caritas-est.html" },
  { nome: "Ecclesia de Eucharistia", tipo: "Encíclica", ano: 2003, autor: "São João Paulo II", tema: "A Eucaristia na sua relação com a Igreja", url: "https://www.vatican.va/content/john-paul-ii/pt/encyclicals/documents/hf_jp-ii_enc_20030417_eccl-de-euch.html" },
  { nome: "Rosarium Virginis Mariae", tipo: "Carta apostólica", ano: 2002, autor: "São João Paulo II", tema: "O Rosário e os Mistérios Luminosos", url: "https://www.vatican.va/content/john-paul-ii/pt/apost_letters/2002/documents/hf_jp-ii_apl_20021016_rosarium-virginis-mariae.html" },
  { nome: "Fides et Ratio", tipo: "Encíclica", ano: 1998, autor: "São João Paulo II", tema: "As relações entre fé e razão", url: "https://www.vatican.va/content/john-paul-ii/pt/encyclicals/documents/hf_jp-ii_enc_14091998_fides-et-ratio.html" },
  { nome: "Evangelium Vitae", tipo: "Encíclica", ano: 1995, autor: "São João Paulo II", tema: "O valor e a inviolabilidade da vida humana", url: "https://www.vatican.va/content/john-paul-ii/pt/encyclicals/documents/hf_jp-ii_enc_25031995_evangelium-vitae.html" },
  { nome: "Ut Unum Sint", tipo: "Encíclica", ano: 1995, autor: "São João Paulo II", tema: "O empenho ecumênico", url: "https://www.vatican.va/content/john-paul-ii/pt/encyclicals/documents/hf_jp-ii_enc_25051995_ut-unum-sint.html" },
  { nome: "Veritatis Splendor", tipo: "Encíclica", ano: 1993, autor: "São João Paulo II", tema: "Os fundamentos da moral católica", url: "https://www.vatican.va/content/john-paul-ii/pt/encyclicals/documents/hf_jp-ii_enc_06081993_veritatis-splendor.html" },
  { nome: "Redemptor Hominis", tipo: "Encíclica", ano: 1979, autor: "São João Paulo II", tema: "Cristo, Redentor do homem", url: "https://www.vatican.va/content/john-paul-ii/pt/encyclicals/documents/hf_jp-ii_enc_04031979_redemptor-hominis.html" },
  { nome: "Humanae Vitae", tipo: "Encíclica", ano: 1968, autor: "São Paulo VI", tema: "A transmissão da vida e o amor conjugal", url: "https://www.vatican.va/content/paul-vi/pt/encyclicals/documents/hf_p-vi_enc_25071968_humanae-vitae.html" },
  { nome: "Divino Afflante Spiritu", tipo: "Encíclica", ano: 1943, autor: "Pio XII", tema: "O estudo da Sagrada Escritura", url: "https://www.vatican.va/content/pius-xii/pt/encyclicals/documents/hf_p-xii_enc_30091943_divino-afflante-spiritu.html" },
  { nome: "Providentissimus Deus", tipo: "Encíclica", ano: 1893, autor: "Leão XIII", tema: "Os estudos bíblicos", url: "https://www.vatican.va/content/leo-xiii/pt/encyclicals/documents/hf_l-xiii_enc_18111893_providentissimus-deus.html" },
  { nome: "Rerum Novarum", tipo: "Encíclica", ano: 1891, autor: "Leão XIII", tema: "A condição dos operários; início da Doutrina Social", url: "https://www.vatican.va/content/leo-xiii/pt/encyclicals/documents/hf_l-xiii_enc_15051891_rerum-novarum.html" },
];

/** Obras de referência para estudar a fé. */
export const REFERENCIA: Documento[] = [
  { nome: "Compêndio do Catecismo", tipo: "Catecismo", ano: 2005, autor: "Bento XVI", tema: "O Catecismo em perguntas e respostas, para estudar e memorizar", url: "https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_po.html" },
  { nome: "Compêndio da Doutrina Social da Igreja", tipo: "Compêndio", ano: 2004, tema: "Trabalho, família, política, economia e paz à luz do Evangelho", url: "https://www.vatican.va/roman_curia/pontifical_councils/justpeace/documents/rc_pc_justpeace_doc_20060526_compendio-dott-soc_po.html" },
  { nome: "Código de Direito Canônico", tipo: "Código", ano: 1983, autor: "São João Paulo II", tema: "As leis que organizam a vida da Igreja latina", url: "https://www.vatican.va/archive/cdc/index.htm" },
  { nome: "Fidei Depositum", tipo: "Constituição apostólica", ano: 1992, autor: "São João Paulo II", tema: "A publicação do Catecismo da Igreja Católica", url: "https://www.vatican.va/content/john-paul-ii/pt/apost_constitutions/documents/hf_jp-ii_apc_19921011_fidei-depositum.html" },
];
