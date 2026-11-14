# Conexão Católica (conexaocatolica.com)

Portal de rádio, podcasts, notícias e liturgia da Rádio Conexão Católica, feito com Next.js 16.

## Rodar no computador

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # versão de produção
```

## Conceito

**conexaocatolica.com** é o portal guarda-chuva, no modelo da Globo: notícias, eventos, liturgia e podcasts na capa, e as rádios como produtos com página própria.

- `/radio/sao-paulo`: landing da Rádio Conexão Católica São Paulo (play oficial Hoost, tocando agora, programação, história, missão, notícias e eventos de SP)
- `/radio/litoral`: landing da Rádio Conexão Católica Litoral (play, programação, notícias da Diocese de Santos, eventos, paróquias)
- `/radio`: escolha entre as duas rádios
- O seletor **São Paulo | Litoral** fica no cabeçalho, no player e no cartão de rádios, e a escolha é lembrada.

## De onde vem cada conteúdo

| Editoria | Fontes |
| --- | --- |
| Igreja | Vatican News, CNBB, Aleteia, RCC Brasil, Canção Nova |
| Brasil, Mundo | Canção Nova (pela categoria de cada matéria), Vatican News, CNBB |
| São Paulo | Canção Nova São Paulo, Arquidiocese de SP, Diocese de São Miguel Paulista |
| Litoral | Diocese de Santos |
| Esporte, Cinema, Entretenimento, Educação | Bing Notícias e Google Notícias restritos a veículos católicos, filtrados pelo título |
| Eventos | Canção Nova SP (categoria eventos) e matérias de retiros, encontros, festas e romarias de todas as fontes |

Rádio: AzuraCast/Hoost (`cast5.hoost.com.br`). Liturgia: `liturgia.up.railway.app`.

## Atualização e imagens das notícias

- **A cada 5 minutos** o portal relê todas as fontes. Quem está com a capa ou uma editoria aberta vê o aviso **"X notícias novas · Atualizar"** (consulta `/api/ultimas` a cada 90 s e quando a aba volta a ficar visível).
- **Imagem oficial:** se o RSS não traz foto, o portal busca a imagem de compartilhamento (`og:image`) da própria matéria. Links do Google Notícias são convertidos no endereço real antes. Aleteia usa o padrão `aleteia.org/api/og-image`; Canção Nova SP usa as miniaturas das listagens do site (`src/lib/news.ts`, `LISTINGS`).
- Cada imagem encontrada fica guardada por 7 dias (endereço real do Google: 30 dias); falhas ficam só 5 minutos, para tentar de novo. Se o Google responder "muitas requisições", o portal pausa as consultas a ele por 15 minutos.
- A lista espera no máximo 20 s pelas imagens (`ENRICH_BUDGET_MS`); o que não chegar entra na atualização seguinte. Matérias que não têm foto própria no site de origem mostram o ícone da rádio.

A cor litúrgica do dia muda a faixa do topo, o player e os destaques do portal inteiro.

## Tarefas comuns

**Dar ao Litoral um sinal próprio:** em `src/lib/site.ts`, no bloco `litoral`, preencha `stream` e `nowPlayingApi`. Enquanto estiverem vazios, o Litoral retransmite São Paulo e o portal avisa isso ao ouvinte.

**Adicionar uma fonte de notícias:** acrescente o RSS em `SOURCES` em `src/lib/news.ts`, com a editoria.

**Adicionar um podcast próprio:** em `src/lib/podcasts.ts`, acrescente o feed em `PODCASTS` com `own: true`.

**Mudar a programação:** edite os horários em `src/lib/site.ts`.

## Bíblia, loja e destaques

- **Bíblia (`/biblia`)**: 73 livros, tradução Ave-Maria, gerada do repositório `fidalgobr/bibliaAveMariaJSON` com `node scripts/gerar-biblia.mjs` (um arquivo por livro em `public/biblia/`). Salmos na numeração grega da Ave-Maria (ex.: "O Senhor é meu pastor" = Sl 22). Versículo do dia em `src/components/biblia/VerseOfDay.tsx`.
- **Loja (`/loja`)**: catálogo em `src/lib/loja.ts` (fotos em `public/loja/`). O carrinho monta o pedido e envia pelo WhatsApp da rádio; preço `null` = sob consulta. Para pagamento online, a recomendação é migrar para Shopify pela Vercel.
- **Destaque da capa**: ENF 2027 em `src/components/destaques/EnfFeature.tsx`. Depois do evento (24/01/2027), remova `<EnfFeature />` de `src/app/page.tsx`.
- **Banners do site da rádio** (`public/banners/`): app, Pousada São José de Anchieta (marcado como patrocínio), Catedral e loja. Configuração em `src/components/PromoBanner.tsx`.

## SEO

O portal gera `sitemap.xml`, `robots.txt` e dados estruturados do Google (NewsMediaOrganization, WebSite com busca, NewsArticle em cada matéria e RadioStation nas rádios). Depois de publicar, cadastre o domínio no Google Search Console e envie o sitemap.

## Player oficial da Hoost

O player HoostCast da Rádio Conexão Católica São Paulo fica em `src/components/player/HoostRadio.tsx` (cores e opções no objeto `CONFIG`). Ele aparece na coluna lateral da capa (tablet e computador), logo abaixo da manchete no celular e no topo da página da Rádio. O mesmo player é reaproveitado entre as páginas, então o áudio não para ao navegar. Se ele e o player do portal forem acionados, um pausa o outro (`src/lib/media-coordinator.ts`).

## Tamanhos de tela

- **Celular (até 767px):** formato de app, com barra de abas embaixo, play ao vivo no centro, mini player flutuante e manchetes em carrossel. Pode ser instalado na tela inicial ("Adicionar à tela inicial").
- **Tablet (768 a 1023px):** menu completo em linha e coluna lateral em duas colunas.
- **Notebooks (1024 a 1535px):** conteúdo em 1240px.
- **Monitores grandes (1536px ou mais):** conteúdo em 1400px.

## Publicar

O projeto está pronto para a Vercel: `npm i -g vercel` e depois `vercel` dentro desta pasta. Depois, aponte o domínio `radioconexaocatolica.com.br` (ou um subdomínio como `portal.`) nas configurações do projeto.
