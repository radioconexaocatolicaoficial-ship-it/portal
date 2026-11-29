# Auditoria de SEO e correções técnicas — conexaocatolica.com

Data: 28/11/2026 · Branch: `novo-design` (publicado também em `main`)

## Resumo

O portal já tinha boa base (páginas renderizadas no servidor, títulos e descrições por página, canonical, Open Graph,
cabeçalhos de segurança, nenhum link `#` e nenhuma imagem sem `alt`). Os problemas que mais atrapalhavam o Google eram:

1. **"Soft 404"**: notícia que saiu da lista, editoria, podcast ou música inexistentes respondiam **HTTP 200** com a página de erro.
   Doze notícias do sitemap estavam nessa situação no rastreamento inicial.
2. **Letras de música sem conteúdo no HTML**: as ~5.600 páginas `/musicas/<nome>` saíam sem `<h1>` e sem letra (montadas só no navegador).
3. **Sitemap com datas inventadas** (`lastModified` = hora do build em todas as páginas fixas) e páginas indexáveis faltando.
4. **Sem páginas institucionais** (sobre, contato, política editorial, correções, privacidade), importantes para o Google Notícias e para E-E-A-T.
5. Dados estruturados com nome da organização diferente do nome usado nos títulos, sem contato e sem política editorial.

Tudo isso foi corrigido e testado (ver "Testes").

## Comparativo do rastreamento (scripts/seo-crawl.mjs, user-agent Googlebot)

| Indicador | Antes | Depois |
|---|---|---|
| Páginas rastreadas | 504 | 702 |
| URLs no sitemap | 305 | 447 |
| URLs do sitemap que não respondem 200 indexável | 12 (soft 404) | 0 |
| Páginas sem exatamente um `<h1>` | 178 | 0 |
| Títulos repetidos | 11 | 0 |
| Páginas `noindex` | 14 | 2 (`/busca` e `/terco/app`, de propósito) |
| Tipos de dados estruturados | Organization, WebSite, RadioStation, FAQPage, NewsArticle | + BreadcrumbList, WebPage |

## Problemas corrigidos

### Indexação e códigos HTTP
- **404 de verdade** (`src/proxy.ts` + `src/app/api/rotas/route.ts` + `src/app/nao-encontrada/page.tsx`).
  As páginas são transmitidas em partes (streaming/PPR), e um `notFound()` dentro delas sai com 200. O proxy confere antes se o endereço existe e responde 404
  com a página de erro do portal para: `/noticia/<id>/<slug>`, `/noticias/<editoria>`, `/podcasts/<slug>`, `/musicas/dia/<slug>` e `/musicas/<slug>`.
- **Uma URL por notícia**: slug errado ou faltando redireciona com **308** para o endereço oficial.
- `generateMetadata` das páginas dinâmicas chama `notFound()` quando o item não existe (status correto também para robôs).
- `generateStaticParams` das notícias passou a gerar só as matérias da rádio: notícias de fontes externas não ficam mais "congeladas" no build
  (isso causava os soft 404 e chegou a travar o build por horas).
- `/radio/litoral` deixou de redirecionar dentro da página (que podia sair como 200) e passou a redirecionar em `next.config.ts` (307, temporário porque a rádio do litoral pode voltar).
- `/diocese-de-santos` → `/baixada-santista` passou a **308 (permanente)**.
- **Página 404 profissional** (`src/app/not-found.tsx`): busca, botões para a capa e as últimas notícias, links para todas as editorias e atalhos; título "Página não encontrada" e `noindex`.

### Sitemap e robots
- `src/app/sitemap.ts`: removidas as datas inventadas. `lastModified` só onde a data é real (notícia mais recente para capa/listas/editorias e a data de cada notícia).
  Incluídas `/baixada-santista`, `/sobre`, `/contato`, `/politica-editorial`, `/politica-de-privacidade` e as cerca de 140 páginas do calendário de músicas (`/musicas/dia/*`).
  Fora do sitemap, de propósito: `/busca` e `/terco/app` (noindex), `/radio/litoral` (redireciona), `/admin`, e as ~5.600 letras de `/musicas/*` (repertório importado; ver "Pendências").
  Com 447 URLs não precisa de índice de sitemaps (limite é 50.000).
- `src/app/robots.ts`: bloqueia `/busca` e `/admin/`; CSS, JS, imagens e `/api` liberados; declara o sitemap. Removida a diretiva `Host` (não é usada pelo Google).

### Conteúdo no HTML (renderização no servidor)
- Letras de música: `getMusica()` lê a letra no servidor e a página já sai com `<h1>`, letra e cifra no HTML (`src/lib/musicas.ts`, `src/components/musicas/MusicaApp.tsx`, `src/app/musicas/[slug]/page.tsx`).
  Título legível ("Agora o tempo se cumpriu: letra e cifra", sem CAIXA ALTA) e "versão 2/3" nas variações, o que acabou com os títulos repetidos.

### Metadados e dados estruturados
- Notícias: título até 70 caracteres, descrição de até 160 cortada em palavra inteira, canonical, Open Graph de artigo (datas, seção, autor, imagem com alt), Twitter `summary_large_image`.
- `NewsArticle` completo (`src/lib/seo.tsx`): `@id`, `mainEntityOfPage`, `dateModified`, `articleSection`, `isAccessibleForFree`, `isBasedOn` (link da fonte original) e autor real:
  pessoa quando a fonte informa, a rádio nas matérias próprias, ou a organização de origem. **Nenhum autor foi inventado.**
- `BreadcrumbList` em notícias, editorias, podcasts, músicas, calendário de músicas e páginas institucionais, com trilha visível nas notícias e institucionais.
- Organização (`NewsMediaOrganization`): nome "Rádio Conexão Católica" (igual aos títulos), nomes alternativos, logo com dimensões, descrição, `contactPoint` (e-mail e WhatsApp reais),
  `publishingPrinciples` e `correctionsPolicy` apontando para a política editorial, `sameAs` só com as redes reais.
- `metadata.verification.google` lido da variável de ambiente `GOOGLE_SITE_VERIFICATION` (só aparece se ela existir).

### Transparência editorial (Google Notícias)
Páginas novas, com conteúdo tirado só de informações que já estavam no site (história da rádio, equipe, contatos, fontes realmente usadas e o que o código coleta):
- `/sobre` — quem somos, quem faz, o que o portal oferece.
- `/contato` — WhatsApp, e-mail, redes, como pedir correção e divulgar eventos.
- `/politica-editorial` — linha editorial, reportagens próprias × notícias de outras fontes, fontes acompanhadas, datas, **correções** (`#correcoes`), publicidade.
- `/politica-de-privacidade` — localização (guardada 7 dias no aparelho, enviada ao portal e ao Open-Meteo), preferências locais, service worker, formulários e enquetes, YouTube/Google Maps, LGPD.
- Links no rodapé ("Sobre o portal" e "Contato" na coluna A rádio; "Política editorial · Privacidade" na linha legal).

### Segurança
- `poweredByHeader: false` (o cabeçalho `X-Powered-By: Next.js` não aparece mais).
- `GET /api/baixada/admin/login` deixou de mostrar o caminho da pasta do servidor para quem não está logado.
- Mantidos: HSTS, `nosniff`, `Referrer-Policy`, `X-Frame-Options`, CSP `frame-ancestors`, `Permissions-Policy`, senha do painel com scrypt, sessão em cookie `HttpOnly; Secure`, limite de tentativas por IP.

## Arquivos alterados

Novos: `src/proxy.ts`, `src/app/api/rotas/route.ts`, `src/app/nao-encontrada/page.tsx`, `src/app/sobre/page.tsx`, `src/app/contato/page.tsx`,
`src/app/politica-editorial/page.tsx`, `src/app/politica-de-privacidade/page.tsx`, `src/components/institucional/Institucional.tsx`,
`scripts/seo-crawl.mjs`, `scripts/seo-status.mjs`, `SEO-AUDIT-REPORT.md`.

Alterados: `next.config.ts`, `.gitignore`, `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/not-found.tsx`, `src/app/globals.css`,
`src/app/noticia/[id]/[slug]/page.tsx`, `src/app/noticias/[editoria]/page.tsx`, `src/app/podcasts/[slug]/page.tsx`, `src/app/musicas/[slug]/page.tsx`,
`src/app/musicas/dia/[slug]/page.tsx`, `src/lib/seo.tsx`, `src/lib/seo-paginas.ts`, `src/lib/musicas.ts`, `src/components/musicas/MusicaApp.tsx`,
`src/components/Footer.tsx`, `src/components/baixada/PainelBaixada.tsx`, `src/app/api/baixada/admin/login/route.ts`.

## Testes realizados

- `npx tsc --noEmit` sem erros; `npm run build` concluído.
- `node scripts/seo-status.mjs http://localhost:3002`: **26 de 26 casos corretos** — 200 nas páginas válidas; 404 em `/xyz`, `/noticia/naoexiste/x`,
  `/noticias/inexistente`, `/podcasts/inexistente`, `/musicas/inexistente`, `/musicas/dia/inexistente`; 308 em slug errado/faltando de notícia,
  `/diocese-de-santos` e `/noticias/sao-paulo`; 307 em `/radio/litoral` e `/biblia`; sem `X-Powered-By`.
- `node scripts/seo-crawl.mjs http://localhost:3002 700`: 702 páginas, todas 200, nenhum problema de canonical, descrição, `<h1>`, título repetido, link vazio, imagem sem alt ou URL do sitemap.
- JSON-LD de todas as páginas testadas é JSON válido (Organization+WebSite, BreadcrumbList, WebPage, NewsArticle).
- Sem rolagem horizontal em 360, 390, 768 e 1366 px nas páginas novas/alteradas (Playwright).
- Lighthouse (celular, simulado, servidor local):

| Página | Desempenho | Acessibilidade | Boas práticas | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | 59 | 96 | 100 | 100 | 6,2 s | 0,034 | 620 ms |
| `/noticias` | 43 | 96 | 100 | 100 | 14,0 s | 0 | 1.490 ms |
| `/sobre` | 78 | 100 | 100 | 100 | 4,5 s | 0 | 240 ms |

## Problemas não resolvidos (precisam de decisão ou de terceiros)

1. **Peso das imagens das notícias (maior impacto no desempenho).** Em `/noticias`, 6,3 MB dos 7,1 MB são fotos originais das fontes (há fotos de 1,3 MB da Canção Nova e A12).
   Solução recomendada: otimizar as imagens no servidor (`next/image` com lista fechada de domínios das fontes, ou um CDN de imagens). Não foi feito agora porque aumenta uso de CPU/memória
   na hospedagem (Hostinger) e precisa de decisão.
2. **LCP da capa**: o elemento de LCP é o fundo decorativo do topo (`.hero-bg`); o atraso é de execução de JavaScript no celular. Vale revisar o JavaScript do topo numa etapa própria.
3. **Conteúdo agregado (risco de conteúdo duplicado).** As notícias de outras fontes mostram título, resumo e trechos da matéria original, com nome da fonte, `isBasedOn` e link.
   O Google pode tratar essas páginas como duplicadas. Opções: manter (atual), mostrar só resumo curto, ou `noindex` nas notícias externas. **Decisão editorial do responsável.**
4. **Letras de música fora do sitemap.** As ~5.600 páginas agora têm conteúdo no HTML e são indexáveis, mas o repertório é importado e existe em outros sites. Recomendo deixá-las
   fora do sitemap até ver como o Google as trata no Search Console.
5. **Autores**: as fontes externas raramente informam autor; não foram criadas páginas de autor nem credenciais. Para as matérias próprias, uma página de autor por jornalista
   (Aurélio Batista, Vanessa Castelão) com biografia real ajudaria — precisa do texto aprovado por eles.
6. **Textos institucionais**: as quatro páginas novas usam só dados que já estavam no site, mas **devem ser revisadas por uma pessoa** (principalmente a política de privacidade, por um responsável jurídico),
   e falta CNPJ/razão social/endereço, que não foram inventados.
7. **Painel da Baixada Santista — primeiro acesso**: enquanto não houver senha definida (nem `ADMIN_SENHA`), quem abrir o painel primeiro define a senha. Recomendo configurar `ADMIN_SENHA` no servidor.
8. **`npm audit`**: 4 alertas "high", todos do mesmo `zod` antigo dentro de `@vercel/blob` → `@vercel/oidc` → `@vercel/cli-config`. A correção automática exige troca com quebra de versão do `@vercel/blob`; não aplicada.
9. **Contraste**: o Lighthouse aponta o selo "ao vivo" animado e textos sobre foto no banner da rádio (falso positivo de texto sobre imagem; a cor base do selo tem contraste 5,7:1).
10. **`/biblia` e `/bibliacatolica`** continuam com redirecionamento temporário para `/biblia/app` porque a página `/biblia` ainda existe no código; se ela não for mais usada, trocar para permanente.
11. **Litoral**: `editoriaHref("litoral")` aponta para `/conexaonoticias#conexao-litoral` (a página própria foi retirada a pedido); a editoria litoral não tem URL própria indexável.
12. **Loja** (repositório separado `loja`): já tem `robots`, sitemap, páginas de produto com dados estruturados `Product` e páginas de políticas; não foi reauditada nesta etapa.

## Search Console — o que fazer manualmente (eu não tenho acesso)

1. Criar a propriedade **Domínio** `conexaocatolica.com` (verificação por registro DNS TXT) ou **Prefixo de URL** `https://conexaocatolica.com/`.
   Se usar a metatag, copiar só o código do `content` para a variável de ambiente `GOOGLE_SITE_VERIFICATION` no servidor e publicar de novo.
2. Em **Sitemaps**, enviar `https://conexaocatolica.com/sitemap.xml`.
3. Em **Inspeção de URL**, testar e pedir indexação de: `/`, `/noticias`, `/conexaonoticias`, `/sobre`, `/politica-editorial`, `/radio` e uma notícia recente.
4. Em **Páginas** (Indexação), acompanhar "Soft 404", "Página com redirecionamento", "Duplicada sem canônica" e "Rastreada, mas não indexada".
5. Em **Experiência → Core Web Vitals**, acompanhar LCP/INP/CLS do celular (os dados reais levam ~28 dias).
6. **Google Notícias**: no [Publisher Center](https://publishercenter.google.com/), cadastrar a publicação com as URLs de sobre, contato e política editorial.
7. Enviar a solicitação **não garante** indexação: só considerar indexado o que aparecer como "A URL está no Google".

## Checklist dos próximos 7 dias

- [ ] **Dia 1** — Conferir em produção: `/robots.txt`, `/sitemap.xml`, `/sobre`, `/contato`, `/politica-editorial`, `/politica-de-privacidade` e que `/noticia/xyz/abc` responde 404
      (`node scripts/seo-status.mjs https://conexaocatolica.com`).
- [ ] **Dia 1** — Verificar o site no Search Console e enviar o sitemap.
- [ ] **Dia 1** — Configurar `ADMIN_SENHA` no servidor (se ainda não estiver).
- [ ] **Dia 2** — Revisão humana dos textos das quatro páginas institucionais (e jurídica da privacidade); acrescentar CNPJ/razão social se quiserem.
- [ ] **Dia 2** — Testar 5 notícias e 3 letras no [Teste de pesquisa aprimorada](https://search.google.com/test/rich-results) (dados estruturados).
- [ ] **Dia 3** — Decidir sobre conteúdo agregado (manter / resumo curto / `noindex` nas externas).
- [ ] **Dia 4** — Decidir sobre otimização de imagens (maior ganho de desempenho).
- [ ] **Dia 5** — Search Console → Páginas: conferir se apareceram 404 (esperado para notícias antigas que saíram da lista) e se há soft 404.
- [ ] **Dia 6** — Rodar `node scripts/seo-crawl.mjs https://conexaocatolica.com 700` e comparar com este relatório.
- [ ] **Dia 7** — Cadastrar no Google Notícias (Publisher Center) e revisar o relatório de sitemaps (URLs enviadas × indexadas).

## Como repetir os testes

```bash
npm run build && npx next start -p 3002
node scripts/seo-status.mjs http://localhost:3002      # códigos HTTP e redirecionamentos
node scripts/seo-crawl.mjs http://localhost:3002 700  # rastreamento completo (gera seo-crawl.json, fora do git)
```
