/* Königsweg – App: Navigation, Einstellungen, Menüs */
(function (G) {
  'use strict';
  var UI = G.UI, h = UI.h, Store = UI.Store, Sound = UI.Sound, Eng = UI.Eng;
  var D = G.DATA, C = G.Core, T = G.T, L = G.L;

  var BOARDS = {
    holz: { n: 'Holz', lt: '#ecdcb8', dk: '#b58a62', tex: 'wood' },
    gruen: { n: 'Klassisch Grün', lt: '#eeeed2', dk: '#769656', tex: '' },
    blau: { n: 'Schiefer', lt: '#dee3e6', dk: '#8ca2ad', tex: '' },
    nuss: { n: 'Nussbaum', lt: '#cfae82', dk: '#7a5236', tex: 'wood' },
    marmor: { n: 'Marmor', lt: '#e8e8e8', dk: '#9ba3ae', tex: 'marble' },
    nacht: { n: 'Mitternacht', lt: '#7384a3', dk: '#3b4663', tex: 'glass' },
    koralle: { n: 'Koralle', lt: '#f4e1d2', dk: '#cf7f6a', tex: '' },
    violett: { n: 'Amethyst', lt: '#e8e0f2', dk: '#8c78b5', tex: 'glass' },
    eigen: { n: 'Eigene Farben', lt: '#f0d9b5', dk: '#b58863', tex: '' }
  };
  var PIECES = {
    klassisch: { n: 'Klassisch', wf: '#f6f1e6', ws: '#2a2118', wd: '#2a2118', bf: '#4d4238', bs: '#120e0a', bd: '#e6dccb', sw: 3.2, sh: 'drop-shadow(0 2px 1.5px rgba(0,0,0,.35))' },
    modern: { n: 'Modern', wf: '#ffffff', ws: '#c3c7ce', wd: '#7c828d', bf: '#2d3037', bs: '#0f1013', bd: '#9aa1ad', sw: 1.8, sh: 'drop-shadow(0 3px 2px rgba(0,0,0,.3))' },
    kontrast: { n: 'Kontrast', wf: '#ffffff', ws: '#000000', wd: '#000000', bf: '#181818', bs: '#ffffff', bd: '#ffffff', sw: 3.8, sh: 'none' },
    neon: { n: 'Neon', wf: '#e9fdff', ws: '#18d9f0', wd: '#0aa5b8', bf: '#1a0f2e', bs: '#ff4fd8', bd: '#ff9be9', sw: 3, sh: 'drop-shadow(0 0 5px rgba(120,230,255,.5))' },
    gold: { n: 'Gold & Ebenholz', wf: '#fff0c2', ws: '#7d5e17', wd: '#7d5e17', bf: '#35291a', bs: '#d9a441', bd: '#f1d38a', sw: 3, sh: 'drop-shadow(0 2px 2px rgba(0,0,0,.4))' },
    eigen: { n: 'Eigene Farben', wf: '#ffffff', ws: '#222222', wd: '#222222', bf: '#333333', bs: '#000000', bd: '#dddddd', sw: 3, sh: 'drop-shadow(0 2px 1.5px rgba(0,0,0,.35))' }
  };
  var COACH_PRESETS = [
    { name: 'Coach Lena', name_en: 'Coach Lena', emoji: '🦉', hue: 150, persona: 'warm', d: 'Geduldig und ermutigend.', d_en: 'Patient and encouraging.' },
    { name: 'Blitz-Benno', name_en: 'Blitz Ben', emoji: '🎧', hue: 285, persona: 'speed', d: 'Blitz-Streamer: schnell, frech, fair.', d_en: 'Blitz streamer: fast, cheeky, fair.' },
    { name: 'Kommentator Kai', name_en: 'Commentator Kai', emoji: '🎙️', hue: 20, persona: 'hype', d: 'Laut und dramatisch bei jedem Zug.', d_en: 'Loud and dramatic about every move.' },
    { name: 'Witz-Wanda', name_en: 'Witty Wanda', emoji: '🎭', hue: 330, persona: 'dry', d: 'Trockener Humor, kluge Beobachtungen.', d_en: 'Deadpan humour, clever observations.' },
    { name: 'Professor Brandt', name_en: 'Professor Brandt', emoji: '🎓', hue: 215, persona: 'sachlich', d: 'Sachlich wie ein Lehrbuch.', d_en: 'Analytical like a textbook.' },
    { name: 'Meister Kroll', name_en: 'Master Kroll', emoji: '🐺', hue: 0, persona: 'streng', d: 'Fordernd, ohne Schönreden.', d_en: 'Demanding, no sugar-coating.' }
  ];
  var EMOJIS = ['🦉', '🦊', '🐺', '🦁', '🐲', '🧙', '🤖', '👩‍🏫', '👨‍🏫', '🦅', '🐻', '🎓', '👑', '🔮', '🐉', '🦄'];
  var DEFAULTS = {
    name: 'Du', board: 'holz', pieces: 'klassisch', cLt: '#f0d9b5', cDk: '#b58863', cWf: '#ffffff', cBf: '#333333',
    coords: true, legal: true, anim: true, sound: true, vol: 0.6, premove: true, autoQueen: false, scale: 1, depthMs: 450,
    lang: 'de',
    coach: { name: 'Coach Lena', emoji: '🦉', img: '', lang: 'auto', voice: true, hue: 150, persona: 'warm', verbosity: 2, strict: 1, feedback: true }
  };

  var App = G.App = { settings: null, cur: null, view: '' };

  function loadSettings() {
    var s = Store.get('settings', null) || {}, d = JSON.parse(JSON.stringify(DEFAULTS)), k;
    for (k in s) if (k !== 'coach') d[k] = s[k];
    if (s.coach) for (k in s.coach) d.coach[k] = s.coach[k];
    if (!BOARDS[d.board]) d.board = 'holz'; if (!PIECES[d.pieces]) d.pieces = 'klassisch';
    return d;
  }
  function langSeg(after) {
    var seg = h('div', { class: 'segs' });
    [['de', 'Deutsch'], ['en', 'English']].forEach(function (l) {
      seg.appendChild(h('button', { class: 'seg' + (App.settings.lang === l[0] ? ' on' : ''), type: 'button', onclick: function () { App.setLang(l[0]); after && after(); } }, l[1]));
    });
    return seg;
  }
  /* Namen der Coach-Vorlagen (und „Du“/„You“) folgen der Sprache; selbst gewählte Namen bleiben */
  function localName(n, lang) {
    var hit = null; COACH_PRESETS.forEach(function (cp) { if (n === cp.name || n === cp.name_en) hit = cp; });
    if (hit) return lang === 'en' ? hit.name_en : hit.name;
    if (n === 'Du' || n === 'You') return lang === 'en' ? 'You' : 'Du';
    return n;
  }
  App.localName = localName;
  function syncNames() { var s = App.settings; s.coach.name = localName(s.coach.name, s.lang); s.name = localName(s.name, s.lang); }
  App.setLang = function (l) {
    App.settings.lang = l === 'en' ? 'en' : 'de'; G.I18N.set(App.settings.lang); syncNames(); Store.set('settings', App.settings);
    if (App.shell) App.shell();
    document.title = T('Königsweg – Schach offline');
  };
  App.save = function () { Store.set('settings', App.settings); App.applyTheme(); };
  function applyCoachLang() { var cch = App.settings.coach; cch.tts = cch.tts || { mode: 'off', key: '', voiceId: '', model: 'eleven_multilingual_v2', sysVoice: '', rate: 1 }; G.Voice.cfg = cch.tts; G.Voice.on = App.settings.coach.voice !== false; G.Voice.vol = App.settings.vol; if (!G.Voice._l) { G.Voice._l = 1; G.Voice.load(); } var l = App.settings.coach.lang; G.Coach.langOverride = l === 'de' || l === 'en' ? l : null; }
  App.applyTheme = function () {
    var s = App.settings, b = BOARDS[s.board], p = PIECES[s.pieces], r = document.documentElement.style, body = document.body;
    var lt = s.board === 'eigen' ? s.cLt : b.lt, dk = s.board === 'eigen' ? s.cDk : b.dk;
    r.setProperty('--lt', lt); r.setProperty('--dk', dk);
    var wf = s.pieces === 'eigen' ? s.cWf : p.wf, bf = s.pieces === 'eigen' ? s.cBf : p.bf;
    r.setProperty('--wf', wf); r.setProperty('--ws', p.ws); r.setProperty('--wd', p.wd); r.setProperty('--bf', bf); r.setProperty('--bs-c', p.bs); r.setProperty('--bd-c', p.bd);
    r.setProperty('--sw', p.sw); r.setProperty('--pshadow', p.sh);
    ['wood', 'marble', 'glass'].forEach(function (t) { body.classList.toggle('tex-' + t, b.tex === t && s.board !== 'eigen'); });
    body.classList.toggle('no-anim', !s.anim);
    r.setProperty('--scale', s.scale);
    Sound.on = !!s.sound; Sound.vol = s.vol; applyCoachLang();
  };

  /* ---------- Navigation ---------- */
  var NAV = [
    ['play', '♟', 'Gegen Bots spielen', 'Spielen'], ['train', '🎓', 'Training mit Coach', 'Training'], ['openings', '📖', 'Eröffnungen', 'Eröffnungen'],
    ['analysis', '🔍', 'Partieanalyse', 'Analyse'], ['settings', '⚙', 'Einstellungen', 'Optionen']
  ];
  App.go = function (view, params) {
    if (App.cur && App.cur.destroy) { try { App.cur.destroy(); } catch (e) { } }
    App.cur = null; App.view = view;
    Eng.cancel(0); Eng.cancel(1);
    var host = App.host; host.innerHTML = ''; host.scrollTop = 0;
    document.body.classList.toggle('in-game', false);
    Array.prototype.forEach.call(App.nav.children, function (b) { b.classList.toggle('on', b.dataset.v === view); });
    var fn = Views[view]; if (fn) fn(host, params || {});
  };
  var Views = {};

  /* ---------- Spielen ---------- */
  var tcSel = { m: 5, i: 0 };
  Views.play = function (host) {
    var st = Store.get('playcfg', { bot: 'e1200', color: 'r', tc: { m: 10, i: 0 }, hints: true, takeback: true });
    var bot = D.bots.filter(function (b) { return b.id === st.bot; })[0] || D.bots[5];
    var sel = { bot: bot, color: st.color, tc: st.tc, hints: st.hints, takeback: st.takeback };
    host.appendChild(h('div', { class: 'view-head' }, [h('h2', { text: 'Gegen Bots spielen' }), h('p', { text: 'Von 150 bis 3000 Elo in fünf Stufen, dazu Charakter-Bots mit eigenem Stil. Die Elo-Angaben sind Schätzwerte der eingebauten Engine.' })]));
    var wrap = h('div', { class: 'play-wrap' });
    var left = h('div', { class: 'bots' }), right = h('div', { class: 'cfg panel' });
    var cardEls = {};
    function botCard(b) {
      var el = h('button', { class: 'bot' + (sel.bot.id === b.id ? ' on' : ''), type: 'button', onclick: function () { sel.bot = b; refresh(); } }, [
        G.GameView.avatar(b, 46), h('div', { class: 'bt' }, [h('div', { class: 'bn', text: L(b, 'name') }), h('div', { class: 'bb', text: L(b, 'bio') })]), h('div', { class: 'be', text: b.elo })]);
      cardEls[b.id] = el; return el;
    }
    /* Gruppen wie bei chess.com: nach Spielstärke geordnet, dazu die Charakter-Bots */
    var GROUPS = [
      { id: 'new', t: 'Neu im Schach', d: 'Du lernst gerade die Regeln. Die Bots machen viele Fehler.', min: 0, max: 700 },
      { id: 'beg', t: 'Anfänger', d: 'Du kennst die Grundlagen und spielst gern Partien.', min: 800, max: 1200 },
      { id: 'int', t: 'Fortgeschritten', d: 'Taktik und Eröffnungswissen werden wichtig.', min: 1300, max: 1700 },
      { id: 'exp', t: 'Experte', d: 'Sichere Technik und kaum grobe Fehler.', min: 1800, max: 2300 },
      { id: 'mas', t: 'Meister', d: 'Meisterstärke bis zur vollen Kraft der Engine.', min: 2400, max: 9999 }
    ];
    var grpFilter = 'all', sections = {};
    var chips = h('div', { class: 'grp-chips' });
    function chip(id, label) { var c = h('button', { class: 'chip' + (grpFilter === id ? ' on' : ''), type: 'button', 'data-g': id, onclick: function () { grpFilter = id; Object.keys(sections).forEach(function (k) { sections[k].hidden = !(id === 'all' || id === k); }); Array.prototype.forEach.call(chips.children, function (x) { x.classList.toggle('on', x.getAttribute('data-g') === id); }); } }, label); return c; }
    chips.appendChild(chip('all', 'Alle'));
    GROUPS.concat([{ id: 'char', t: 'Charakter-Bots' }]).forEach(function (g) { chips.appendChild(chip(g.id, g.t)); });
    left.appendChild(chips);
    GROUPS.forEach(function (g) {
      var list = D.bots.filter(function (b) { return b.kind === 'elo' && b.elo >= g.min && b.elo <= g.max; }); if (!list.length) return;
      var sec = h('section', { class: 'bsec' }), lo = list[0].elo, hi = list[list.length - 1].elo;
      sec.appendChild(h('div', { class: 'grp-h' }, [h('h4', { class: 'grp', text: g.t }), h('span', { class: 'grp-r', text: lo + ' – ' + hi + ' Elo' })]));
      sec.appendChild(h('p', { class: 'grp-d', text: g.d }));
      var gr = h('div', { class: 'bgrid' }); list.forEach(function (b) { gr.appendChild(botCard(b)); }); sec.appendChild(gr);
      sections[g.id] = sec; left.appendChild(sec);
    });
    var csec = h('section', { class: 'bsec' }); csec.appendChild(h('div', { class: 'grp-h' }, [h('h4', { class: 'grp', text: 'Charakter-Bots' }), h('span', { class: 'grp-r', text: T('{n} Bots', { n: D.bots.filter(function (b) { return b.kind === 'char'; }).length }) })]));
    csec.appendChild(h('p', { class: 'grp-d', text: 'Eigene Spielstile: Sie opfern, tauschen, schieben Randbauern oder spielen feste Eröffnungen.' }));
    var g2 = h('div', { class: 'bgrid' }); D.bots.filter(function (b) { return b.kind === 'char'; }).forEach(function (b) { g2.appendChild(botCard(b)); }); csec.appendChild(g2);
    sections.char = csec; left.appendChild(csec);
    var preview = h('div', { class: 'cfg-bot' }), colorSeg = h('div', { class: 'segs wide' }), tcBox = h('div', { class: 'tcs' });
    var hintsT = toggle('Tipps erlauben', sel.hints, function (v) { sel.hints = v; }), tbT = toggle('Zurücknehmen erlauben', sel.takeback, function (v) { sel.takeback = v; });
    function refresh() {
      Object.keys(cardEls).forEach(function (k) { cardEls[k].classList.toggle('on', k === sel.bot.id); });
      preview.innerHTML = '';
      preview.appendChild(G.GameView.avatar(sel.bot, 64));
      preview.appendChild(h('div', {}, [h('div', { class: 'bn big', text: L(sel.bot, 'name') }), h('div', { class: 'be2', text: sel.bot.elo + ' Elo' }), h('div', { class: 'bb', text: L(sel.bot, 'bio') })]));
    }
    [['w', 'Weiß'], ['r', 'Zufall'], ['b', 'Schwarz']].forEach(function (c) {
      colorSeg.appendChild(h('button', { class: 'seg' + (sel.color === c[0] ? ' on' : ''), type: 'button', onclick: function (e) { sel.color = c[0]; Array.prototype.forEach.call(colorSeg.children, function (x) { x.classList.remove('on'); }); e.currentTarget.classList.add('on'); } }, c[1]));
    });
    D.times.forEach(function (g) {
      var row = h('div', { class: 'tc-row' }, [h('div', { class: 'tc-g', text: g.group })]);
      var bs = h('div', { class: 'tc-b' });
      g.items.forEach(function (it) {
        bs.appendChild(h('button', { class: 'tc' + (sel.tc.m === it.m && sel.tc.i === it.i ? ' on' : ''), type: 'button', onclick: function (e) { sel.tc = { m: it.m, i: it.i }; tcBox.querySelectorAll('.tc').forEach(function (x) { x.classList.remove('on'); }); e.currentTarget.classList.add('on'); cm.value = it.m || ''; ci.value = it.i; } }, it.n));
      });
      row.appendChild(bs); tcBox.appendChild(row);
    });
    var cm = h('input', { type: 'number', min: 0, max: 180, class: 'num', value: sel.tc.m || '', placeholder: 'Min.' });
    var ci = h('input', { type: 'number', min: 0, max: 60, class: 'num', value: sel.tc.i || 0, placeholder: 'Sek.' });
    function customTc() { var m = Math.max(0, Math.min(180, +cm.value || 0)), i = Math.max(0, Math.min(60, +ci.value || 0)); sel.tc = { m: m, i: i }; tcBox.querySelectorAll('.tc').forEach(function (x) { x.classList.remove('on'); }); }
    cm.addEventListener('input', customTc); ci.addEventListener('input', customTc);
    right.appendChild(preview);
    right.appendChild(h('h5', { text: 'Du spielst' })); right.appendChild(colorSeg);
    right.appendChild(h('h5', { text: 'Bedenkzeit' })); right.appendChild(tcBox);
    right.appendChild(h('div', { class: 'custom-tc' }, [h('span', { text: 'Eigene Zeit' }), cm, h('span', { text: 'Min. +' }), ci, h('span', { text: 'Sek.' })]));
    right.appendChild(hintsT); right.appendChild(tbT);
    right.appendChild(h('button', { class: 'btn primary big', type: 'button', onclick: function () {
      var color = sel.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : sel.color;
      Store.set('playcfg', { bot: sel.bot.id, color: sel.color, tc: sel.tc, hints: sel.hints, takeback: sel.takeback });
      App.startGame({ mode: 'bot', bot: sel.bot, userColor: color, tc: sel.tc, hints: sel.hints, takeback: sel.takeback, pickColor: sel.color });
    } }, 'Partie starten'));
    wrap.appendChild(left); wrap.appendChild(right); host.appendChild(wrap);
    refresh();
    setTimeout(function () { var o = cardEls[sel.bot.id]; if (o && o.scrollIntoView) o.scrollIntoView({ block: 'center' }); }, 30);
  };
  function toggle(label, val, fn) {
    var b = h('button', { class: 'tog' + (val ? ' on' : ''), type: 'button', role: 'switch', 'aria-checked': val ? 'true' : 'false' }, [h('span', { class: 'tl', text: label }), h('i', { class: 'sw' })]);
    b.addEventListener('click', function () { val = !val; b.classList.toggle('on', val); b.setAttribute('aria-checked', val ? 'true' : 'false'); fn(val); });
    return b;
  }
  App.startGame = function (cfg) {
    App.host.innerHTML = '';
    document.body.classList.add('in-game');
    cfg.onExit = function () { App.go(cfg.mode === 'coach' ? 'train' : 'play'); };
    App.cur = new G.GameView(App.host, cfg);
    App.cur.destroy = (function (gv) { return function () { G.GameView.prototype.destroy.call(gv); }; })(App.cur);
  };
  App.newGameLike = function (cfg, swap) {
    var c = {}; for (var k in cfg) c[k] = cfg[k];
    if (swap) c.userColor = cfg.userColor === 'w' ? 'b' : 'w';
    App.startGame(c);
  };
  App.analyzeSaved = function (id) {
    var rec = Store.get('games', []).filter(function (r) { return r.id === id; })[0];
    App.go('analysis', { rec: rec });
  };

  /* ---------- Training ---------- */
  var PRESETS = [
    { n: 'Normale Partie', fen: null, d: 'Volle Ausgangsstellung' },
    { n: 'Matt mit Dame', fen: '8/8/8/4k3/8/8/2Q5/4K3 w - - 0 1', d: 'König und Dame gegen König' },
    { n: 'Matt mit Turm', fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1', d: 'König und Turm gegen König' },
    { n: 'Zwei Läufer', fen: '8/8/8/4k3/8/8/8/2BBK3 w - - 0 1', d: 'Läuferpaar gegen König' },
    { n: 'Opposition', fen: '8/8/8/3k4/8/3K4/3P4/8 w - - 0 1', d: 'Bauernendspiel: König und Bauer' },
    { n: 'Lucena', fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', d: 'Turmendspiel, Brückenbau' },
    { n: 'Dame gegen Bauer', fen: '8/8/8/8/8/2K5/p7/1k1Q4 w - - 0 1', d: 'Dame gegen Freibauern auf der 7. Reihe' }
  ];
  function eloLabel(e) { return e < 600 ? 'Neuling' : e < 1000 ? 'Anfänger' : e < 1400 ? 'Hobbyspieler' : e < 1800 ? 'Klubspieler' : e < 2200 ? 'Experte' : e < 2600 ? 'Meister' : 'Großmeister'; }
  Views.train = function (host) {
    var S = App.settings, st = Store.get('traincfg', { elo: 1200, color: 'r', tc: { m: 0, i: 0 }, feedback: true, hints: true, takeback: true, preset: 0 });
    var sel = st;
    host.appendChild(h('div', { class: 'view-head' }, [h('h2', { text: 'Training mit Coach' }), h('p', { text: 'Spiele gegen deinen Coach in der Stärke, die du willst. Er bewertet jeden Zug live, erklärt Fehler und zeigt dir bessere Alternativen.' })]));
    var coachCard = h('div', { class: 'card coach-card' }, [G.GameView.avatar(S.coach, 72), h('div', {}, [
      h('div', { class: 'cc-n', text: S.coach.name }), h('div', { class: 'cc-p', text: T('Stil: {s}', { s: L(G.Coach.PERSONAS[S.coach.persona], 'label') }) + ' · ' + L(G.Coach.PERSONAS[S.coach.persona], 'desc') }),
      h('button', { class: 'btn sm ghost', type: 'button', onclick: function () { App.go('settings', { tab: 'coach' }); } }, 'Coach anpassen')])]);
    var eloOut = h('div', { class: 'elo-out' }), eloLbl = h('div', { class: 'elo-lbl' });
    var slider = h('input', { type: 'range', min: 400, max: 3000, step: 50, value: sel.elo, class: 'range big' });
    function upd() { sel.elo = +slider.value; eloOut.textContent = sel.elo; eloLbl.textContent = T(eloLabel(sel.elo)); slider.style.setProperty('--p', ((sel.elo - 400) / 2600 * 100) + '%'); }
    slider.addEventListener('input', upd); upd();
    var colorSeg = h('div', { class: 'segs wide' });
    [['w', 'Weiß'], ['r', 'Zufall'], ['b', 'Schwarz']].forEach(function (c) { colorSeg.appendChild(h('button', { class: 'seg' + (sel.color === c[0] ? ' on' : ''), type: 'button', onclick: function (e) { sel.color = c[0]; Array.prototype.forEach.call(colorSeg.children, function (x) { x.classList.remove('on'); }); e.currentTarget.classList.add('on'); } }, c[1])); });
    var tcSeg = h('div', { class: 'segs wide wrap' });
    [{ m: 0, i: 0, n: 'Ohne Uhr' }, { m: 5, i: 0, n: '5 min' }, { m: 10, i: 0, n: '10 min' }, { m: 15, i: 10, n: '15 | 10' }, { m: 3, i: 2, n: '3 | 2' }].forEach(function (t) {
      tcSeg.appendChild(h('button', { class: 'seg' + (sel.tc.m === t.m && sel.tc.i === t.i ? ' on' : ''), type: 'button', onclick: function (e) { sel.tc = { m: t.m, i: t.i }; Array.prototype.forEach.call(tcSeg.children, function (x) { x.classList.remove('on'); }); e.currentTarget.classList.add('on'); } }, t.n));
    });
    var presets = h('div', { class: 'presets' });
    PRESETS.forEach(function (p, i) {
      presets.appendChild(h('button', { class: 'preset' + (sel.preset === i ? ' on' : ''), type: 'button', onclick: function (e) { sel.preset = i; presets.querySelectorAll('.preset').forEach(function (x) { x.classList.remove('on'); }); e.currentTarget.classList.add('on'); } }, [h('b', { text: p.n }), h('small', { text: p.d })]));
    });
    var panel = h('div', { class: 'cfg panel wide' }, [
      h('h5', { text: 'Stärke des Coaches' }), h('div', { class: 'elo-row' }, [eloOut, h('div', {}, [h('div', { class: 'elo-t', text: 'Elo' }), eloLbl])]), slider,
      h('h5', { text: 'Du spielst' }), colorSeg, h('h5', { text: 'Bedenkzeit' }), tcSeg,
      h('h5', { text: 'Stellung' }), presets,
      toggle('Live-Feedback zu jedem Zug', sel.feedback, function (v) { sel.feedback = v; }), toggle('Tipps erlauben', sel.hints, function (v) { sel.hints = v; }), toggle('Zurücknehmen erlauben', sel.takeback, function (v) { sel.takeback = v; }),
      h('button', { class: 'btn primary big', type: 'button', onclick: function () {
        var color = sel.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : sel.color;
        Store.set('traincfg', sel);
        var p = PRESETS[sel.preset];
        App.startGame({ mode: 'coach', elo: sel.elo, bot: { id: 'coach', name: S.coach.name, elo: sel.elo, emoji: S.coach.emoji, img: S.coach.img, hue: S.coach.hue, kind: 'coach' }, userColor: color, tc: sel.tc, feedback: sel.feedback, hints: sel.hints, takeback: sel.takeback, startFen: p.fen || undefined, noBook: !!p.fen, pickColor: sel.color });
      } }, 'Training starten')
    ]);
    host.appendChild(h('div', { class: 'train-wrap' }, [coachCard, panel]));
  };

  /* ---------- Eröffnungen ---------- */
  Views.openings = function (host, params) {
    function list() { G.Openings.list(host, function (o) { study(o); }); }
    function study(o, mode) {
      host.innerHTML = '';
      document.body.classList.add('in-game');
      App.cur = new G.Openings.Study(host, o, { mode: mode, onExit: function () { document.body.classList.remove('in-game'); App.cur = null; list(); } });
    }
    list();
  };

  /* ---------- Analyse ---------- */
  Views.analysis = function (host, params) {
    document.body.classList.toggle('in-game', !!(params && params.rec));
    App.cur = new G.Analysis(host, params);
    var orig = App.cur.showSetup; var self = App.cur;
    App.cur.showSetup = function () { document.body.classList.remove('in-game'); orig.call(self); };
    var origLoad = App.cur.load; App.cur.load = function (r) { document.body.classList.add('in-game'); origLoad.call(self, r); };
  };

  /* ---------- Einstellungen ---------- */
  Views.settings = function (host, params) {
    var S = App.settings, tab = (params && params.tab) || 'board';
    var body = h('div', { class: 'set-body' }), tabs = h('div', { class: 'segs wide set-tabs' });
    [['board', 'Brett & Figuren'], ['coach', 'Coach'], ['general', 'Allgemein']].forEach(function (t) {
      tabs.appendChild(h('button', { class: 'seg' + (tab === t[0] ? ' on' : ''), type: 'button', onclick: function () { App.go('settings', { tab: t[0] }); } }, t[1]));
    });
    host.appendChild(h('div', { class: 'view-head' }, [h('h2', { text: 'Einstellungen' }), h('p', { text: 'Alles wird automatisch gespeichert.' })]));
    host.appendChild(tabs); host.appendChild(body);
    function chipRow(map, key, onChange) {
      var row = h('div', { class: 'chips' });
      Object.keys(map).forEach(function (k) {
        var m = map[k], sw = key === 'board' ? h('span', { class: 'sw-b' }, [h('i', { style: { background: k === 'eigen' ? S.cLt : m.lt } }), h('i', { style: { background: k === 'eigen' ? S.cDk : m.dk } }), h('i', { style: { background: k === 'eigen' ? S.cDk : m.dk } }), h('i', { style: { background: k === 'eigen' ? S.cLt : m.lt } })]) : null;
        var chip = h('button', { class: 'chip big' + (S[key] === k ? ' on' : ''), type: 'button', onclick: function () { S[key] = k; row.querySelectorAll('.chip').forEach(function (x) { x.classList.remove('on'); }); chip.classList.add('on'); App.save(); onChange && onChange(); } }, [sw, m.n]);
        row.appendChild(chip);
      });
      return row;
    }
    function colorIn(label, key) { return h('label', { class: 'color-in' }, [h('span', { text: label }), h('input', { type: 'color', value: S[key], oninput: function (e) { S[key] = e.target.value; App.save(); } })]); }
    function row(label, ctl, hint) { return h('div', { class: 'set-row' }, [h('div', { class: 'sr-l' }, [h('b', { text: label }), hint ? h('small', { text: hint }) : null]), h('div', { class: 'sr-c' }, ctl)]); }

    if (tab === 'board') {
      var prev = h('div', { class: 'prev-board' });
      var pb;
      var mkPrev = function () {
        pb = new G.Board(prev, { coords: S.coords }); pb.setFen('r1bq1rk1/ppp2ppp/2n1pn2/3p4/1bPP4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 8'); pb.setLast('e2', 'e3'); pb.setInteractive(null);
        pb.setArrows([{ from: 'c4', to: 'd5', color: '#35b36a' }]);
        pb.showTargets = true;
      };
      body.appendChild(h('div', { class: 'set-grid' }, [
        h('div', { class: 'set-col' }, [
          h('div', { class: 'card' }, [h('h3', { text: 'Brettdesign' }), chipRow(BOARDS, 'board', function () { sect.style.display = S.board === 'eigen' ? '' : 'none'; }),
            (function () { var s = h('div', { class: 'colors' }, [colorIn('Helle Felder', 'cLt'), colorIn('Dunkle Felder', 'cDk')]); sect = s; s.style.display = S.board === 'eigen' ? '' : 'none'; return s; })()]),
          h('div', { class: 'card' }, [h('h3', { text: 'Figurensatz' }), chipRow(PIECES, 'pieces', function () { psect.style.display = S.pieces === 'eigen' ? '' : 'none'; }),
            (function () { var s = h('div', { class: 'colors' }, [colorIn('Weiße Figuren', 'cWf'), colorIn('Schwarze Figuren', 'cBf')]); psect = s; s.style.display = S.pieces === 'eigen' ? '' : 'none'; return s; })()]),
          h('div', { class: 'card' }, [h('h3', { text: 'Anzeige' }),
            row('Koordinaten anzeigen', toggle('', S.coords, function (v) { S.coords = v; App.save(); pb.setCoords(v); })),
            row('Mögliche Züge anzeigen', toggle('', S.legal, function (v) { S.legal = v; App.save(); }), 'Beim Anklicken einer Figur'),
            row('Zuganimation', toggle('', S.anim, function (v) { S.anim = v; App.save(); })),
            row('Brettgröße', (function () { var r = h('input', { type: 'range', min: 0.7, max: 1.15, step: 0.05, value: S.scale, class: 'range' }); r.addEventListener('input', function () { S.scale = +r.value; App.save(); }); return r; })())
          ])]),
        h('div', { class: 'set-col sticky' }, [h('div', { class: 'card' }, [h('h3', { text: 'Vorschau' }), prev])])]));
      var sect, psect; mkPrev();
    } else if (tab === 'coach') {
      var cc = S.coach;
      var avBox = h('div', { class: 'av-prev' });
      var upAv = function () { avBox.innerHTML = ''; avBox.appendChild(G.GameView.avatar(cc, 84)); };
      upAv();
      var emo = h('div', { class: 'emojis' });
      EMOJIS.forEach(function (e) { emo.appendChild(h('button', { class: 'emo' + (cc.emoji === e ? ' on' : ''), type: 'button', onclick: function (ev) { cc.emoji = e; emo.querySelectorAll('.emo').forEach(function (x) { x.classList.remove('on'); }); ev.currentTarget.classList.add('on'); App.save(); upAv(); } }, e)); });
      var fileIn = h('input', { type: 'file', accept: 'image/*', style: { display: 'none' } });
      var imgMsg = h('small', { class: 'hint', text: '' });
      fileIn.addEventListener('change', function () {
        var f = fileIn.files && fileIn.files[0]; if (!f) return;
        var rd = new FileReader();
        rd.onload = function () {
          var im = new Image();
          im.onload = function () {
            var cv = document.createElement('canvas'), n = 256; cv.width = cv.height = n;
            var sc = Math.max(n / im.width, n / im.height), w = im.width * sc, hh = im.height * sc, x = h2(n - w), y = h2(n - hh);
            var cx = cv.getContext('2d'); cx.drawImage(im, x, y, w, hh);
            cc.img = cv.toDataURL('image/jpeg', 0.88); App.save(); upAv(); imgMsg.textContent = T('Bild gespeichert.');
          };
          im.onerror = function () { imgMsg.textContent = T('Das Bild konnte nicht gelesen werden.'); };
          im.src = rd.result;
        };
        rd.readAsDataURL(f); fileIn.value = '';
      });
      function h2(v) { return v / 2; }
      var imgRow = h('div', { class: 'img-row' }, [
        h('button', { class: 'btn sm', type: 'button', onclick: function () { fileIn.click(); } }, '🖼 Eigenes Bild hochladen'),
        h('button', { class: 'btn sm ghost', type: 'button', onclick: function () { cc.img = ''; App.save(); upAv(); imgMsg.textContent = ''; } }, 'Bild entfernen'), fileIn, imgMsg]);
      var hue = h('input', { type: 'range', min: 0, max: 359, value: cc.hue, class: 'range hue' });
      hue.addEventListener('input', function () { cc.hue = +hue.value; App.save(); upAv(); });
      var presetBox = h('div', { class: 'presets-coach' });
      COACH_PRESETS.forEach(function (cp) {
        presetBox.appendChild(h('button', { class: 'cpreset', type: 'button', onclick: function () {
          cc.name = L(cp, 'name'); cc.emoji = cp.emoji; cc.hue = cp.hue; cc.persona = cp.persona; App.save(); App.go('settings', { tab: 'coach' });
        } }, [h('span', { class: 'cp-e', text: cp.emoji }), h('span', {}, [h('b', { text: L(cp, 'name') }), h('small', { text: L(cp, 'd') })])]));
      });
      var persons = h('div', { class: 'personas' });
      G.Coach.PERSONA_ORDER.forEach(function (k) {
        var p = G.Coach.PERSONAS[k];
        var card = h('button', { class: 'persona' + (cc.persona === k ? ' on' : ''), type: 'button', onclick: function () { cc.persona = k; persons.querySelectorAll('.persona').forEach(function (x) { x.classList.remove('on'); }); card.classList.add('on'); App.save(); sample(); } }, [h('b', { text: L(p, 'label') }), h('small', { text: L(p, 'desc') })]);
        persons.appendChild(card);
      });
      var sampleEl = h('div', { class: 'bub coach sample' });
      var sample = function () { sampleEl.innerHTML = ''; sampleEl.appendChild(h('div', { class: 'bub-tag', style: { background: G.Coach.CLS.mistake.color }, text: '? ' + L(G.Coach.CLS.mistake, 'label') })); sampleEl.appendChild(h('div', { class: 'bub-t', text: G.Coach.feedback(cc.persona, 'mistake') })); };
      sample();
      var nameIn = h('input', { type: 'text', class: 'txt', value: cc.name, maxlength: 24, oninput: function (e) { cc.name = e.target.value || 'Coach'; App.save(); } });
      var verb = h('div', { class: 'segs' });
      [[1, 'Kurz'], [2, 'Normal'], [3, 'Ausführlich']].forEach(function (v) { verb.appendChild(h('button', { class: 'seg' + (cc.verbosity === v[0] ? ' on' : ''), type: 'button', onclick: function (e) { cc.verbosity = v[0]; Array.prototype.forEach.call(verb.children, function (x) { x.classList.remove('on'); }); e.currentTarget.classList.add('on'); App.save(); } }, v[1])); });
      var strict = h('input', { type: 'range', min: 0.7, max: 1.4, step: 0.1, value: cc.strict, class: 'range' }); strict.addEventListener('input', function () { cc.strict = +strict.value; App.save(); });
      body.appendChild(h('div', { class: 'set-grid' }, [
        h('div', { class: 'set-col' }, [
          h('div', { class: 'card' }, [h('h3', { text: 'Dein Coach' }), h('div', { class: 'coach-edit' }, [avBox, h('div', { class: 'ce-f' }, [h('label', { text: 'Name' }), nameIn, h('label', { text: 'Avatar' }), emo, imgRow, h('label', { text: 'Farbe' }), hue])])]),
          h('div', { class: 'card' }, [h('h3', { text: 'Coach-Vorlagen' }), h('p', { class: 'hint', text: 'Fertige Coaches mit Name, Avatar und Stil. Du kannst danach alles ändern.' }), presetBox]),
          h('div', { class: 'card' }, [h('h3', { text: 'Persönlichkeit' }), persons, sampleEl]),
          G.Voice.card(h, App.settings, function () { App.save(); }, toggle),
          h('div', { class: 'card' }, [h('h3', { text: 'Verhalten' }),
            row('Ausführlichkeit', verb, 'Wie viel der Coach erklärt'),
            row('Coach-Sprache', (function () { var sg = h('div', { class: 'segs' }); [['auto', 'Wie Oberfläche'], ['de', 'Deutsch'], ['en', 'English']].forEach(function (l) { sg.appendChild(h('button', { class: 'seg' + ((cc.lang || 'auto') === l[0] ? ' on' : ''), type: 'button', onclick: function (e) { cc.lang = l[0]; Array.prototype.forEach.call(sg.children, function (x) { x.classList.remove('on'); }); e.currentTarget.classList.add('on'); App.save(); sample(); } }, l[1])); }); return sg; })(), 'Sprache der Coach-Kommentare, unabhängig von der Oberfläche'),
            row('Strenge der Bewertung', strict, 'Locker bis streng bei Fehlern'),
            row('Live-Feedback im Training', toggle('', cc.feedback, function (v) { cc.feedback = v; App.save(); }))])])]));
    } else {
      var nm = h('input', { type: 'text', class: 'txt', value: S.name, maxlength: 20, oninput: function (e) { S.name = e.target.value || 'Du'; App.save(); } });
      var vol = h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: S.vol, class: 'range' }); vol.addEventListener('input', function () { S.vol = +vol.value; App.save(); });
      var dseg = h('div', { class: 'segs' });
      [[250, 'Schnell'], [450, 'Normal'], [1000, 'Gründlich']].forEach(function (v) { dseg.appendChild(h('button', { class: 'seg' + (S.depthMs === v[0] ? ' on' : ''), type: 'button', onclick: function (e) { S.depthMs = v[0]; Array.prototype.forEach.call(dseg.children, function (x) { x.classList.remove('on'); }); e.currentTarget.classList.add('on'); App.save(); } }, v[1])); });
      body.appendChild(h('div', { class: 'set-grid one' }, [h('div', { class: 'set-col' }, [
        h('div', { class: 'card' }, [h('h3', { text: 'Spiel' }),
          row('Sprache', langSeg(function () { App.go('settings', { tab: 'general' }); }), 'Language'),
          row('Dein Name', nm),
          row('Premove', toggle('', S.premove, function (v) { S.premove = v; App.save(); }), 'Zug vorplanen, während der Gegner dran ist. Rechtsklick bricht ab.'),
          row('Automatisch Dame umwandeln', toggle('', S.autoQueen, function (v) { S.autoQueen = v; App.save(); }))]),
        h('div', { class: 'card' }, [h('h3', { text: 'Ton' }), row('Sound', toggle('', S.sound, function (v) { S.sound = v; App.save(); Sound.play('move'); })), row('Lautstärke', vol)]),
        h('div', { class: 'card' }, [h('h3', { text: 'Analyse' }), row('Gründlichkeit', dseg, 'Mehr Zeit pro Stellung ergibt genauere Bewertungen')]),
        h('div', { class: 'card' }, [h('h3', { text: 'Daten' }), row('Gespeicherte Partien löschen', h('button', { class: 'btn danger sm', type: 'button', onclick: function () { if (confirm(T('Alle gespeicherten Partien löschen?'))) Store.set('games', []); } }, 'Löschen')),
          row('Eröffnungs-Fortschritt zurücksetzen', h('button', { class: 'btn danger sm', type: 'button', onclick: function () { if (confirm(T('Fortschritt zurücksetzen?'))) Store.set('prog', {}); } }, 'Zurücksetzen'))]),
        h('div', { class: 'card about' }, [h('h3', { text: 'Über Königsweg' }), h('p', { text: 'Komplett offline. Eigene Schach-Engine (Alpha-Beta-Suche), regelbasierter Coach, keine Konten, keine Daten verlassen deinen Computer.' })])])]));
    }
  };

  /* ---------- Start ---------- */
  App.init = function () {
    App.settings = loadSettings();
    G.Openings.loadCustom();
    G.I18N.set(App.settings.lang); syncNames();
    document.title = T('Königsweg – Schach offline');
    App.applyTheme(); applyCoachLang();
    Eng.init();
    var LOGO = '<svg viewBox="0 0 100 100" width="34" height="34"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1cf86"/><stop offset="1" stop-color="#b9842a"/></linearGradient></defs><rect width="100" height="100" rx="22" fill="#1d2027"/><path d="M47 14h6v9h9v6h-9v8h-6v-8h-9v-6h9z M32 74h36c-1-8 2-12 5-20 3-9-1-18-8-22H42c-8 4-11 13-8 22 3 8 6 12-2 20z" fill="url(#lg)"/><rect x="28" y="76" width="44" height="9" rx="3" fill="url(#lg)"/></svg>';
    App.shell = function () {
      var app = document.getElementById('app'); app.innerHTML = '';
      App.nav = h('nav', { class: 'nav-list' });
      NAV.forEach(function (n) { App.nav.appendChild(h('button', { class: 'nav-i' + (App.view === n[0] ? ' on' : ''), type: 'button', 'data-v': n[0], onclick: function () { App.go(n[0]); } }, [h('span', { class: 'ni', text: n[1] }), h('span', { class: 'nl', text: n[2] }), h('span', { class: 'ns', text: n[3] })])); });
      var lg = h('div', { class: 'lang-sw' });
      [['de', 'DE'], ['en', 'EN']].forEach(function (l) { lg.appendChild(h('button', { class: 'lg' + (App.settings.lang === l[0] ? ' on' : ''), type: 'button', title: l[0] === 'de' ? 'Deutsch' : 'English', onclick: function () { App.setLang(l[0]); App.go(App.view, App.view === 'settings' ? { tab: 'general' } : undefined); } }, l[1])); });
      var brand = h('div', { class: 'brand' }, [h('div', { class: 'logo', html: LOGO }),
        h('div', {}, [h('div', { class: 'bn1', text: 'Königsweg' }), h('div', { class: 'bn2', text: 'Schach offline' })])]);
      var main = App.host = h('main', { class: 'main' });
      app.appendChild(h('aside', { class: 'side' }, [brand, App.nav, lg, (/Electron/i.test(navigator.userAgent) || window.Capacitor ? null : h('a', { class: 'get-desktop', href: 'https://github.com/schmavis777-hue/Koenigsweg-Chess-Offline', target: '_blank', rel: 'noopener noreferrer', title: T('Desktop-Version (Windows) auf GitHub holen') }, [h('span', { class: 'ni', text: '⬇' }), h('span', { text: T('Desktop-Version holen') })])), h('div', { class: 'side-foot', text: 'Alles kostenlos · komplett offline' })]));
      app.appendChild(main);
    };
    App.shell();
    /* Android-App (Capacitor): Zurück-Taste, dauerhafter Speicher */
    App.toast = function (txt) { var t = h('div', { class: 'toast', text: txt }); document.body.appendChild(t); setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 400); }, 1800); };
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }
    try {
      var capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App, lastBack = 0;
      if (capApp && capApp.addListener) capApp.addListener('backButton', function () {
        if (document.querySelector('.modal, .overlay, .shade')) { var cl = document.querySelector('.modal .x, .overlay .x'); if (cl) cl.click(); return; }
        if (document.body.classList.contains('in-game')) { App.toast(T('Zum Verlassen unten „Zurück zum Menü“ nutzen')); return; }
        if (App.view !== 'play') { App.go('play'); return; }
        var now = Date.now(); if (now - lastBack < 2000) { capApp.exitApp(); return; }
        lastBack = now; App.toast(T('Nochmal drücken zum Beenden'));
      });
    } catch (e) { }
    document.addEventListener('pointerdown', function () { Sound.ctx(); }, { once: true });
    App.go('play');
  };
  G.App.BOARDS = BOARDS; G.App.PIECES = PIECES;
  window.addEventListener('DOMContentLoaded', App.init);
})(window);
