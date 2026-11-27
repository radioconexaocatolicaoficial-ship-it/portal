/**
 * Explicação de cada trecho do Catecismo, com palavras do portal (não é o texto do Catecismo).
 * Aparece no modal da aba Catecismo; o texto oficial completo fica no site da Santa Sé.
 */
export type Resumo = { resumo: string; pontos: string[] };

export const RESUMOS: Record<string, Resumo> = {
  "Prólogo": {
    resumo: "Deus criou o ser humano para participar da sua vida feliz e, por isso, vem ao seu encontro. O Prólogo explica para que serve o Catecismo e como ele está organizado.",
    pontos: ["O sentido da vida é conhecer e amar a Deus", "A missão da Igreja de ensinar a fé", "As quatro partes: crer, celebrar, viver e rezar"],
  },
  "O homem é capaz de Deus": {
    resumo: "Todo coração humano tem sede de Deus. Pela criação e pela consciência, a razão pode reconhecer que Deus existe, embora precise da Revelação para conhecê-lo de perto.",
    pontos: ["O desejo de Deus está inscrito no coração humano", "Caminhos para conhecer Deus: o mundo e a pessoa", "Como falar de Deus com palavras humanas"],
  },
  "Deus vem ao encontro do homem: a Revelação e a Escritura": {
    resumo: "Deus se dá a conhecer aos poucos, por meio de alianças, até falar plenamente em Jesus Cristo. Essa Revelação chega a nós pela Tradição e pela Sagrada Escritura, interpretadas pela Igreja.",
    pontos: ["As etapas da Revelação até Cristo", "Tradição e Escritura, uma só fonte", "Como ler a Bíblia na fé da Igreja"],
  },
  "A resposta do homem a Deus: a fé": {
    resumo: "Diante de Deus que se revela, a resposta é a fé: confiar nele e acolher o que Ele revelou. Abraão e Maria são os grandes modelos dessa obediência confiante.",
    pontos: ["Crer é dom de Deus e ato livre da pessoa", "Os modelos da fé: Abraão e Maria", "Crer pessoalmente e crer com a Igreja"],
  },
  "Os símbolos da fé": {
    resumo: "Desde o início a Igreja resumiu a fé em fórmulas curtas, os Credos, professadas no Batismo e rezadas por todos.",
    pontos: ["O que é um Símbolo da fé", "O Credo dos Apóstolos e o de Niceia-Constantinopla", "O Credo em três partes: Pai, Filho e Espírito Santo"],
  },
  "Creio em Deus Pai": {
    resumo: "O primeiro artigo do Credo fala de Deus uno e trino, Pai todo-poderoso e Criador de todas as coisas, e da queda do ser humano pelo pecado, com a promessa da salvação.",
    pontos: ["A Santíssima Trindade", "A criação, os anjos e o ser humano", "O pecado original e a promessa do Salvador"],
  },
  "Creio em Jesus Cristo, Filho único de Deus": {
    resumo: "Jesus é o Filho eterno de Deus que se fez homem no seio da Virgem Maria. Aqui se percorrem sua vida, paixão, morte, ressurreição e ascensão, e a espera de sua volta gloriosa.",
    pontos: ["Verdadeiro Deus e verdadeiro homem", "Os mistérios da vida de Cristo", "Paixão, Ressurreição e a vinda gloriosa"],
  },
  "Creio no Espírito Santo, na Igreja e na vida eterna": {
    resumo: "O Espírito Santo dá vida à Igreja, una, santa, católica e apostólica. O Credo termina com a comunhão dos santos, o perdão dos pecados, a ressurreição e a vida eterna.",
    pontos: ["Quem é o Espírito Santo", "A Igreja, Corpo de Cristo, e Maria, sua Mãe", "A ressurreição da carne e a vida eterna"],
  },
  "Introdução: por que a Liturgia": {
    resumo: "A Liturgia é a obra de Deus em que a Igreja celebra o mistério da salvação. É nela que a salvação de Cristo chega até nós hoje.",
    pontos: ["O que significa a palavra Liturgia", "A Liturgia como fonte de vida", "Oração e catequese ligadas à Liturgia"],
  },
  "O mistério pascal no tempo da Igreja": {
    resumo: "Na Liturgia age a Santíssima Trindade: o Pai é bendito, Cristo atua e o Espírito Santo torna presente o que Jesus fez. Os sacramentos são sinais eficazes dessa graça.",
    pontos: ["A obra do Pai, do Filho e do Espírito", "O que são os sacramentos", "Os sacramentos e a salvação"],
  },
  "A celebração sacramental do mistério pascal": {
    resumo: "Quem celebra é toda a Igreja, unida a Cristo. A Liturgia usa sinais, palavras, cantos, imagens e tempos, como o domingo e o ano litúrgico.",
    pontos: ["Quem celebra e como celebra", "O domingo e o ano litúrgico", "A igreja, o altar e os lugares da celebração"],
  },
  "Os sacramentos da iniciação: Batismo, Confirmação e Eucaristia": {
    resumo: "Pelo Batismo nascemos para a vida nova, pela Confirmação somos fortalecidos pelo Espírito Santo e pela Eucaristia somos alimentados com o Corpo e o Sangue de Cristo.",
    pontos: ["Batismo: vida nova e filiação divina", "Confirmação: o dom do Espírito Santo", "Eucaristia: fonte e ápice da vida cristã"],
  },
  "Os sacramentos de cura: Penitência e Unção dos Enfermos": {
    resumo: "Cristo, médico das almas e dos corpos, continua a curar pela Igreja: na Confissão perdoa os pecados e na Unção conforta e fortalece quem está doente.",
    pontos: ["A conversão e o perdão na Confissão", "Os atos do penitente e a absolvição", "A Unção dos Enfermos e seus efeitos"],
  },
  "Os sacramentos do serviço: Ordem e Matrimônio": {
    resumo: "Dois sacramentos voltados para a salvação dos outros: a Ordem, que consagra bispos, padres e diáconos, e o Matrimônio, aliança de amor fiel entre homem e mulher.",
    pontos: ["Os três graus da Ordem", "O Matrimônio no plano de Deus", "A família como igreja doméstica"],
  },
  "Outras celebrações: sacramentais e exéquias": {
    resumo: "Bênçãos, objetos e gestos sagrados, os sacramentais, ajudam a santificar a vida. As exéquias acompanham o cristão em sua passagem para Deus.",
    pontos: ["O que são os sacramentais", "A piedade popular", "O funeral cristão"],
  },
  "Introdução: a vida nova": {
    resumo: "Quem foi salvo por Cristo é chamado a viver de modo novo, como filho de Deus, guiado pelo Espírito Santo.",
    pontos: ["A dignidade de filho de Deus", "A vida moral como resposta ao amor", "Cristo como caminho"],
  },
  "A dignidade da pessoa humana": {
    resumo: "Criado à imagem de Deus e chamado à felicidade, o ser humano é livre e responsável. A consciência, as virtudes e a luta contra o pecado fazem parte desse caminho.",
    pontos: ["As bem-aventuranças e a felicidade", "Liberdade, consciência e virtudes", "O que é o pecado"],
  },
  "A comunidade humana": {
    resumo: "A pessoa é feita para viver em comunidade. A sociedade deve servir à pessoa, buscar o bem comum e promover a justiça e a solidariedade.",
    pontos: ["Pessoa e sociedade", "Autoridade e bem comum", "Justiça social e solidariedade"],
  },
  "A salvação de Deus: a lei e a graça": {
    resumo: "Deus nos educa pela lei moral e nos salva pela graça. Justificação, mérito e santidade são obra do amor de Deus que nos transforma; a Igreja é mãe e mestra nesse caminho.",
    pontos: ["A lei natural e a Lei de Deus", "Graça e justificação", "A santidade cristã"],
  },
  "Os Dez Mandamentos": {
    resumo: "Os Mandamentos mostram o caminho da vida. Jesus os resume no amor a Deus e ao próximo.",
    pontos: ["O que o Mestre responde ao jovem rico", "O Decálogo na Escritura e na Tradição", "A unidade dos Mandamentos"],
  },
  "Amarás o Senhor teu Deus (1º ao 3º)": {
    resumo: "Os três primeiros Mandamentos falam do amor a Deus: adorar só a Ele, respeitar seu nome e santificar o dia do Senhor.",
    pontos: ["Adoração, fé, esperança e caridade", "O respeito ao nome de Deus", "O domingo, dia do Senhor"],
  },
  "Amarás o teu próximo (4º ao 10º)": {
    resumo: "Os outros Mandamentos tratam do amor ao próximo: a família, a vida, a castidade, os bens, a verdade e a pureza do coração.",
    pontos: ["Família e autoridade (4º)", "Vida, castidade e bens (5º ao 7º)", "Verdade e desejos do coração (8º ao 10º)"],
  },
  "O que é a oração": {
    resumo: "A oração é elevar a alma a Deus, um encontro de amor em que Deus nos procura primeiro. É dom, aliança e comunhão.",
    pontos: ["Oração como dom de Deus", "Oração como aliança", "Oração como comunhão"],
  },
  "A revelação da oração": {
    resumo: "Na Bíblia vemos como se rezou: de Abraão aos profetas e salmos, até Jesus, que reza ao Pai e ensina a rezar, e Maria e a Igreja nascente.",
    pontos: ["A oração no Antigo Testamento e nos Salmos", "Jesus reza e ensina a rezar", "Bênção, pedido, intercessão, ação de graças e louvor"],
  },
  "A tradição da oração": {
    resumo: "A Igreja aprende a rezar com o Espírito Santo, nas fontes da Palavra, da Liturgia e das virtudes, em comunhão com Maria e os santos.",
    pontos: ["As fontes da oração", "Rezar ao Pai, a Jesus e ao Espírito Santo", "Mestres e lugares de oração"],
  },
  "A vida de oração": {
    resumo: "Há várias expressões de oração: vocal, meditação e contemplação. O Catecismo trata também das dificuldades e do combate da oração.",
    pontos: ["Oração vocal, meditação e contemplação", "Distrações e secura", "Rezar sem cessar"],
  },
  "A oração do Senhor: o Pai-Nosso": {
    resumo: "O Pai-Nosso é o resumo de todo o Evangelho. O Catecismo explica a invocação e cada um dos sete pedidos que Jesus nos ensinou.",
    pontos: ["Pai nosso que estais nos céus", "Os sete pedidos", "O Amém final"],
  },
};
