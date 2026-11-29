/* ===== Núcleo compartilhado (site + app): dados, liturgia, programação e player ===== */
'use strict';

const CONFIG = {
  stream: 'https://cast5.hoost.com.br:8195/stream',   // áudio ao vivo (mesmo do site atual)
  whatsapp: '5511961605164',
  site: location.origin,
  appUrl: location.origin + '/app',
};

/* Programação de hoje (fonte: site atual). Fora destes horários: Conexão Musical. */
const SCHEDULE = [
  { h: '06:00', end: '08:00', t: 'Manhã com Fé', d: 'Oração, música e a Palavra para começar o dia' },
  { h: '08:00', end: '09:00', t: 'Santa Missa pelas Almas', d: 'Celebração eucarística' },
  { h: '10:00', end: '10:30', t: 'Terço das Crianças', d: 'Rezando com os pequenos' },
  { h: '12:00', end: '12:15', t: 'Ângelus', d: 'A oração do meio-dia' },
  { h: '15:00', end: '16:00', t: 'Hora da Misericórdia', d: 'Terço da Divina Misericórdia' },
  { h: '18:00', end: '19:00', t: 'Terço da Família', d: 'Suas intenções no nosso terço' },
  { h: '21:00', end: '23:00', t: 'Noite de Louvor', d: 'Louvor e adoração para encerrar o dia' },
];
const MUSICAL = { t: 'Conexão Musical', d: 'Música católica 24 horas, entre um programa e outro.' };

/* Notícias (manchetes reais do portal atual — no site final viriam do painel/CMS) */
const NEWS_BASE = CONFIG.site + '/noticia/';
const NEWS = [
  { f: 'smp', src: 'Diocese de São Miguel Paulista', t: 'Diocese de São Miguel Paulista encerra festividade de São Miguel Arcanjo com celebração marcada pela comunhão e novas vocações', when: '1 de outubro', u: NEWS_BASE + '78877f16nsss1/diocese-de-sao-miguel-paulista-encerra-festividade-de-sao-miguel-arcan' },
  { f: 'radio', src: 'Rádio Conexão Católica', t: 'Vigília em São Paulo: Canção Nova na Basílica Nossa Senhora da Penha', when: 'há 4 dias', u: NEWS_BASE + 'rcc-vigilia-sao-paulo-2026-11/vigilia-em-sao-paulo' },
  { f: 'santos', src: 'Diocese de Santos', t: 'Lançamento do Dicionário do Papa Francisco', when: '13 de novembro', u: NEWS_BASE + '4p6cmi9l051p/lancamento-do-dicionario-do-papa-francisco' },
  { f: 'santos', src: 'Diocese de Santos', t: 'Vicariato Social leva pessoas em situação de rua à Fazenda da Esperança', when: 'novembro', u: NEWS_BASE + 'kvdpwtm31skz/vicariato-social-leva-pessoas-em-situacao-de-rua-a-fazenda-da-esperanc' },
  { f: 'smp', src: 'Diocese de São Miguel Paulista', t: 'Diocese de São Miguel Paulista celebra a ordenação diaconal de Júlio Batista da Costa', when: '31 de outubro', u: NEWS_BASE + '90vwx71ckdzed/diocese-de-sao-miguel-paulista-celebra-a-ordenacao-diaconal-de-julio-b' },
  { f: 'igreja', src: 'Canção Nova', t: 'Papa participará de JMJ regional com mais de 6 mil jovens italianos', when: 'hoje', u: NEWS_BASE + '1lg6ddj18fo8o5/papa-participara-de-jmj-regional-com-mais-de-6-mil-jovens-italianos' },
  { f: 'smp', src: 'Diocese de São Miguel Paulista', t: 'Dom Manuel Parrado Carral: 80 anos de vida', when: '29 de setembro', u: NEWS_BASE + '5w8dyi4wdxhz/dom-manuel-parrado-carral-80-anos-de-vida' },
  { f: 'igreja', src: 'Vatican News', t: 'Colomba Kang Wan-suk: a mártir coreana que inspira a juventude às vésperas da JMJ 2027', when: 'esta semana', u: NEWS_BASE + '1nu4xh514uybg4/colomba-kang-wan-suk-a-martir-coreana-que-inspira-a-juventude-as-vespe' },
  { f: 'igreja', src: 'RCC Brasil', t: 'Plano Pastoral de novembro convida a reconhecer os frutos do batismo no Espírito Santo', when: 'novembro', u: NEWS_BASE + 'cfrpwntvk95/plano-pastoral-de-novembro-convida-a-reconhecer-os-frutos-do-batismo-n' },
];

/* Agenda (eventos passados somem sozinhos) */
const EVENTS = [
  { d: '2026-11-21T14:30', who: 'Diocese de Santos', t: 'Retiro de Advento para Jovens', when: 'sábado, 14h30', u: 'https://www.diocesedesantos.org.br/seminario-sao-jose/agenda-do-seminario/retiro-de-advento-para-jovens' },
  { d: '2026-11-22T09:00', who: 'Diocese de Santos', t: 'Festa de Cristo Rei', when: 'domingo', u: 'https://www.diocesedesantos.org.br/agenda/festa-de-cristo-rei-3' },
  { d: '2027-03-27T00:00', who: 'Diocese de São Miguel Paulista', t: 'Caminhada da Ressurreição 2027', when: 'Sábado de Aleluia · 13 km da Penha a São Miguel', u: 'https://www.caminhadadaressurreicao.com/' },
];
const CAMINHADA = new Date('2027-03-27T00:00:00-03:00');

const FORMACAO = [
  { t: 'Liturgia diária', d: 'Leituras, salmo e Evangelho de cada dia.', u: '/liturgia#leituras', c: '#1aa65a', ic: '<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 8h6M8 12h6"/>' },
  { t: 'Catequese', d: 'A fé explicada de forma simples, para todas as idades.', u: '/catequese', c: '#1b5fd1', ic: '<circle cx="12" cy="7" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>' },
  { t: 'Podcasts', d: 'Formação para ouvir no caminho, enquanto navega.', u: '/podcasts', c: '#7a3fb8', ic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/>' },
  { t: 'Espaço do Músico', d: 'Cantos da missa de cada domingo e festa.', u: '/musicos', c: '#f5a400', ic: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>' },
  { t: 'Missas', d: 'Horários de missas nas paróquias das dioceses.', u: '/missas', c: '#e2463b', ic: '<path d="M12 2v6M9 5h6"/><path d="M5 22V12l7-4 7 4v10"/><path d="M10 22v-5h4v5"/>' },
  { t: 'Pastorais', d: 'Encontre sua pastoral e sirva na sua comunidade.', u: '/pastorais', c: '#0b8fa3', ic: '<circle cx="9" cy="7" r="3"/><circle cx="17" cy="8" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.2c3 .2 6 1.8 6 5.8"/>' },
];
const SHOP = [
  { cat: 'Terços', t: 'Terço Aeternum Premium, olho de tigre', p: 'R$ 100,00', a: 'terco-aeternum-premium-olho-de-tigre' },
  { cat: 'Terços', t: 'Terço Nossa Senhora Aparecida, cristal azul', p: 'R$ 30,00', a: 'terco-nossa-senhora-aparecida-cristal-azul' },
  { cat: 'Livros', t: 'Livro Santa Rita de Cássia, Padre PH', p: 'R$ 59,90', a: 'livro-santa-rita-de-cassia-padre-ph' },
  { cat: 'Vestuário', t: 'Camiseta Conexão Católica, 11 anos', p: 'Sob consulta', a: 'camiseta-conexao-catolica-11-anos' },
];
const SHOP_IC = { 'Terços': '<circle cx="12" cy="5" r="2"/><circle cx="6" cy="9" r="1.6"/><circle cx="18" cy="9" r="1.6"/><circle cx="6" cy="15" r="1.6"/><circle cx="18" cy="15" r="1.6"/><path d="M12 17v5M10 19h4"/>', 'Livros': '<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/>', 'Vestuário': '<path d="M8 3 3 6l2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0z"/>' };
const SOCIALS = [
  { n: 'Instagram', u: 'https://www.instagram.com/radioconexaocatolicaoficial/', c: 'radial-gradient(circle at 30% 110%,#fdd365,#f9643c 35%,#d6249f 60%,#285aeb 95%)', s: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg>' },
  { n: 'YouTube', u: 'https://www.youtube.com/@radioconexaocatolicaofical', c: '#ff0033', s: '<svg class="f" viewBox="0 0 24 24"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9L15.5 12z"/></svg>' },
  { n: 'Facebook', u: 'https://www.facebook.com/radioconexaocatolicaofical', c: '#1877f2', s: '<svg class="f" viewBox="0 0 24 24"><path d="M13.6 22v-8.2h2.8l.4-3.3h-3.2V8.4c0-.9.3-1.6 1.6-1.6H17V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.5v3.3h2.8V22z"/></svg>' },
  { n: 'TikTok', u: 'https://www.tiktok.com/@radioconexaocatolica', c: '#111', s: '<svg class="f" viewBox="0 0 24 24"><path d="M16.6 2.5c.4 2.4 1.9 3.9 4.3 4.1v3.4a7.4 7.4 0 0 1-4.3-1.4v6.5a6 6 0 1 1-6-6c.3 0 .7 0 1 .1v3.5a2.6 2.6 0 1 0 1.8 2.4V2.5z"/></svg>' },
  { n: 'X', u: 'https://x.com/souradioconexao', c: '#000', s: '<svg class="f" viewBox="0 0 24 24"><path d="M18.9 1.2h3.7l-8 9.2L24 22.8h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L0 1.2h7.6l5.2 6.9ZM17.6 20.6h2L6.5 3.2H4.3Z"/></svg>' },
  { n: 'WhatsApp', u: 'https://wa.me/' + CONFIG.whatsapp, c: '#25d366', s: '<svg class="f" viewBox="0 0 24 24"><path d="M20.5 3.5A11.8 11.8 0 0 0 1.9 17.7L.5 23.5l6-1.6A11.8 11.8 0 0 0 20.5 3.5zM12 21.3c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.6.9 1-3.5-.2-.4A9.4 9.4 0 1 1 12 21.3z"/></svg>' },
];
const NEWS_ICON = {
  smp: '<path d="M12 2v6M9 5h6"/><path d="M5 22V12l7-4 7 4v10"/><path d="M10 22v-5h4v5"/>',
  santos: '<path d="M2 18c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><path d="M12 2v6M9 5h6"/><path d="M6 15V11l6-3 6 3v4"/>',
  radio: '<path d="M4 9a10 10 0 0 1 16 0M7 12a6 6 0 0 1 10 0"/><circle cx="12" cy="15" r="2"/><path d="M12 17v5"/>',
  igreja: '<circle cx="12" cy="12" r="9"/><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18M3 12h18"/>',
};
const FILTER_LABEL = { smp: 'São Miguel Paulista', santos: 'Santos', radio: 'Da rádio', igreja: 'Igreja no mundo' };
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const waLink = text => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

/* ---------- Utilidades puras ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const mins = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
// horário de Brasília, independente do fuso do aparelho
const brNow = () => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()); const g = t => +p.find(x => x.type === t).value; return { y: g('year'), mo: g('month'), d: g('day'), min: g('hour') * 60 + g('minute') }; };
const upcomingEvents = () => EVENTS.filter(e => new Date(e.d + ':00-03:00').getTime() + 6 * 3600e3 > Date.now());

/* ---------- Programação: o que está no ar ---------- */
function onAir() {
  const now = brNow().min;
  const i = SCHEDULE.findIndex(s => now >= mins(s.h) && now < mins(s.end));
  const cur = i >= 0 ? { ...SCHEDULE[i], live: true } : { ...MUSICAL, live: false };
  const next = SCHEDULE.find(s => mins(s.h) > now) || SCHEDULE[0];
  let pct = 0, start = cur.h, end = cur.end;
  if (i >= 0) pct = (now - mins(cur.h)) / (mins(cur.end) - mins(cur.h));
  else {
    const prev = [...SCHEDULE].reverse().find(s => mins(s.end) <= now);
    const a = prev ? mins(prev.end) : 0, b = mins(next.h) > now ? mins(next.h) : 1440;
    pct = (now - a) / Math.max(1, b - a); start = prev ? prev.end : '00:00'; end = mins(next.h) > now ? next.h : '24:00';
  }
  return { cur, next, now, start, end, pct: Math.min(1, Math.max(0, pct)) };
}

/* ---------- Liturgia do dia (calendário romano, cálculo aproximado) ---------- */
const DAY = 864e5;
const dt = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return dt(y, mo, da); }
const addDays = (d, n) => new Date(d.getTime() + n * DAY);
const dayDiff = (a, b) => Math.round((a - b) / DAY);
function advent1(y) { const xmas = dt(y, 12, 25); const dow = xmas.getUTCDay(); return addDays(xmas, -(dow === 0 ? 7 : dow) - 21); }
function baptism(y) { let ep = dt(y, 1, 2); while (ep.getUTCDay() !== 0) ep = addDays(ep, 1); return ep.getUTCDate() >= 7 ? addDays(ep, 1) : addDays(ep, 7); }
const FERIA = ['Domingo', '2ª feira', '3ª feira', '4ª feira', '5ª feira', '6ª feira', 'Sábado'];
function liturgy(date) {
  const y = date.getUTCFullYear(), dow = date.getUTCDay();
  const E = easter(y), ash = addDays(E, -46), pent = addDays(E, 49), adv = advent1(y), ck = addDays(adv, -7), bap = baptism(y);
  const wk = (n, season) => dow === 0 ? `${n}º Domingo ${season}` : `${FERIA[dow]} da ${n}ª Semana ${season}`;
  const same = (a, b) => dayDiff(a, b) === 0;
  if (same(date, dt(y, 12, 25))) return { label: 'Natal do Senhor', season: 'Tempo do Natal', color: 'branco' };
  if (date >= adv && date < dt(y, 12, 25)) { const n = Math.floor(dayDiff(date, adv) / 7) + 1; return { label: wk(n, 'do Advento'), season: 'Advento', color: n === 3 && dow === 0 ? 'rosa' : 'roxo' }; }
  if (date > dt(y, 12, 25) || date <= bap) return { label: same(date, bap) ? 'Batismo do Senhor' : 'Tempo do Natal', season: 'Tempo do Natal', color: 'branco' };
  if (same(date, ash)) return { label: 'Quarta-feira de Cinzas', season: 'Quaresma', color: 'roxo' };
  if (date > ash && date < addDays(ash, 4)) return { label: `${FERIA[dow]} após as Cinzas`, season: 'Quaresma', color: 'roxo' };
  if (date > ash && date < addDays(E, -7)) { const n = Math.floor(dayDiff(date, addDays(ash, 4)) / 7) + 1; return { label: dow === 0 ? `${n}º Domingo da Quaresma` : `${FERIA[dow]} da ${n}ª Semana da Quaresma`, season: 'Quaresma', color: n === 4 && dow === 0 ? 'rosa' : 'roxo' }; }
  if (date >= addDays(E, -7) && date < E) { const lbl = ['Domingo de Ramos', '2ª feira Santa', '3ª feira Santa', '4ª feira Santa', 'Quinta-feira Santa', 'Sexta-feira da Paixão', 'Sábado Santo'][dayDiff(date, addDays(E, -7))]; return { label: lbl, season: 'Semana Santa', color: /Ramos|Paixão/.test(lbl) ? 'vermelho' : /Quinta/.test(lbl) ? 'branco' : 'roxo' }; }
  if (date >= E && date <= pent) { if (same(date, pent)) return { label: 'Domingo de Pentecostes', season: 'Tempo Pascal', color: 'vermelho' }; const n = Math.floor(dayDiff(date, E) / 7) + 1; return { label: same(date, E) ? 'Domingo de Páscoa' : dow === 0 ? `${n}º Domingo da Páscoa` : `${FERIA[dow]} da ${n}ª Semana da Páscoa`, season: 'Tempo Pascal', color: 'branco' }; }
  if (same(date, ck)) return { label: 'Solenidade de Nosso Senhor Jesus Cristo, Rei do Universo', season: 'Tempo Comum', color: 'branco' };
  const n = date < ash ? Math.floor(dayDiff(date, bap) / 7) + 1 : 34 - Math.floor(dayDiff(ck, addDays(date, -dow)) / 7);
  return { label: wk(n, 'do Tempo Comum'), season: 'Tempo Comum', color: 'verde' };
}
const LIT_COLORS = { verde: '#1aa65a', roxo: '#6b2fa8', branco: '#e9e4d4', vermelho: '#d6312a', rosa: '#e58bb4' };
/* Liturgia oficial do portal (API); o cálculo acima fica só como reserva */
let LIT_OFICIAL = null;
const corLit = c => (c || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const todayLiturgy = () => {
  const b = brNow(), date = dt(b.y, b.mo, b.d), calc = liturgy(date);
  if (!LIT_OFICIAL) return { date, ...calc };
  const cor = corLit(LIT_OFICIAL.cor);
  return { date, label: LIT_OFICIAL.label, season: calc.season, color: LIT_COLORS[cor] ? cor : calc.color };
};
const fmtToday = (date, opts = { weekday: 'long', day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat('pt-BR', { ...opts, timeZone: 'UTC' }).format(date);

/* ---------- Agenda (.ics) ---------- */
function downloadICS({ uid, title, start, end, allDay, rrule, location = '', desc = '', alarm = '-PT10M', file }) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Conexao Catolica//PT', 'BEGIN:VEVENT', 'UID:' + uid, 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
    (allDay ? 'DTSTART;VALUE=DATE:' : 'DTSTART:') + start, (allDay ? 'DTEND;VALUE=DATE:' : 'DTEND:') + end];
  if (rrule) L.push('RRULE:' + rrule);
  L.push('SUMMARY:' + title, 'LOCATION:' + location.replace(/,/g, '\\,'), 'DESCRIPTION:' + desc.replace(/,/g, '\\,'), 'BEGIN:VALARM', 'TRIGGER:' + alarm, 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([L.join('\r\n')], { type: 'text/calendar' })); a.download = file; a.click();
}
const icsCaminhada = () => downloadICS({ uid: 'caminhada-2027@conexaocatolica.com', title: 'Caminhada da Ressurreição 2027', start: '20270327', end: '20270328', allDay: true, alarm: '-P1D', location: 'Basílica da Penha → São Miguel Paulista, São Paulo', desc: '43ª edição. Transmissão ao vivo pela Rádio Conexão Católica.', file: 'caminhada-da-ressurreicao-2027.ics' });
// lembrete diário de um programa (Brasília = UTC-3, sem horário de verão)
function icsProgram(p) {
  const b = brNow(); const [h, m] = p.h.split(':').map(Number); const [eh, em] = p.end.split(':').map(Number);
  const toZ = (H, M) => { const d = new Date(Date.UTC(b.y, b.mo - 1, b.d, H + 3, M)); return d.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'; };
  downloadICS({ uid: 'prog-' + p.h.replace(':', '') + '@conexaocatolica.com', title: p.t + ' — Rádio Conexão Católica', start: toZ(h, m), end: toZ(eh, em), rrule: 'FREQ=DAILY', desc: 'Ouça ao vivo: ' + CONFIG.appUrl, file: 'lembrete-' + p.t.toLowerCase().normalize('NFD').replace(/[^a-z]+/g, '-') + '.ics' });
}

/* ---------- Player da rádio (com controles na tela de bloqueio) ---------- */
function createPlayer(onState) {
  let audio = null, state = 'idle', vol = 1;
  const set = s => { state = s; onState && onState(s); if ('mediaSession' in navigator) { try { navigator.mediaSession.playbackState = s === 'playing' || s === 'loading' ? 'playing' : 'paused'; } catch {} } };
  const meta = title => { if (!('mediaSession' in navigator)) return; try { navigator.mediaSession.metadata = new MediaMetadata({ title, artist: 'Rádio Conexão Católica · Ao vivo', album: 'A sintonia de vida no ar', artwork: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }] }); } catch {} };
  const api = {
    get state() { return state; },
    get audio() { return audio; },
    play(title) {
      if (!audio) {
        audio = new Audio(); audio.preload = 'none'; audio.volume = vol;
        audio.addEventListener('playing', () => set('playing'));
        audio.addEventListener('waiting', () => set('loading'));
        audio.addEventListener('pause', () => set('idle'));
        audio.addEventListener('error', () => { if (audio.getAttribute('src')) set('error'); });
        if ('mediaSession' in navigator) {
          navigator.mediaSession.setActionHandler('play', () => api.play(onAir().cur.t));
          navigator.mediaSession.setActionHandler('pause', () => api.stop());
          try { navigator.mediaSession.setActionHandler('stop', () => api.stop()); } catch {}
        }
      }
      set('loading');
      audio.src = CONFIG.stream + '?t=' + Date.now(); // sempre no ponto ao vivo
      audio.play().catch(() => set('error'));
      meta(title || onAir().cur.t);
    },
    stop() { if (!audio) return; audio.pause(); audio.removeAttribute('src'); audio.load(); set('idle'); },
    toggle(title) { state === 'playing' || state === 'loading' ? api.stop() : api.play(title); },
    volume(v) { vol = v; if (audio) audio.volume = v; },
    meta,
  };
  return api;
}


/* ---------- Dados reais do portal (mesmas fontes do site): /api/app ---------- */
const DIA_SEMANA = () => { const w = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short' }).format(new Date()); return w === 'Sun' ? 'Domingo' : w === 'Sat' ? 'Sábado' : 'Seg-Sex'; };
const fimDe = h => { const [H, M] = h.split(':').map(Number); return pad(Math.min(23, H + 1)) + ':' + pad(M); };
const trocar = (lista, novos) => { if (novos && novos.length) { lista.length = 0; lista.push(...novos); } };
async function carregarDadosDoPortal() {
  try {
    const r = await fetch('/api/app', { cache: 'no-store' });
    if (!r.ok) return;
    const d = await r.json();
    trocar(NEWS, d.noticias);
    trocar(EVENTS, d.eventos);
    const hoje = DIA_SEMANA();
    trocar(SCHEDULE, (d.programacao || []).filter(p => p.dia === hoje).map(p => ({ h: p.h, end: fimDe(p.h), t: p.t, d: p.d })));
    if (d.liturgia) LIT_OFICIAL = d.liturgia;
  } catch { /* sem internet: o app usa os dados de reserva */ }
}
