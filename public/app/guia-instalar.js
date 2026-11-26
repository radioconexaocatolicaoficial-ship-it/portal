/*
 * Guia de instalação do app da Rádio Conexão Católica (sem loja) — usado pelo portal e pelo /app.
 * Reconhece o aparelho (Android, iPhone/iPad, Windows, Mac, Linux) e o navegador, inclusive os navegadores
 * internos do WhatsApp, Instagram, Facebook e outros (onde não dá para instalar), e mostra só os passos daquele caso,
 * com desenhos simples e letras grandes.
 * Uso: window.CCGuia.abrir({ destino: '/app#instalar', instalarAgora: fn opcional });
 */
(function () {
  if (window.CCGuia) return;

  var NOME = 'Rádio Conexão Católica';
  var OURO = '#f5a400';
  var NAVY = '#061a4a';

  /* ---------------- Aparelho e navegador ---------------- */
  var INTERNOS = [
    [/FBAN|FBAV|FB_IAB|FBIOS|FB4A/i, 'Facebook'], [/Instagram/i, 'Instagram'], [/WhatsApp/i, 'WhatsApp'],
    [/musical_ly|BytedanceWebview|TikTok|trill_/i, 'TikTok'], [/\bLine\//i, 'Line'], [/Snapchat/i, 'Snapchat'],
    [/LinkedInApp/i, 'LinkedIn'], [/Twitter/i, 'X (Twitter)'], [/Pinterest/i, 'Pinterest'], [/Telegram/i, 'Telegram'],
    [/MicroMessenger/i, 'WeChat'], [/\bGSA\//i, 'app do Google'], [/KAKAOTALK/i, 'KakaoTalk']
  ];

  function instalado() {
    try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; }
  }

  function detectar() {
    var ua = navigator.userAgent || '';
    var ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var android = /android/i.test(ua);
    var so = ios ? 'ios' : android ? 'android' : /windows/i.test(ua) ? 'windows' : /cros/i.test(ua) ? 'chromeos'
      : /macintosh|mac os x/i.test(ua) ? 'mac' : /linux/i.test(ua) ? 'linux' : 'outro';
    var app = '';
    for (var i = 0; i < INTERNOS.length; i++) if (INTERNOS[i][0].test(ua)) { app = INTERNOS[i][1]; break; }
    // Navegador embutido sem nome conhecido: WebView do Android ("; wv)") ou iPhone sem "Safari/" fora do app instalado
    if (!app && android && /; wv\)/.test(ua)) app = 'outro aplicativo';
    if (!app && ios && !/Safari\//.test(ua) && !instalado()) app = 'outro aplicativo';
    var nav = app ? 'interno'
      : /EdgA|EdgiOS|Edg\//.test(ua) ? 'edge'
      : /SamsungBrowser/.test(ua) ? 'samsung'
      : /OPR\/|OPiOS|Opera/.test(ua) ? 'opera'
      : /Firefox|FxiOS/.test(ua) ? 'firefox'
      : /CriOS|Chrome\//.test(ua) ? 'chrome'
      : /Safari\//.test(ua) && (ios || so === 'mac') ? 'safari' : 'outro';
    return { so: so, nav: nav, app: app, instalado: instalado() };
  }

  function caso(d, temNativo) {
    if (d.instalado) return 'instalado';
    if (d.nav === 'interno') return d.so === 'android' ? 'interno-android' : d.so === 'ios' ? 'interno-ios' : 'interno-pc';
    if (temNativo) return 'nativo';
    if (d.so === 'ios') return d.nav === 'safari' ? 'ios-safari' : 'ios-outro';
    if (d.so === 'android') return d.nav === 'samsung' ? 'android-samsung' : d.nav === 'firefox' ? 'android-firefox' : 'android-menu';
    if (d.so === 'mac' && d.nav === 'safari') return 'mac-safari';
    if (d.nav === 'firefox' || d.nav === 'safari') return 'pc-firefox';
    return 'pc-barra';
  }

  /* ---------------- Desenhos (SVG) ---------------- */
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var svg = function (w, h, dentro) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true" focusable="false">' + dentro + '</svg>'; };
  var anel = function (x, y, r) { return '<circle class="ccg-anel" cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + OURO + '" stroke-width="3"/>'; };
  var destaque = function (x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#ffe07a"/>' + anel(x, y, r + 5); };
  var texto = function (x, y, t, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.t || 13) + '" font-weight="' + (o.p || 600) + '" fill="' + (o.c || '#1c2540') + '" text-anchor="' + (o.a || 'start') + '">' + esc(t) + '</text>'; };
  var tracos = 'fill="none" stroke="#1c2540" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  var ICONES = {
    voltar: '<path d="M3 -8 L-5 0 L3 8" ' + tracos + '/>',
    avancar: '<path d="M-3 -8 L5 0 L-3 8" ' + tracos + '/>',
    compartilhar: '<path d="M-7 -3 v11 h14 v-11 M0 -12 v14 M-5 -7 L0 -12 L5 -7" ' + tracos + '/>',
    livro: '<path d="M-9 -7 q5 -2 9 1 q4 -3 9 -1 v13 q-5 -2 -9 1 q-4 -3 -9 -1 z M0 -6 v13" ' + tracos + '/>',
    abas: '<rect x="-8" y="-6" width="12" height="12" rx="2" ' + tracos + '/><path d="M-4 -10 h10 a2 2 0 0 1 2 2 v10" ' + tracos + '/>',
    pontos: '<circle cx="-7" cy="0" r="2" fill="#1c2540"/><circle cx="0" cy="0" r="2" fill="#1c2540"/><circle cx="7" cy="0" r="2" fill="#1c2540"/>',
    pontosV: '<circle cx="0" cy="-7" r="2" fill="#1c2540"/><circle cx="0" cy="0" r="2" fill="#1c2540"/><circle cx="0" cy="7" r="2" fill="#1c2540"/>',
    linhas: '<path d="M-8 -6 h16 M-8 0 h16 M-8 6 h16" ' + tracos + '/>',
    mais: '<rect x="-8" y="-8" width="16" height="16" rx="3" ' + tracos + '/><path d="M0 -4 v8 M-4 0 h8" ' + tracos + '/>',
    instalarPc: '<rect x="-9" y="-8" width="18" height="12" rx="2" ' + tracos + '/><path d="M-4 8 h8 M0 -5 v6 M-3 -2 L0 1 L3 -2" ' + tracos + '/>',
    casa: '<path d="M-8 1 L0 -7 L8 1 M-5 -1 v8 h10 v-8" ' + tracos + '/>',
    bussola: '<circle r="9" ' + tracos + '/><path d="M3 -3 L-1.5 -1.5 L-3 3 L1.5 1.5 Z" fill="#1c2540"/>',
    fechar: '<path d="M-6 -6 L6 6 M6 -6 L-6 6" ' + tracos + '/>'
  };
  var icone = function (nome, x, y, real) { return (real ? destaque(x, y, 17) : '') + '<g transform="translate(' + x + ' ' + y + ')">' + ICONES[nome] + '</g>'; };
  var tela = function (w, h) { return '<rect x="1" y="1" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="16" fill="#f4f6fb" stroke="#d5dbea" stroke-width="2"/>'; };
  var endereco = function (x, y, w) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="30" rx="15" fill="#fff" stroke="#d5dbea"/>' + texto(x + 14, y + 20, 'conexaocatolica.com', { t: 12, p: 500, c: '#5b6680' }); };
  var linha = function (y, t, nomeIcone, real) {
    return (real ? '<rect x="14" y="' + (y - 18) + '" width="252" height="36" rx="10" fill="#ffe07a" stroke="' + OURO + '" stroke-width="2.5" class="ccg-anel-ret"/>' : '') +
      texto(28, y + 5, t, { t: 13.5, p: real ? 800 : 500 }) + (nomeIcone ? icone(nomeIcone, 246, y, false) : '');
  };
  var app = '<image href="/icons/icon-192.png" width="38" height="38" x="20" y="22"/>';

  var DESENHOS = {
    barraIos: svg(280, 70, tela(280, 70) + icone('voltar', 34, 35) + icone('avancar', 87, 35) + icone('compartilhar', 140, 35, true) + icone('livro', 193, 35) + icone('abas', 246, 35)),
    barraIosEndereco: svg(280, 70, tela(280, 70) + endereco(14, 20, 200) + icone('compartilhar', 244, 35, true)),
    menuIos: svg(280, 140, tela(280, 140) + linha(30, 'Copiar', 'abas') + linha(70, 'Adicionar à Tela de Início', 'mais', true) + linha(110, 'Adicionar aos Favoritos')),
    topoIos: svg(280, 90, tela(280, 90) + texto(18, 30, 'Cancelar', { t: 13, c: '#2f6bdc' }) + texto(140, 30, 'Tela de Início', { t: 12.5, p: 700, a: 'middle' }) +
      '<rect x="196" y="12" width="74" height="28" rx="14" fill="#ffe07a" stroke="' + OURO + '" stroke-width="2.5" class="ccg-anel-ret"/>' + texto(233, 31, 'Adicionar', { t: 13, p: 800, a: 'middle', c: '#2f6bdc' }) +
      '<image href="/icons/icon-192.png" width="30" height="30" x="18" y="50"/>' + texto(58, 70, NOME, { t: 12.5, p: 700 })),
    barraAndroid: svg(280, 70, tela(280, 70) + icone('casa', 30, 35) + endereco(52, 20, 170) + icone('pontosV', 248, 35, true)),
    barraSamsung: svg(280, 70, tela(280, 70) + icone('voltar', 34, 35) + icone('avancar', 87, 35) + icone('casa', 140, 35) + icone('abas', 193, 35) + icone('linhas', 246, 35, true)),
    barraPc: svg(280, 70, tela(280, 70) + endereco(14, 20, 190) + icone('instalarPc', 225, 35, true) + icone('pontosV', 260, 35)),
    barraInterno: svg(280, 70, tela(280, 70) + icone('fechar', 28, 35) + texto(140, 40, 'conexaocatolica.com', { t: 12, p: 600, a: 'middle', c: '#5b6680' }) + icone('pontos', 246, 35, true)),
    bussolaIos: svg(280, 70, tela(280, 70) + icone('voltar', 40, 35) + icone('avancar', 100, 35) + icone('compartilhar', 160, 35) + icone('bussola', 236, 35, true)),
    menuSafari: svg(280, 100, tela(280, 100) + linha(30, 'Copiar link') + linha(70, 'Abrir no Safari', 'bussola', true)),
    dialogo: function (botao) {
      return svg(280, 120, tela(280, 120) + app + texto(70, 38, 'Instalar app?', { t: 14, p: 800 }) + texto(70, 56, NOME, { t: 12, p: 500, c: '#5b6680' }) +
        texto(150, 98, 'Cancelar', { t: 13, c: '#5b6680', a: 'middle' }) +
        '<rect x="190" y="78" width="78" height="30" rx="15" fill="#ffe07a" stroke="' + OURO + '" stroke-width="2.5" class="ccg-anel-ret"/>' + texto(229, 98, botao, { t: 13, p: 800, a: 'middle', c: NAVY }));
    },
    menuAndroid: function (rotulo) { return svg(280, 140, tela(280, 140) + linha(30, 'Nova guia') + linha(70, rotulo, 'mais', true) + linha(110, 'Configurações')); },
    menuMac: svg(280, 120, tela(280, 120) + texto(18, 28, 'Safari', { t: 13, p: 800 }) +
      '<rect x="66" y="10" width="62" height="26" rx="8" fill="#ffe07a" stroke="' + OURO + '" stroke-width="2.5" class="ccg-anel-ret"/>' + texto(97, 28, 'Arquivo', { t: 13, p: 800, a: 'middle' }) +
      texto(142, 28, 'Editar', { t: 13, p: 500 }) + texto(196, 28, 'Visualizar', { t: 13, p: 500 }) +
      '<rect x="66" y="44" width="200" height="64" rx="10" fill="#fff" stroke="#d5dbea"/>' + texto(80, 66, 'Nova Janela', { t: 12.5, p: 500, c: '#5b6680' }) +
      '<rect x="72" y="76" width="188" height="26" rx="7" fill="#ffe07a"/>' + texto(80, 94, 'Adicionar ao Dock…', { t: 13, p: 800 }))
  };

  /* ---------------- Textos de cada caso ---------------- */
  function conteudo(c, d) {
    var noPc = d.so === 'mac' ? 'no Dock e no Launchpad' : 'na área de trabalho e no menu Iniciar';
    switch (c) {
      case 'nativo': return {
        titulo: 'Instalar o app da rádio', intro: 'Grátis, sem loja e sem cadastro. Fica um ícone na tela do seu aparelho para ouvir a rádio com um toque.',
        principal: { rotulo: 'Instalar agora', acao: 'nativo' }
      };
      case 'ios-safari': return {
        titulo: 'Instalar no iPhone', intro: 'São só 3 toques. Não precisa de App Store nem de cadastro.',
        passos: [
          [DESENHOS.barraIos, 'Toque no botão <b>Compartilhar</b>: o quadrado com uma setinha para cima. Fica embaixo da tela (no iPad, em cima). Não está vendo? Toque antes nos três pontinhos <b>•••</b>.'],
          [DESENHOS.menuIos, 'Desça a lista e toque em <b>Adicionar à Tela de Início</b>.'],
          [DESENHOS.topoIos, 'Toque em <b>Adicionar</b>, no canto de cima. Pronto!']
        ]
      };
      case 'ios-outro': return {
        titulo: 'Instalar no iPhone', intro: 'São só 3 toques. Não precisa de App Store nem de cadastro.',
        passos: [
          [DESENHOS.barraIosEndereco, 'Toque no botão <b>Compartilhar</b> (o quadrado com uma setinha), ao lado do endereço do site. Em alguns navegadores ele fica no menu <b>•••</b>.'],
          [DESENHOS.menuIos, 'Toque em <b>Adicionar à Tela de Início</b>.'],
          [DESENHOS.topoIos, 'Toque em <b>Adicionar</b>. Pronto!']
        ],
        nota: 'Se não aparecer essa opção, abra conexaocatolica.com no <b>Safari</b> e toque em INSTALAR de novo.'
      };
      case 'android-menu': return {
        titulo: 'Instalar no celular', intro: 'São só 3 toques. Não precisa da Play Store nem de cadastro.',
        passos: [
          [DESENHOS.barraAndroid, 'Toque nos <b>três pontinhos ⋮</b>, no canto de cima da tela.'],
          [DESENHOS.menuAndroid('Instalar app'), 'Toque em <b>Instalar app</b> ou em <b>Adicionar à tela inicial</b>.'],
          [DESENHOS.dialogo('Instalar'), 'Confirme em <b>Instalar</b>. Pronto!']
        ]
      };
      case 'android-samsung': return {
        titulo: 'Instalar no celular Samsung', intro: 'São só 3 toques. Não precisa da Play Store nem de cadastro.',
        passos: [
          [DESENHOS.barraSamsung, 'Toque nas <b>três linhas ☰</b>, embaixo da tela.'],
          [DESENHOS.menuAndroid('Adicionar página a'), 'Toque em <b>Adicionar página a</b> e depois em <b>Tela de início</b>.'],
          [DESENHOS.dialogo('Adicionar'), 'Confirme em <b>Adicionar</b>. Pronto!']
        ]
      };
      case 'android-firefox': return {
        titulo: 'Instalar no celular', intro: 'São só 3 toques. Não precisa da Play Store nem de cadastro.',
        passos: [
          [DESENHOS.barraAndroid, 'Toque nos <b>três pontinhos ⋮</b> do Firefox.'],
          [DESENHOS.menuAndroid('Adicionar à tela inicial'), 'Toque em <b>Adicionar à tela inicial</b> (ou <b>Instalar</b>).'],
          [DESENHOS.dialogo('Adicionar'), 'Confirme em <b>Adicionar</b>. Pronto!']
        ]
      };
      case 'pc-barra': return {
        titulo: 'Instalar no computador', intro: 'A rádio ganha um ícone ' + noPc + ', e abre numa janela própria.',
        passos: [
          [DESENHOS.barraPc, 'Clique no ícone de <b>instalar</b> no fim da barra de endereço (uma telinha com uma seta).'],
          [DESENHOS.menuAndroid('Instalar ' + NOME), 'Não apareceu? Abra o menu <b>⋮</b> (ou <b>…</b> no Edge) e escolha <b>Instalar</b> (no Edge: <b>Aplicativos › Instalar este site como aplicativo</b>).'],
          [DESENHOS.dialogo('Instalar'), 'Clique em <b>Instalar</b>. Pronto!']
        ]
      };
      case 'mac-safari': return {
        titulo: 'Instalar no Mac', intro: 'A rádio ganha um ícone no Dock e abre numa janela própria.',
        passos: [
          [DESENHOS.menuMac, 'No menu do alto da tela, clique em <b>Arquivo</b> e depois em <b>Adicionar ao Dock</b>.'],
          [DESENHOS.dialogo('Adicionar'), 'Clique em <b>Adicionar</b>. Pronto!']
        ],
        nota: 'Essa opção existe a partir do macOS Sonoma (14). Em Macs mais antigos, use o Chrome ou o Edge.'
      };
      case 'pc-firefox': return {
        titulo: 'Abra no Edge ou no Chrome', intro: 'Este navegador não instala apps no computador. Abra o endereço abaixo no <b>Edge</b> ou no <b>Chrome</b> e clique em INSTALAR.',
        secundario: true
      };
      case 'interno-android': return {
        titulo: 'Abra no Chrome para instalar', intro: 'Você abriu este link pelo <b>' + esc(d.app) + '</b>. Por aqui não é possível instalar.',
        principal: { rotulo: 'Abrir no Chrome', acao: 'chrome' },
        passos: [[DESENHOS.dialogo('Instalar'), 'No Chrome, toque em <b>Instalar</b>. Pronto!']],
        secundario: true
      };
      case 'interno-ios': return {
        titulo: 'Abra no Safari para instalar', intro: 'Você abriu este link pelo <b>' + esc(d.app) + '</b>. Por aqui não é possível instalar.',
        passos: [
          [DESENHOS.barraInterno, 'Toque nos <b>três pontinhos •••</b> ou no ícone da <b>bússola</b>.'],
          [DESENHOS.menuSafari, 'Toque em <b>Abrir no Safari</b> (ou <b>Abrir no navegador</b>).'],
          [DESENHOS.barraIos, 'No Safari, toque em <b>INSTALAR</b> de novo e siga os 3 passos.']
        ],
        secundario: true
      };
      default: return {
        titulo: 'Abra no navegador para instalar', intro: 'Você abriu este link pelo <b>' + esc(d.app || 'outro aplicativo') + '</b>. Copie o link e abra no navegador do aparelho.',
        secundario: true
      };
    }
  }

  /* ---------------- Estilo (injetado uma vez) ---------------- */
  var CSS = '' +
    '.ccg-fundo{position:fixed;inset:0;z-index:2147483000;background:rgba(2,10,36,.62);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);animation:ccg-in .18s ease-out}' +
    '.ccg{position:fixed;z-index:2147483001;left:50%;bottom:0;transform:translateX(-50%);width:min(560px,100%);max-height:92vh;max-height:92dvh;overflow-y:auto;overscroll-behavior:contain;' +
    'background:#fff;color:#1c2540;border-radius:26px 26px 0 0;padding:22px 20px calc(22px + env(safe-area-inset-bottom));box-shadow:0 -20px 60px -20px rgba(2,10,36,.6);' +
    'font:500 17px/1.5 var(--font-inter,Inter),system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;animation:ccg-sobe .24s cubic-bezier(.2,.8,.2,1)}' +
    '@media (min-width:761px){.ccg{top:50%;bottom:auto;transform:translate(-50%,-50%);border-radius:26px;padding:28px 28px 24px;animation:ccg-in .2s ease-out}}' +
    '.ccg *{box-sizing:border-box}' +
    '.ccg .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}' +
    '.ccg-topo{display:flex;align-items:center;gap:14px;padding-right:44px}' +
    '.ccg-topo img{width:54px;height:54px;border-radius:14px;flex:none;box-shadow:0 6px 16px -8px rgba(6,26,74,.6)}' +
    '.ccg h2{margin:0;font:900 1.4rem/1.15 var(--font-nunito,Nunito),system-ui,sans-serif;color:' + NAVY + '}' +
    '.ccg-intro{margin:12px 0 0;font-size:1.02rem;color:#3a4660}' +
    '.ccg-x{position:absolute;top:14px;right:14px;width:44px;height:44px;border-radius:50%;border:0;background:#eef1f8;color:' + NAVY + ';font-size:26px;line-height:1;cursor:pointer}' +
    '.ccg-btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:56px;margin-top:16px;padding:0 20px;border-radius:999px;border:0;cursor:pointer;text-decoration:none;' +
    'font:900 1.08rem var(--font-nunito,Nunito),system-ui,sans-serif;color:' + NAVY + ';background:linear-gradient(180deg,#ffe07a,#ffc61a 40%,' + OURO + ');box-shadow:0 12px 26px -10px rgba(245,164,0,.75)}' +
    '.ccg-btn2{background:#eef1f8;box-shadow:none;font-size:1rem;min-height:50px}' +
    '.ccg-passos{list-style:none;margin:18px 0 0;padding:0;display:grid;gap:14px}' +
    '.ccg-passos li{display:grid;grid-template-columns:36px 1fr;gap:4px 12px;align-items:start;padding:14px;border:1px solid #e3e9f4;border-radius:18px;background:#fafbfe}' +
    '.ccg-n{grid-row:span 2;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:' + NAVY + ';color:#fff;font:900 1.05rem var(--font-nunito,Nunito),sans-serif}' +
    '.ccg-fig svg{display:block;width:100%;max-width:300px;height:auto}' +
    '.ccg-fig text{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '.ccg-passos p{margin:6px 0 0;font-size:1.02rem}' +
    '.ccg-passos b,.ccg-intro b,.ccg-nota b{color:' + NAVY + ';font-weight:800}' +
    '.ccg-nota{margin:14px 0 0;padding:12px 14px;border-radius:14px;background:#fff6dc;font-size:.95rem;color:#5a4300}' +
    '.ccg-link{margin:14px 0 0;padding:12px 14px;border-radius:14px;background:#eef1f8;font:700 1rem/1.3 ui-monospace,Menlo,Consolas,monospace;color:' + NAVY + ';word-break:break-all;user-select:all;-webkit-user-select:all}' +
    '.ccg-fim{display:flex;align-items:center;gap:12px;margin-top:16px;padding:12px 14px;border-radius:16px;background:#eaf6ee;color:#14502c;font-size:.98rem}' +
    '.ccg-fim img{width:36px;height:36px;border-radius:9px;flex:none}' +
    '.ccg .ccg-anel{transform-box:fill-box;transform-origin:center;animation:ccg-pulso 1.6s ease-out infinite}' +
    '.ccg .ccg-anel-ret{animation:ccg-brilho 1.6s ease-in-out infinite}' +
    '.ccg :focus-visible{outline:3px solid ' + OURO + ';outline-offset:3px}' +
    '@keyframes ccg-pulso{0%{opacity:1;transform:scale(.9)}100%{opacity:0;transform:scale(1.35)}}' +
    '@keyframes ccg-brilho{50%{stroke-width:5}}' +
    '@keyframes ccg-in{from{opacity:0}}' +
    '@keyframes ccg-sobe{from{transform:translate(-50%,100%)}}' +
    '@media (prefers-reduced-motion:reduce){.ccg,.ccg-fundo,.ccg .ccg-anel,.ccg .ccg-anel-ret{animation:none}}';

  function estilo() {
    if (document.getElementById('ccg-estilo')) return;
    var s = document.createElement('style');
    s.id = 'ccg-estilo';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------------- Janela ---------------- */
  var aberta = null;

  function fechar() {
    if (!aberta) return;
    aberta.fundo.remove();
    aberta.caixa.remove();
    document.documentElement.style.overflow = aberta.overflow;
    removeEventListener('keydown', aberta.tecla, true);
    try { aberta.antes && aberta.antes.focus(); } catch (e) { /* elemento saiu da tela */ }
    var depois = aberta.aoFechar;
    aberta = null;
    if (depois) depois();
  }

  function copiar(url, botao) {
    var ok = function () { botao.textContent = 'Link copiado ✓'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { botao.textContent = 'Segure o dedo no link acima para copiar'; });
    else botao.textContent = 'Segure o dedo no link acima para copiar';
  }

  function abrir(opts) {
    opts = opts || {};
    fechar();
    var d = detectar();
    var c = caso(d, typeof opts.instalarAgora === 'function');
    if (c === 'instalado') { if (opts.aoInstalado) opts.aoInstalado(); return c; }
    var x = conteudo(c, d);
    var destino = opts.destino || '/app#instalar';
    var url = location.origin + destino;
    estilo();

    var h = '<button type="button" class="ccg-x" data-ccg="fechar" aria-label="Fechar">×</button>' +
      '<div class="ccg-topo"><img src="/icons/icon-192.png" alt=""><h2 id="ccg-titulo">' + esc(x.titulo) + '</h2></div>' +
      '<p class="ccg-intro">' + x.intro + '</p>';
    if (x.principal) h += '<button type="button" class="ccg-btn" data-ccg="' + x.principal.acao + '">' + esc(x.principal.rotulo) + '</button>';
    if (x.passos) {
      h += '<ol class="ccg-passos">';
      x.passos.forEach(function (p, i) { h += '<li><span class="ccg-n" aria-hidden="true">' + (i + 1) + '</span><div class="ccg-fig">' + p[0] + '</div><p><span class="sr-only">Passo ' + (i + 1) + ': </span>' + p[1] + '</p></li>'; });
      h += '</ol>';
    }
    if (x.nota) h += '<p class="ccg-nota">' + x.nota + '</p>';
    if (x.secundario) h += '<p class="ccg-link">' + esc(url.replace(/#.*$/, '')) + '</p><button type="button" class="ccg-btn ccg-btn2" data-ccg="copiar">Copiar o link</button>';
    if (x.passos && c.indexOf('interno') !== 0 && c !== 'pc-firefox') h += '<p class="ccg-fim"><img src="/icons/icon-192.png" alt="">Depois é só procurar o ícone da ' + NOME + ' ' + (d.so === 'ios' || d.so === 'android' ? 'na tela do celular' : 'no computador') + ' e tocar para ouvir.</p>';
    if (c !== 'nativo') h += '<button type="button" class="ccg-btn ccg-btn2" data-ccg="fechar">Entendi</button>';

    var fundo = document.createElement('div');
    fundo.className = 'ccg-fundo';
    fundo.setAttribute('data-ccg', 'fechar');
    var caixa = document.createElement('section');
    caixa.className = 'ccg';
    caixa.setAttribute('role', 'dialog');
    caixa.setAttribute('aria-modal', 'true');
    caixa.setAttribute('aria-labelledby', 'ccg-titulo');
    caixa.setAttribute('data-caso', c);
    caixa.innerHTML = h;

    var tecla = function (e) {
      if (e.key === 'Escape') { e.preventDefault(); fechar(); return; }
      if (e.key !== 'Tab') return;
      var f = caixa.querySelectorAll('button,a[href]');
      if (!f.length) return;
      var primeiro = f[0], ultimo = f[f.length - 1];
      if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
    };
    var clique = function (e) {
      var alvo = e.target.closest('[data-ccg]');
      if (!alvo) return;
      var acao = alvo.getAttribute('data-ccg');
      if (acao === 'fechar') fechar();
      else if (acao === 'copiar') copiar(url.replace(/#.*$/, ''), alvo);
      else if (acao === 'chrome') location.href = 'intent://' + location.host + destino.replace(/#.*$/, '') + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(url) + ';end';
      else if (acao === 'nativo') { var f = opts.instalarAgora; fechar(); f(); }
    };
    fundo.addEventListener('click', clique);
    caixa.addEventListener('click', clique);
    addEventListener('keydown', tecla, true);

    aberta = { fundo: fundo, caixa: caixa, tecla: tecla, antes: document.activeElement, overflow: document.documentElement.style.overflow, aoFechar: opts.aoFechar };
    document.documentElement.style.overflow = 'hidden';
    document.body.appendChild(fundo);
    document.body.appendChild(caixa);
    var primeiroBotao = caixa.querySelector('.ccg-btn:not(.ccg-btn2)') || caixa.querySelector('.ccg-x');
    primeiroBotao && primeiroBotao.focus();
    return c;
  }

  window.CCGuia = { detectar: detectar, caso: caso, abrir: abrir, fechar: fechar, instalado: instalado };
})();
