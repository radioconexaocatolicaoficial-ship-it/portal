# Auditoria de SEO — Conexão Católica (conexaocatolica.com)

Primeira auditoria: 28/11/2026 · Configuração oficial do projeto: 29/11/2026 · Branch `novo-design` (publicado também em `main`)

## Resumo

- **Domínio oficial único**: `https://conexaocatolica.com/`. `www` agora redireciona com **308** para o domínio sem `www`; `http` já ia para `https` (hospedagem).
  Canonical, sitemap, robots, Open Graph e JSON-LD usam só esse domínio (o endereço de teste da Vercel saiu do código).
- **Marca oficial "Conexão Católica"** em títulos, Open Graph e dados estruturados; "Rádio Conexão Católica" passou a nome alternativo (a rádio continua citada como dona do portal).
- **Uma intenção de busca por página** (sem canibalização): mapa de palavras-chave abaixo; títulos novos na capa, notícias, editorias, liturgia, Bíblia e rádio.
- **Endereços pedidos** (`/espaco-do-musico`, `/liturgia/evangelho-do-dia`, `/noticias/vaticano`, `/loja/tercos`…) redirecionam para as páginas que **já existem**; nenhuma página artificial foi criada.
- **Notícias de outras fontes identificadas como tal**: caixa "Conteúdo de {fonte}", trechos em citação (`<blockquote cite>`) e link para a íntegra.
- **Arquivo de notícias (30 dias)**: notícia que sai da lista atual continua abrindo — fim das URLs do sitemap que viravam 404 (eram 13 a 19 por rastreamento; agora 0).
- **Página nova `/expediente`** e seções "Nossa história" e "Equipe e autores" em `/sobre`.
- Identidade visual intacta (logo, cores, fontes, mascote, player, layout e navegação não foram alterados).

## Mapa de palavras-chave (uma página por intenção)

| Intenção de busca | Página que responde | Título |
|---|---|---|
| marca, "portal católico" | `/` | Conexão Católica: portal católico com rádio, notícias e liturgia |
| notícias católicas, Papa, Vaticano | `/noticias` | Notícias católicas de hoje: Papa e Vaticano |
| notícias da Igreja / Vaticano (editoria) | `/noticias/igreja` | Notícias da Igreja Católica e do Vaticano |
| notícias locais (dioceses, litoral) | `/conexaonoticias` | Notícias da sua diocese e do litoral |
| notícias católicas de São Paulo | `/conexaosaopaulo` | Notícias católicas de São Paulo |
| liturgia diária, Evangelho do dia | `/liturgia` | Liturgia diária: Evangelho e leituras de hoje |
| Bíblia online | `/biblia/app` | Bíblia Sagrada online: ler e ouvir os 73 livros |
| rádio católica ao vivo | `/radio/sao-paulo` | Rádio católica ao vivo: ouça agora |
| a rádio (história, programação) | `/radio` | Rádio Conexão Católica: história e programação |
| eventos católicos | `/eventos` | Eventos católicos perto de você |
| horário de missa | `/missas` | Horários de missa perto de você |
| cifras e cantos da missa | `/musicos` | Espaço do Músico: cifras e cantos da missa |
| formação católica | `/formacao` | Formação católica |
| loja católica, terços, livros | `loja.conexaocatolica.com` | (repositório da loja) |

`/liturgiadiaria` (liturgia dentro da Formação) mostra o mesmo conteúdo de `/liturgia`: ganhou canonical para `/liturgia` e saiu do sitemap.

---

## 1. Domínio e marca

**URLs analisadas** (produção, 29/11): `http://conexaocatolica.com` → 301 → `https://conexaocatolica.com` ✓ · `https://conexaocatolica.com` 200 ✓ ·
`http://www.conexaocatolica.com` → 301 → `https://www.conexaocatolica.com` · `https://www.conexaocatolica.com` **200 (duplicado)**.

**Problemas**: a versão `www` respondia 200 com o mesmo conteúdo (duas versões do site); o endereço do site no código caía no domínio da Vercel quando a variável não existia;
nome da organização nos dados estruturados era "Rádio Conexão Católica", diferente da marca oficial.

**Correções**:
- `next.config.ts`: redirecionamento permanente (308) de qualquer caminho em `www.conexaocatolica.com` para `https://conexaocatolica.com/<mesmo caminho e parâmetros>`.
- `src/lib/site.ts`: endereço padrão `https://conexaocatolica.com` (pode ser trocado só por `NEXT_PUBLIC_SITE_URL`).
- `src/app/layout.tsx`: título padrão, modelo `%s | Conexão Católica`, `applicationName` e `og:site_name` "Conexão Católica"; descrição nova.
- `src/lib/seo.tsx`: `NewsMediaOrganization` com nome "Conexão Católica", nomes alternativos "Rádio Conexão Católica" e "Web Rádio Conexão Católica",
  `areaServed` Brasil, `knowsLanguage` pt-BR. `WebSite` com o mesmo nome.
- `src/lib/seo-paginas.ts`: quando o título já tem a marca (ex.: `/sobre`, `/radio`), o sufixo "| Conexão Católica" não é repetido.

**Testes**: `seo-status` confirma `www.conexaocatolica.com/noticias?x=1` → 308 → `https://conexaocatolica.com/noticias?x=1`. Rastreamento: nenhum título com a marca repetida.

**Pendências externas**: o DNS/hospedagem precisa entregar o `www` para o aplicativo (o redirecionamento está no app). Depois de publicar, conferir com
`curl -I https://www.conexaocatolica.com/` (esperado 308). Se a variável `NEXT_PUBLIC_SITE_URL` existir no servidor, ela deve ser exatamente `https://conexaocatolica.com`.

## 2. Homepage (`/`)

**Problemas**: título começava pelo nome antigo e disputava "rádio católica ao vivo" com `/radio/sao-paulo`.
**Correções**: título "Conexão Católica: portal católico com rádio, notícias e liturgia" (absoluto, sem sufixo); descrição com notícias, Papa Leão XIV, rádio 24h, liturgia, Bíblia, eventos e loja.
**Palavras-chave**: Conexão Católica, portal católico.
**Testes**: 200, canonical `https://conexaocatolica.com`, um `<h1>`, JSON-LD Organization + WebSite válidos.

## 3. Notícias individuais (`/noticia/<id>/<slug>`)

**Problemas**:
1. As editorias por tema (esporte, cinema, entretenimento, educação, saúde) vêm de buscas que mudam a cada consulta: a notícia saía da lista e a URL (já no sitemap ou no Google) passava a dar 404.
2. Resumos de outras fontes podiam parecer reportagem do portal.

**Correções**:
- `src/lib/arquivo-noticias.ts` (novo): toda notícia publicada é guardada por 30 dias (máx. 2.000) em `arquivo-noticias.json` na pasta de dados persistente (a mesma que sobrevive às publicações na Hostinger).
  `getArticle()` procura primeiro na lista atual e depois no arquivo; `/api/rotas` (usada pelo proxy para decidir 404/308) inclui os ids arquivados. Depois de 30 dias a URL volta a dar 404 de verdade.
- `/api/rotas` agora é dinâmica (`await connection()`): antes era gerada no build e servida desatualizada.
- Página da notícia: matéria própria mostra "Reportagem da Rádio Conexão Católica."; matéria externa mostra a caixa
  "Conteúdo de {fonte}. Esta página traz o título, um resumo e trechos da matéria publicada originalmente por {fonte}{, escrita por autor}. A reportagem não é da Conexão Católica: leia a íntegra na fonte",
  com link para a política editorial. Os trechos ficam em `<blockquote cite="link original">` (citação preservada, com origem). Autor só aparece quando a fonte informa — nenhum foi inventado.
- Não aparece mais resumo ou citação vazia quando a fonte não manda texto.
- `og:site_name` e alt da imagem padrão com a marca oficial.
- Já existentes e mantidos: `NewsArticle` com `isBasedOn` (link original), autor real, `dateModified`; 308 para slug errado; 404 para id inexistente.

**Discover / Google Notícias**: `max-image-preview:large` liberado no robots do site; `upscale()` em `src/lib/news.ts` troca miniaturas do WordPress (`-300x200`) pela foto original da fonte,
que normalmente tem 1200 px ou mais. Não há como garantir 1200 px quando a fonte só publica imagem menor — não foram criadas imagens. Nenhuma inclusão no Discover/Notícias é prometida.

**Testes**: 5 notícias arquivadas (fora da lista atual) abriram com 200 (após 308 para o slug certo); id inexistente → 404; caixa de origem e `blockquote` presentes no HTML; sem rolagem horizontal em 390 e 1366 px.

**Pendências**: decisão editorial sobre conteúdo agregado (manter / resumo curto / `noindex` nas externas) continua aberta (ver "Problemas não resolvidos").
Algumas buscas por tema trazem notícias antigas (ex.: matéria da CNBB de 2016 na editoria Cinema) — a data real aparece na página; filtrar por idade é decisão editorial.

## 4. Editorias (`/noticias/<editoria>`)

**URLs analisadas**: igreja, brasil, mundo, esporte, entretenimento, cinema, educacao, saude; `/conexaonoticias`, `/conexaosaopaulo`.
**Problemas**: títulos genéricos e parecidos entre si.
**Correções**: título e descrição próprios por editoria (`SEO_EDITORIA` em `src/app/noticias/[editoria]/page.tsx`) — ex.: "Notícias da Igreja Católica e do Vaticano", "Igreja no Brasil: notícias católicas",
"Filmes e séries católicos: notícias". `/noticias/vaticano` → 308 → `/noticias/igreja` (o Vaticano é coberto pela editoria Igreja; não foi criada página duplicada).
Mantidos (decisão anterior do responsável): `/noticias/sao-paulo` → `/conexaosaopaulo` e a editoria litoral em `/conexaonoticias#conexao-litoral`.
**Testes**: todas 200 com canonical próprio; editoria inexistente → 404; nenhum título repetido.

## 5. Liturgia (`/liturgia`)

**Problemas**: `/liturgia` e `/liturgiadiaria` disputavam "liturgia diária" com o mesmo conteúdo.
**Correções**: `/liturgia` é a página principal ("Liturgia diária: Evangelho e leituras de hoje"); `/liturgiadiaria` com canonical para `/liturgia` e fora do sitemap (continua funcionando no menu Formação).
`/liturgia/evangelho-do-dia` → 308 → `/liturgia#evangelho` e `/liturgia/salmo-do-dia` → `/liturgia#salmo` (o Evangelho e o salmo estão na mesma página; não foi criada página separada com o mesmo texto).
`/espaco-liturgico` → `/liturgia` (já existia).
**Palavras-chave**: liturgia diária, Evangelho do dia, leituras de hoje.

## 6. Bíblia (`/biblia/app`)

**Correções**: título "Bíblia Sagrada online: ler e ouvir os 73 livros" e Open Graph próprio. `/biblia` e `/bibliacatolica` continuam 307 para `/biblia/app`.
**Não criado**: `/biblia/novo-testamento` e páginas por livro — o leitor é um app de uma página só; criar essas URLs exigiria conteúdo próprio por livro (fica como possível etapa futura).

## 7. Rádios e podcasts

**URLs analisadas**: `/radio`, `/radio/sao-paulo`, `/radio/litoral`, `/podcasts`, `/podcasts/<slug>`.
**Correções**: `/radio/sao-paulo` foca "rádio católica ao vivo"; `/radio` foca a rádio da marca (história e programação). JSON-LD `RadioStation` mantido.
**Pendência**: a Rádio Conexão Litoral está fora do ar; `/radio/litoral` segue com 307 (temporário) para `/radio`. Quando voltar, retirar o redirecionamento.

## 8. Eventos (`/eventos`, `/baixada-santista`, `/missas`)

**Situação**: os eventos vêm de agendas de terceiros (dioceses, Diocese de Santos, litoral) e cada cartão leva para a página original. Títulos próprios mantidos
("Eventos católicos perto de você", "Diocese de Santos: missas e agenda", "Horários de missa perto de você").
**Não criado**: páginas `/eventos/<nome-do-evento>` — não há conteúdo próprio por evento (seriam cópias das agendas de origem). Dados estruturados `Event` só fazem sentido quando houver página própria por evento.

## 9. Formação e Espaço do Músico

**URLs**: `/formacao`, `/catequese`, `/pastorais`, `/formacaomusicos`, `/musicos`, `/musicas/<nome>`, `/musicas/dia/<data>`, `/terco`.
**Correções**: `/espaco-do-musico` → 308 → `/musicos`. Open Graph das letras com a marca oficial. Letras continuam fora do sitemap (ver pendências).

## 10. Loja (`loja.conexaocatolica.com`)

**Correções no portal**: `/loja/tercos`, `/loja/livros`, `/loja/vestuario`, `/loja/acessorios` → 307 para a categoria correspondente da loja; `/loja/camisetas` → categoria vestuário.
Temporário (307) porque as categorias são controladas pelo painel da loja e podem mudar.
**Pendência**: a loja é outro repositório (já tem robots, sitemap, `Product` e páginas de política); não foi reauditada nesta etapa. Selo Ebit: aguardando o código.

## 11. Páginas institucionais

| Página | Situação |
|---|---|
| Sobre | `/sobre` — "Sobre a Conexão Católica", com seções **Nossa história** (`#nossa-historia`) e **Equipe e autores** (`#equipe`) |
| Nossa história | seção de `/sobre` (não foi criada página separada com o mesmo texto) |
| Equipe e autores | seção de `/sobre` + `/expediente` |
| Expediente | **nova** `/expediente`: publicação, direção, jornalismo, desenvolvimento e contatos — só com dados que já estavam no site |
| Contato | `/contato` |
| Política editorial | `/politica-editorial` (com correções em `#correcoes`) |
| Privacidade | `/politica-de-privacidade` |

Rodapé e menu institucional atualizados ("Sobre a Conexão Católica", "Expediente · Política editorial · Privacidade"). Nenhum vínculo institucional, patrocínio, endosso, CNPJ, endereço ou credencial foi inventado.

---

## Testes realizados (29/11/2026, servidor local de produção)

- `npx tsc --noEmit` sem erros; `npm run build` concluído.
- `node scripts/seo-status.mjs http://localhost:3002`: **todos os casos corretos** — 200 nas páginas válidas e em `/expediente`; 404 nos endereços inexistentes;
  308 em slug errado de notícia, `/diocese-de-santos`, `/noticias/sao-paulo`, `/espaco-do-musico`, `/liturgia/evangelho-do-dia`, `/noticias/vaticano` e no `www`;
  307 em `/radio/litoral`, `/biblia`, `/loja/tercos` e `/loja/camisetas`; sem `X-Powered-By`.
- `node scripts/seo-crawl.mjs http://localhost:3002 750`: **750 páginas, todas 200**; 447 URLs no sitemap, **todas 200**; nenhum título repetido, sem descrição, `<h1>` errado,
  link vazio ou imagem sem alt. Únicos avisos, de propósito: `/busca` e `/terco/app` com `noindex` (e `/terco/app` com canonical para `/terco`).
- Notícias fora da lista atual abrem pelo arquivo (200); id inexistente → 404.
- Playwright (390 e 1366 px): notícia com caixa de origem, `/expediente` e `/sobre` sem rolagem horizontal.

### Comparativo histórico do rastreamento

| Indicador | 28/11 antes | 28/11 depois | 29/11 |
|---|---|---|---|
| Páginas rastreadas | 504 | 702 | 750 |
| URLs no sitemap | 305 | 447 | 447 |
| URLs do sitemap que não respondem 200 | 12 (soft 404) | 0 (mas 13–19 em rastreamentos seguintes) | 0 (com arquivo de notícias) |
| Páginas sem exatamente um `<h1>` | 178 | 0 | 0 |
| Títulos repetidos | 11 | 0 | 0 |

Lighthouse (celular, simulado, 28/11): `/` desempenho 59 · `/noticias` 43 · `/sobre` 78; acessibilidade 96–100; boas práticas e SEO 100.

## Histórico — correções da primeira auditoria (28/11/2026)

- **404 de verdade** em vez de "soft 404" (`src/proxy.ts`, `/api/rotas`, `/nao-encontrada`): páginas em streaming saíam 200 com `notFound()`; o proxy confere antes e responde 404.
- **Uma URL por notícia**: slug errado → 308. `generateStaticParams` só com matérias próprias.
- **Sitemap** sem datas inventadas; inclusão das páginas institucionais e do calendário de músicas; `robots.ts` bloqueia `/busca` e `/admin/`.
- **Letras de música renderizadas no servidor** (`<h1>`, letra e cifra no HTML).
- **Metadados e JSON-LD**: `NewsArticle` completo, `BreadcrumbList`, organização com `contactPoint`, `publishingPrinciples`, `correctionsPolicy`, `sameAs` só com redes reais;
  verificação do Google por `GOOGLE_SITE_VERIFICATION`.
- **Páginas institucionais** `/sobre`, `/contato`, `/politica-editorial`, `/politica-de-privacidade`; página 404 com busca e atalhos.
- **Segurança**: `poweredByHeader: false`; login do painel não mostra mais o caminho do servidor; mantidos HSTS, CSP, cookies `HttpOnly; Secure`, limite de tentativas.

## Problemas não resolvidos (precisam de decisão ou de terceiros)

1. **Peso das imagens das notícias** (maior impacto no desempenho): fotos originais das fontes com até 1,3 MB. Recomendado otimizar no servidor (`next/image` com lista de domínios ou CDN de imagens) — decisão por causa do uso de CPU na Hostinger.
2. **LCP da capa**: fundo decorativo do topo (`.hero-bg`) atrasado por JavaScript no celular.
3. **Conteúdo agregado**: notícias externas já identificadas como tal, mas o Google pode tratá-las como duplicadas. Opções: manter, resumo curto ou `noindex` nas externas. **Decisão editorial.**
4. **Letras de música fora do sitemap** (~5.600 páginas indexáveis de repertório importado) até ver o comportamento no Search Console.
5. **Autores**: páginas de autor para Aurélio Batista e Vanessa Castelão dependem de biografias aprovadas por eles.
6. **Textos institucionais** (incluindo o novo Expediente) devem ser revisados por uma pessoa; privacidade por responsável jurídico. CNPJ/razão social/endereço não foram inventados.
7. **`ADMIN_SENHA`**: configurar no servidor para o painel da Baixada Santista.
8. **`npm audit`**: 4 alertas "high" do `zod` antigo dentro de `@vercel/blob`; correção exige troca de versão com quebra.
9. **Contraste** apontado no selo "ao vivo" e em texto sobre foto (falso positivo provável).
10. **`/biblia` e `/bibliacatolica`** com 307; trocar para permanente se a página `/biblia` antiga não for mais usada.
11. **Rádio Litoral fora do ar** (`/radio/litoral` 307 temporário).
12. **`www`**: depende do DNS/hospedagem encaminhar o `www` para o app (ver seção 1).
13. **Arquivo de notícias** começa vazio em cada servidor novo; nas primeiras horas após publicar, notícias antigas que já saíram da lista ainda podem dar 404.

## Search Console e Google Notícias — o que fazer manualmente (sem acesso por aqui)

1. Propriedade **Domínio** `conexaocatolica.com` (DNS TXT) ou **Prefixo de URL** `https://conexaocatolica.com/` (sem `www`). Se usar metatag, colocar o código em `GOOGLE_SITE_VERIFICATION` e publicar.
2. Enviar `https://conexaocatolica.com/sitemap.xml`.
3. Inspeção de URL: pedir indexação de `/`, `/noticias`, `/liturgia`, `/biblia/app`, `/radio/sao-paulo`, `/eventos`, `/sobre`, `/expediente` e uma notícia própria recente.
4. Acompanhar em **Páginas**: "Soft 404", "Página com redirecionamento" (esperado para `www` e aliases), "Duplicada sem canônica" (`/liturgiadiaria` deve aparecer como "Alternativa com canônica").
5. Core Web Vitals do celular (dados reais em ~28 dias).
6. [Publisher Center](https://publishercenter.google.com/): cadastrar "Conexão Católica" com sobre, expediente, contato e política editorial.
7. Pedir indexação **não garante** indexação: só considerar indexado o que aparecer como "A URL está no Google".

## Checklist dos próximos 7 dias

- [ ] **Dia 1** — Publicar e rodar `node scripts/seo-status.mjs https://conexaocatolica.com`; conferir `curl -I https://www.conexaocatolica.com/` (308).
- [ ] **Dia 1** — Search Console: verificar o domínio sem `www` e enviar o sitemap. Configurar `ADMIN_SENHA` se ainda não estiver.
- [ ] **Dia 2** — Revisão humana de `/sobre`, `/expediente`, `/contato`, `/politica-editorial` e (jurídica) `/politica-de-privacidade`.
- [ ] **Dia 2** — Testar 5 notícias no [Teste de pesquisa aprimorada](https://search.google.com/test/rich-results).
- [ ] **Dia 3** — Decidir sobre conteúdo agregado.
- [ ] **Dia 4** — Decidir sobre otimização de imagens.
- [ ] **Dia 5** — Search Console → Páginas: conferir 404 e soft 404.
- [ ] **Dia 6** — `node scripts/seo-crawl.mjs https://conexaocatolica.com 750` e comparar com este relatório.
- [ ] **Dia 7** — Publisher Center e relatório de sitemaps (enviadas × indexadas).

## Como repetir os testes

```bash
npm run build && npx next start -p 3002
node scripts/seo-status.mjs http://localhost:3002      # códigos HTTP, redirecionamentos e www
node scripts/seo-crawl.mjs http://localhost:3002 750  # rastreamento completo (gera seo-crawl.json, fora do git)
```
