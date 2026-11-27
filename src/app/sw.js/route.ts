/**
 * Service worker do portal e do app (modelo MKTCenter), servido em /sw.js.
 * A versão do cache muda a cada publicação (VERSAO_SITE é gravada no build pelo next.config),
 * então quem volta ao site recebe os arquivos novos. Nunca intercepta o áudio ao vivo
 * (outro domínio) nem pedidos de mídia.
 */
const VERSAO = `cc-${process.env.VERSAO_SITE ?? "dev"}`;

const CODIGO = `/* Service worker — Rádio Conexão Católica. Versão: ${VERSAO} */
const VERSION = ${JSON.stringify(VERSAO)};
const CORE = ['/', '/app', '/app/app.css?v=202611271300', '/app/app.js?v=202611271300', '/app/nucleo.js?v=202611271300', '/app/guia-instalar.js', '/terco/app', '/biblia/app', '/manifest.webmanifest',
  '/modelo/logo.webp', '/modelo/symbol.webp', '/modelo/caminhada.webp', '/modelo/estudio.webp',
  '/icons/icon-192.png', '/icons/icon-512.png', '/icons/favicon.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => !x.startsWith(VERSION)).map(x => caches.delete(x)))).then(() => self.clients.claim())
));

const guardar = (req, r) => { if (r.ok && r.type === 'basic') { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return r; };

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Fontes do Google (só o app usa): guarda e atualiza por trás
  if (url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com')) {
    e.respondWith(caches.open(VERSION + '-fonts').then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  // Áudio ao vivo, links externos, mídia (Range) e o próprio service worker: direto da rede, sem cache
  if (url.origin !== location.origin) return;
  if (req.headers.has('range') || req.destination === 'audio' || req.destination === 'video') return;
  if (url.pathname === '/sw.js' || url.pathname.startsWith('/admin') || url.pathname.startsWith('/_next/webpack-hmr')) return;
  // Troca de página do Next.js (?_rsc=…, cabeçalhos RSC/Next-Router-*, arquivos .rsc): sempre da rede e nunca guardada,
  // senão o app instalado mostraria notícias e eventos antigos. Sem internet, o Next.js recarrega a página
  // e a navegação abaixo entrega a última cópia salva.
  if (url.searchParams.has('_rsc') || req.headers.get('RSC') === '1' || req.headers.has('Next-Router-Prefetch') ||
      req.headers.has('Next-Router-State-Tree') || req.headers.has('Next-Router-Segment-Prefetch') || url.pathname.endsWith('.rsc')) return;

  // Páginas, dados e código: rede primeiro; sem internet, a última cópia salva
  if (req.mode === 'navigate' || url.pathname.startsWith('/api/') || /\\.(js|css|json|webmanifest)$/.test(url.pathname)) {
    e.respondWith(fetch(req).then(r => guardar(req, r)).catch(async () =>
      (await caches.match(req, { ignoreSearch: req.mode !== 'navigate' })) ||
      (req.mode === 'navigate' ? caches.match(url.pathname.startsWith('/app') ? '/app' : '/') : Response.error())
    ));
    return;
  }
  // Imagens e demais arquivos: cache primeiro
  e.respondWith(caches.match(req).then(h => h || fetch(req).then(r => guardar(req, r))));
});
`;

export function GET() {
  return new Response(CODIGO, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
      "Service-Worker-Allowed": "/",
    },
  });
}
