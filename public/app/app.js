/* ===== Conexão Católica — App (usa o núcleo /data.js) ===== */
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const store = { get: (k, d) => { try { const v = localStorage.getItem('cc:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('cc:' + k, JSON.stringify(v)); } catch {} } };
const haptic = (p = 8) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
let tT; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 2600); };
const svg = (path, cls = '') => `<svg viewBox="0 0 24 24"${cls ? ` class="${cls}"` : ''} aria-hidden="true">${path}</svg>`;
const BELL = '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/>';

/* ---------- Telas ---------- */
const SCREENS = ['aovivo', 'hoje', 'noticias', 'agenda', 'mais'];
const TITLES = { aovivo: 'Ao vivo', hoje: 'Hoje', noticias: 'Notícias', agenda: 'Agenda', mais: 'Mais' };
function hi() { const h = Math.floor(brNow().min / 60); return h < 5 ? 'Boa noite 🙏' : h < 12 ? 'Bom dia 🙏' : h < 18 ? 'Boa tarde 🙏' : 'Boa noite 🙏'; }
function route() {
  const s = (location.hash.match(/^#\/(\w+)/) || [])[1];
  const name = SCREENS.includes(s) ? s : 'aovivo';
  $$('.screen').forEach(el => el.classList.toggle('active', el.dataset.screen === name));
  $$('#dock a').forEach(a => a.classList.toggle('on', a.dataset.go === name));
  $('#dock-ind').style.transform = `translateX(${SCREENS.indexOf(name) * 100}%)`;
  $('#hdr-title').textContent = TITLES[name]; $('#hdr-hi').textContent = hi();
  $('#app').classList.toggle('on-live', name === 'aovivo');
}
addEventListener('hashchange', () => { haptic(6); route(); });
$('#mini-open').addEventListener('click', () => { location.hash = '#/aovivo'; });

/* ---------- Player ---------- */
const app = $('#app');
const player = createPlayer(s => {
  app.classList.toggle('playing', s === 'playing'); app.classList.toggle('loading', s === 'loading');
  $$('[data-play]').forEach(b => b.setAttribute('aria-label', s === 'playing' ? 'Pausar a rádio' : 'Ouvir a rádio ao vivo'));
  if (s === 'error') toast('Sem conexão com a rádio. Tente de novo.');
});
document.addEventListener('click', e => { if (e.target.closest('[data-play]')) { haptic(14); player.toggle(onAir().cur.t); } });

/* Visualizador circular (48 barras) */
$('#viz').innerHTML = Array.from({ length: 48 }, (_, i) => `<i style="--a:${i * 7.5}deg"><span style="--d:${(0.45 + Math.random() * 0.55).toFixed(2)}s;--dl:-${(Math.random()).toFixed(2)}s"></span></i>`).join('');

/* Timer para dormir */
let sleepEnd = 0, sleepTick = null;
function setSleep(min) {
  clearInterval(sleepTick); sleepEnd = min ? Date.now() + min * 60e3 : 0;
  $('#btn-timer').classList.toggle('on', !!min);
  if (!min) { $('#timer-lbl').textContent = 'Timer'; return; }
  if (player.state !== 'playing' && player.state !== 'loading') player.play(onAir().cur.t);
  const tick = () => {
    const left = sleepEnd - Date.now();
    if (left <= 0) { clearInterval(sleepTick); fadeOut(); return; }
    $('#timer-lbl').textContent = Math.ceil(left / 60e3) + ' min';
  };
  tick(); sleepTick = setInterval(tick, 15e3);
}
function fadeOut() {
  const a = player.audio; if (!a) return;
  const v0 = a.volume; let k = 0;
  const f = setInterval(() => { k++; a.volume = Math.max(0, v0 * (1 - k / 20)); if (k >= 20) { clearInterval(f); player.stop(); a.volume = v0; setSleep(0); toast('Boa noite! A rádio foi desligada pelo timer 🌙'); } }, 500);
}
$('#btn-timer').addEventListener('click', () => {
  haptic();
  const cur = sleepEnd ? Math.ceil((sleepEnd - Date.now()) / 60e3) : 0;
  openSheet(`<h3>Timer para dormir 🌙</h3><p>A rádio vai baixando o volume devagar e desliga sozinha.</p>
    <div class="opts">${[15, 30, 45, 60].map(m => `<button data-min="${m}">${m} min</button>`).join('')}${cur ? `<button class="wide" data-min="0">Desligar timer (${cur} min restantes)</button>` : ''}</div>`);
});
$('#sheet-body').addEventListener('click', e => {
  const b = e.target.closest('[data-min]'); if (!b) return;
  haptic(); setSleep(+b.dataset.min); closeSheet(); toast(+b.dataset.min ? `A rádio desliga em ${b.dataset.min} minutos` : 'Timer desligado');
});

/* Ao vivo: dados */
function renderLive() {
  const o = onAir(), b = brNow();
  $('#lv-clock').textContent = `${pad(Math.floor(b.min / 60))}:${pad(b.min % 60)}`;
  $('#lv-title').textContent = o.cur.t; $('#lv-desc').textContent = o.cur.d; $('#mini-title').textContent = o.cur.t;
  $('#lv-when').textContent = o.cur.live ? 'Programa no ar' : 'Entre um programa e outro';
  $('#lv-start').textContent = o.start; $('#lv-end').textContent = o.end;
  $('#lv-bar').style.width = (o.pct * 100).toFixed(1) + '%';
  $('#lv-next').textContent = `${o.next.h} · ${o.next.t}`;
  $('#lv-bell').onclick = () => { haptic(); icsProgram(o.next); markBell(o.next.h); toast(`Lembrete diário de “${o.next.t}” criado — confirme na sua agenda`); };
  if (player.state === 'playing') player.meta(o.cur.t);
}
$('#qa-oracao').href = waLink('Olá, Rádio Conexão Católica! Meu pedido de oração é: ');
$('#qa-musica').href = waLink('Olá, Rádio Conexão Católica! Quero pedir a música: ');
$('#qa-msg').href = waLink('Olá, Rádio Conexão Católica! Estou ouvindo pelo app e quero mandar um recado: ');
// Pedir música e Falar no ar: abrem aqui mesmo o formulário e o gravador de recado do servidor da rádio (HoostCast).
// O WhatsApp continua na mesma janela, como opção. Sem o script dos widgets, o link segue para o WhatsApp.
function abrirWidget(e, tipo, titulo, texto, alt) {
  if (!window.HoostCast && !document.querySelector('script[src*="hoost.com.br/w/"]')) return;
  e.preventDefault(); haptic();
  openSheet(`<h3>${titulo}</h3><p>${texto}</p>
    <div class="hoostcast hc-form" data-widget="${tipo}" data-color="#f5a400" data-bgcolor="#061a4a" data-height="${tipo === 'listeneraudio' ? 430 : 520}"></div>
    <a class="btn-o hc-alt" href="${e.currentTarget.href}" target="_blank" rel="noopener">${alt}</a>`);
  if (tipo === 'listeneraudio') liberarMicrofone();
}
// O gravador vem num quadro (iframe) do servidor da rádio, que não pede o microfone: libera só para ele e recarrega o quadro.
function liberarMicrofone(tentativas = 40) {
  const f = document.querySelector('#sheet-body .hc-form iframe');
  if (!f) { if (tentativas > 0) setTimeout(() => liberarMicrofone(tentativas - 1), 100); return; }
  if (f.getAttribute('allow')) return;
  f.setAttribute('allow', 'microphone; autoplay');
  f.src = f.src;
}
$('#qa-musica').addEventListener('click', e => abrirWidget(e, 'songrequest', 'Pedir uma música', 'Escolha a música e mande o seu pedido para a rádio.', 'Prefiro pedir pelo WhatsApp'));
$('#qa-msg').addEventListener('click', e => abrirWidget(e, 'listeneraudio', 'Falar no ar', 'Grave um recado de voz para a rádio. Ele pode ir ao ar!', 'Prefiro mandar pelo WhatsApp'));
// Mapa de ouvintes: só é montado quando a aba Mais abre (o mapa precisa estar visível para desenhar).
// O widget usa o fundo de mapa da CARTO, que passou a exigir chave e mostra "API KEY REQUIRED". Por isso o app
// carrega o Leaflet antes (mesma versão do widget) e troca esse fundo pelo OpenStreetMap, gratuito, com o crédito visível.
function carregarLeaflet() {
  if (window.L) return Promise.resolve();
  return new Promise((ok, erro) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(css);
    const js = document.createElement('script'); js.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; js.onload = ok; js.onerror = erro; document.head.appendChild(js);
  });
}
function montarMapa() {
  const m = $('#hc-mapa');
  if (!m || m.dataset.ok) return;
  m.dataset.ok = '1';
  carregarLeaflet().then(() => {
    const original = L.tileLayer;
    L.tileLayer = (url, op) => /cartocdn\.com/.test(url) ? original('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18 }) : original(url, op);
  }).catch(() => {}).finally(() => {
    m.innerHTML = '<div class="hoostcast" data-widget="listenersmap" data-color="#ffc61a"></div>' +
      '<p class="hc-credito">Mapa © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">colaboradores do OpenStreetMap</a></p>';
  });
}
addEventListener('hashchange', () => { if (/^#\/mais/.test(location.hash)) montarMapa(); });
if (/^#\/mais/.test(location.hash)) addEventListener('load', montarMapa);

// Quando toca uma vinheta, o servidor manda o nome do arquivo ("VH-RADIO-....mp3"): mostra um título legível.
const ARQUIVO = /\.(mp3|aac|m4a|ogg|wav)\s*$/i;
function arrumarTitulos(raiz) {
  raiz.querySelectorAll('.hc-song-title, .hc-lastsongs-name').forEach(t => {
    if (!ARQUIVO.test(t.textContent)) return;
    t.textContent = 'Vinheta · Rádio Conexão Católica';
  });
}
// Capas: quando o servidor da rádio não tem a capa da música, ele manda o logo da estação. Nesses casos o app
// busca a capa na internet pelo portal (/api/capa, catálogos do iTunes e do Deezer). As capas já achadas ficam
// guardadas aqui e são reaplicadas na hora, porque o servidor redesenha a lista a cada 15 segundos.
const CAPAS = new Map();     // "artista|título" -> url (ou null: sem capa)
const BUSCANDO = new Map();  // "artista|título" -> promessa
const semCapa = img => /\/stations\/[^/]+\/logo|notFound\.jpg/i.test(img.getAttribute('src') || '');
function buscarCapa(a, m) {
  const k = a + '|' + m;
  if (!BUSCANDO.has(k)) BUSCANDO.set(k, fetch('/api/capa?' + new URLSearchParams({ a, m }))
    .then(r => (r.ok ? r.json() : {})).then(d => { CAPAS.set(k, d.capa || null); return d.capa || null; })
    .catch(() => { BUSCANDO.delete(k); return null; }));
  return BUSCANDO.get(k);
}
function porCapa(img, a, m) {
  if (!img || !semCapa(img) || !m || /^Vinheta ·/.test(m)) return;
  const k = a + '|' + m;
  if (CAPAS.has(k)) { const c = CAPAS.get(k); if (c) img.src = c; return; }
  img.dataset.capaK = k;
  buscarCapa(a, m).then(c => { if (c && img.dataset.capaK === k && semCapa(img)) img.src = c; });
}
function completarCapas() {
  document.querySelectorAll('.hc-song').forEach(b => porCapa(b.querySelector('.hc-song-cover'), b.querySelector('.hc-song-artist')?.textContent.trim() || '', b.querySelector('.hc-song-title')?.textContent.trim() || ''));
  document.querySelectorAll('.hc-lastsongs-item').forEach(li => porCapa(li.querySelector('.hc-lastsongs-cover'), li.querySelector('.hc-lastsongs-art')?.textContent.trim() || '', li.querySelector('.hc-lastsongs-name')?.textContent.trim() || ''));
}
new MutationObserver(() => { arrumarTitulos(document); completarCapas(); })
  .observe($('#screens'), { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['src'] });
// Enviar app: convida para baixar o app; o link abre o /app já oferecendo a instalação
$('#btn-share-live').addEventListener('click', () => share(`Baixe o app da Rádio Conexão Católica e ouça “${onAir().cur.t}” ao vivo. É grátis e não precisa de loja 🙏`, CONFIG.appUrl + '#instalar'));

/* ---------- Hoje ---------- */
const bells = new Set(store.get('bells', []));
function markBell(h) { bells.add(h); store.set('bells', [...bells]); renderTimeline(); }
function renderToday() {
  const L = todayLiturgy();
  $('#lit-date').textContent = fmtToday(L.date);
  $('#lit-label').textContent = L.label; $('#lit-season').textContent = L.season; $('#lit-color').textContent = L.color;
  $('#lit-dot').style.background = LIT_COLORS[L.color]; $('#lit-glow').style.background = LIT_COLORS[L.color];
  renderTimeline();
  $('#form-row').innerHTML = FORMACAO.map(f => `<a class="fcard" style="background:linear-gradient(150deg,${f.c},${f.c}aa)" href="${CONFIG.site + f.u}" target="_blank" rel="noopener"><i>${svg(f.ic)}</i><b>${f.t}</b><small>${f.d}</small></a>`).join('');
}
function renderTimeline() {
  const now = brNow().min;
  $('#tl').innerHTML = SCHEDULE.map((s, i) => {
    const st = now >= mins(s.end) ? 'past' : now >= mins(s.h) ? 'now' : '';
    return `<li class="${st}"><time>${s.h}</time><div><b>${esc(s.t)}</b><small>${esc(s.d)}</small></div><button class="mini-bell${bells.has(s.h) ? ' on' : ''}" data-i="${i}" aria-label="Lembrete diário: ${esc(s.t)}">${svg(BELL)}</button></li>`;
  }).join('');
}
$('#tl').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; haptic(); const p = SCHEDULE[+b.dataset.i]; icsProgram(p); markBell(p.h); toast(`Lembrete diário de “${p.t}” criado`); });

/* ---------- Notícias (stories + feed personalizado) ---------- */
const CATS = ['smp', 'santos', 'radio', 'igreja'];
const seen = new Set(store.get('seen', []));
const dio = () => store.get('dio', 'todas');
function orderedCats() { const d = dio(); const com = CATS.filter(c => NEWS.some(n => n.f === c)); return d === 'todas' || !com.includes(d) ? com : [d, ...com.filter(c => c !== d)]; }
function renderStories() {
  $('#stories').innerHTML = orderedCats().map(c => `<button class="sty${seen.has(c) ? ' seen' : ''}" data-c="${c}" role="listitem"><span class="sty-ring"><span class="sty-in g-${c}">${svg(NEWS_ICON[c])}</span></span>${FILTER_LABEL[c]}</button>`).join('');
}
let feedF = 'all';
function renderFeed() {
  $('#chips').innerHTML = [['all', 'Para você'], ...orderedCats().map(c => [c, FILTER_LABEL[c]])].map(([k, n]) => `<button role="tab" data-f="${k}" aria-selected="${k === feedF}">${n}</button>`).join('');
  let list = NEWS.filter(n => feedF === 'all' || n.f === feedF);
  const d = dio(); // diocese escolhida primeiro, mantendo a ordem cronológica
  if (feedF === 'all' && d !== 'todas') list = [...list].sort((a, b) => (a.f === d ? 0 : 1) - (b.f === d ? 0 : 1));
  $('#feed').innerHTML = list.map((n, i) => i === 0
    ? `<a class="nlead g-${n.f}" href="${n.u}">${svg(NEWS_ICON[n.f], 'big-ic')}<span class="src">${esc(FILTER_LABEL[n.f])}</span><h3>${esc(n.t)}</h3><time>${esc(n.src)} · ${esc(n.when)}</time></a>`
    : `<a class="nrow glass" href="${n.u}" style="animation-delay:${i * 35}ms"><span class="th g-${n.f}">${svg(NEWS_ICON[n.f])}</span><span><b>${esc(n.t)}</b><small>${esc(n.src)} · ${esc(n.when)}</small></span></a>`).join('');
}
$('#chips').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; haptic(); feedF = b.dataset.f; renderFeed(); });

/* Visualizador de stories */
let stCats = [], stCat = 0, stIdx = 0, stTimer = null;
const story = $('#story');
function openStory(c) {
  stCats = orderedCats(); stCat = stCats.indexOf(c); stIdx = 0; story.hidden = false; showStory(); haptic(10);
}
function showStory() {
  const c = stCats[stCat], items = NEWS.filter(n => n.f === c), n = items[stIdx];
  seen.add(c); store.set('seen', [...seen]);
  story.className = 'story g-' + c;
  $('#st-av').innerHTML = svg(NEWS_ICON[c]); $('#st-name').textContent = FILTER_LABEL[c];
  $('#st-bars').innerHTML = items.map((_, i) => `<span class="${i < stIdx ? 'done' : i === stIdx ? 'cur' : ''}"><i></i></span>`).join('');
  $('#st-body').innerHTML = `${svg(NEWS_ICON[c], 'big')}<small>${esc(n.src)} · ${esc(n.when)}</small><h2>${esc(n.t)}</h2><a class="btn-w" href="${n.u}">Ler a matéria ${svg('<path d="M5 12h14M13 6l6 6-6 6"/>')}</a>`;
  clearTimeout(stTimer); stTimer = setTimeout(nextStory, 5500);
}
function nextStory() {
  const items = NEWS.filter(n => n.f === stCats[stCat]);
  if (stIdx < items.length - 1) stIdx++; else if (stCat < stCats.length - 1) { stCat++; stIdx = 0; } else return closeStory();
  showStory();
}
function prevStory() { if (stIdx > 0) stIdx--; else if (stCat > 0) { stCat--; stIdx = NEWS.filter(n => n.f === stCats[stCat]).length - 1; } showStory(); }
function closeStory() { clearTimeout(stTimer); story.hidden = true; renderStories(); }
$('#stories').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) openStory(b.dataset.c); });
$('#st-next').addEventListener('click', () => { haptic(5); nextStory(); });
$('#st-prev').addEventListener('click', () => { haptic(5); prevStory(); });
$('#st-x').addEventListener('click', closeStory);
let sy = null;
story.addEventListener('touchstart', e => { sy = e.touches[0].clientY; }, { passive: true });
story.addEventListener('touchend', e => { if (sy != null && e.changedTouches[0].clientY - sy > 90) closeStory(); sy = null; }, { passive: true });
addEventListener('keydown', e => { if (story.hidden) return; if (e.key === 'Escape') closeStory(); if (e.key === 'ArrowRight') nextStory(); if (e.key === 'ArrowLeft') prevStory(); });

/* ---------- Agenda ---------- */
function renderEvents() {
  const up = upcomingEvents();
  $('#evs').innerHTML = up.map(e => { const [y, m, d] = e.d.slice(0, 10).split('-'); return `<li><a class="glass" href="${e.u}" target="_blank" rel="noopener"><span class="ev-d"><b>${+d}</b><small>${MES[+m - 1]}${+y !== brNow().y ? ' ' + y.slice(2) : ''}</small></span><span><span class="who">${esc(e.who)}</span><strong>${esc(e.t)}</strong><span class="when">${esc(e.when)}</span></span></a></li>`; }).join('');
}
function tick() {
  let s = Math.max(0, Math.floor((CAMINHADA - Date.now()) / 1000));
  const d = Math.floor(s / 86400); s %= 86400; const h = Math.floor(s / 3600); s %= 3600; const m = Math.floor(s / 60); s %= 60;
  $('#cd-d').textContent = d; $('#cd-h').textContent = pad(h); $('#cd-m').textContent = pad(m); $('#cd-s').textContent = pad(s);
}
$('#cal-cami').addEventListener('click', () => { haptic(); icsCaminhada(); toast('Evento salvo — abra o arquivo para adicionar à agenda'); });

/* ---------- Mais ---------- */
function renderMais() {
  $$('#seg-dio button').forEach(b => b.setAttribute('aria-checked', b.dataset.dio === dio()));
  $('#soc').innerHTML = SOCIALS.map(s => `<a href="${s.u}" target="_blank" rel="noopener"><span style="background:${s.c}">${s.s}</span>${s.n}</a>`).join('');
}
function setDio(d) { store.set('dio', d); feedF = 'all'; renderMais(); renderStories(); renderFeed(); }
$('#seg-dio').addEventListener('click', e => { const b = e.target.closest('[data-dio]'); if (!b) return; haptic(); setDio(b.dataset.dio); toast('Notícias personalizadas para ' + (b.dataset.dio === 'todas' ? 'as duas dioceses' : FILTER_LABEL[b.dataset.dio])); });
async function share(text = 'Baixe o app da Rádio Conexão Católica: rádio ao vivo, liturgia do dia e notícias das dioceses 🙏', url = CONFIG.appUrl) {
  haptic();
  const data = { title: 'Rádio Conexão Católica', text, url };
  if (navigator.share) { try { await navigator.share(data); } catch {} } else { try { await navigator.clipboard.writeText(text + ' ' + data.url); toast('Link copiado!'); } catch { toast(data.url); } }
}
$('#hdr-share').addEventListener('click', () => share()); $('#mais-share').addEventListener('click', () => share());

/* ---------- Instalação (sem loja) ---------- */
// O botão aparece sempre que o app não está instalado. Com o pedido nativo do navegador (Android, Chrome, Edge)
// instala com um toque; nos demais casos (iPhone, Mac, Firefox, Samsung, WhatsApp/Instagram/Facebook…)
// abre o guia ilustrado do aparelho (/app/guia-instalar.js, o mesmo do portal).
let deferred = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const interno = () => !!(window.CCGuia && window.CCGuia.detectar().nav === 'interno');
function refreshInstall() { const show = !standalone(); $('#hdr-install').hidden = !show; $('#mais-install').hidden = !show; }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; refreshInstall(); });
addEventListener('appinstalled', () => { deferred = null; refreshInstall(); toast('App instalado! Procure o ícone na tela inicial 🙏'); });
async function instalarNativo() { const d = deferred; deferred = null; await d.prompt(); await d.userChoice; refreshInstall(); }
async function install() {
  haptic();
  if (deferred && !interno()) { await instalarNativo(); return; }
  if (window.CCGuia) window.CCGuia.abrir({ destino: '/app#instalar' });
  else openSheet(`<h3>Instalar o app</h3><p>No menu do navegador, toque em <strong>Instalar app</strong> ou <strong>Adicionar à Tela de Início</strong>.</p><button class="btn-w" data-close>Entendi</button>`);
}
// Chegou por /app#instalar (botão do portal ou "Abrir no Chrome"): oferece a instalação assim que a página abre.
if (location.hash === '#instalar') {
  history.replaceState(null, '', '/app#/aovivo');
  if (!standalone()) setTimeout(() => {
    if (!window.CCGuia) return;
    // O pedido nativo precisa de um toque da pessoa: o guia mostra o botão "Instalar agora"
    window.CCGuia.abrir({ destino: '/app#instalar', instalarAgora: deferred && !interno() ? instalarNativo : undefined });
  }, 1200);
}
$('#hdr-install').addEventListener('click', install); $('#mais-install').addEventListener('click', install);

/* ---------- Terço digital e Bíblia: telas próprias do portal (/terco/app, /biblia/app) abertas em tela cheia aqui dentro ---------- */
const telasCheias = [];
function telaCheia({ chave, botao, tela, fechar, src, titulo, aviso }) {
  const t = $(tela), quadro = t.querySelector('.terco-quadro');
  const falar = msg => { const f = quadro.querySelector('iframe'); try { f && f.contentWindow.postMessage({ cc: 'app', ...msg }, location.origin); } catch {} };
  function abrir(e) {
    e && e.preventDefault(); haptic();
    if (!quadro.querySelector('iframe')) {
      const f = document.createElement('iframe');
      f.src = src; f.title = titulo; f.setAttribute('allow', 'screen-wake-lock; autoplay; fullscreen');
      f.addEventListener('load', () => quadro.classList.add('pronto'));
      quadro.appendChild(f);
    }
    t.hidden = false;
    history.pushState({ [chave]: 1 }, '');
  }
  // Ao voltar para o app, a música da tela para (o progresso fica salvo)
  function esconder() { if (t.hidden) return false; t.hidden = true; falar({ pausar: true }); return true; }
  function sair() { if (esconder() && history.state && history.state[chave]) history.back(); }
  $(botao).addEventListener('click', abrir);
  $(fechar).addEventListener('click', sair);
  addEventListener('popstate', esconder);
  addEventListener('keydown', e => { if (e.key === 'Escape') sair(); });
  // A música da tela começou: a rádio pausa para não tocar as duas juntas
  addEventListener('message', e => {
    if (e.origin !== location.origin || !e.data || e.data.cc !== chave || !e.data.musica) return;
    if (player.state === 'playing' || player.state === 'loading') { player.stop(); toast(aviso); }
  });
  telasCheias.push(falar);
}
telaCheia({ chave: 'terco', botao: '#qa-terco', tela: '#terco-tela', fechar: '#terco-fechar', src: '/terco/app', titulo: 'Terço digital', aviso: 'A rádio pausou para a música do terço' });
telaCheia({ chave: 'biblia', botao: '#qa-biblia', tela: '#biblia-tela', fechar: '#biblia-fechar', src: '/biblia/app', titulo: 'Bíblia Sagrada', aviso: 'A rádio pausou para a música da Bíblia' });
// Tocar a rádio pausa a música do terço e da Bíblia
document.addEventListener('click', e => { if (e.target.closest('[data-play]')) telasCheias.forEach(f => f({ pausar: true })); }, true);

/* ---------- Sheet ---------- */
function openSheet(html) { $('#sheet-body').innerHTML = html; $('#sheet').hidden = false; $('#bd').hidden = false; }
function closeSheet() { $('#sheet').hidden = true; $('#bd').hidden = true; }
$('#bd').addEventListener('click', closeSheet);
$('#sheet').addEventListener('click', e => { if (e.target.closest('[data-close]')) closeSheet(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });

/* ---------- Início ---------- */
route(); renderLive(); renderToday(); renderStories(); renderFeed(); renderEvents(); renderMais(); tick(); refreshInstall();
// troca os dados de reserva pelos do portal assim que chegam
carregarDadosDoPortal().then(() => { renderLive(); renderToday(); renderStories(); renderFeed(); renderEvents(); });
setInterval(tick, 1000);
setInterval(() => { renderLive(); renderTimeline(); $('#hdr-hi').textContent = hi(); }, 20000);
setTimeout(() => $('#splash').classList.add('hide'), 900);
/* ---------- Service worker e atualização automática ---------- */
// Ao voltar para o app (ou quando a internet volta) confere se há versão nova; se houver e a rádio não estiver
// tocando, recarrega na próxima volta ao app. Com a rádio no ar, nunca interrompe: atualiza quando ela parar.
if ('serviceWorker' in navigator) {
  let reg = null, ultima = Date.now(), novaVersao = false;
  const controlado = !!navigator.serviceWorker.controller;
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then(r => { reg = r; }).catch(() => {}));
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (controlado) novaVersao = true; });
  const conferir = () => {
    if (document.visibilityState !== 'visible') return;
    if (novaVersao && player.state !== 'playing' && player.state !== 'loading') { location.reload(); return; }
    if (reg && Date.now() - ultima > 10 * 60000) { ultima = Date.now(); reg.update().catch(() => {}); }
  };
  document.addEventListener('visibilitychange', conferir);
  addEventListener('online', conferir);
}
