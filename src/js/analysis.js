/* Königsweg – Partieanalyse */
(function (G) {
  'use strict';
  var UI = G.UI, h = UI.h, Eng = UI.Eng, Sound = UI.Sound, Store = UI.Store;
  var C = G.Core, Chess = C.Chess, Coach = G.Coach, T = G.T, L = G.L;
  function dloc() { return G.I18N.get() === 'en' ? 'en-GB' : 'de-CH'; }
  function recName(r, side) { var n = side === 'w' ? r.white : r.black; if (n === 'Du') return T('Du'); if (r.botId && n === r.opp) { var b = G.DATA.bots.filter(function (x) { return x.id === r.botId; })[0]; if (b) return L(b, 'name'); } return G.App && G.App.localName ? G.App.localName(n, G.I18N.get()) : n; }
  var NS = 'http://www.w3.org/2000/svg';

  function uciOf(m) { return m.from + m.to + (m.promo || ''); }
  function parseGame(pgnText) {
    var games = C.parsePGN(pgnText), g = games[0];
    if (!g || !g.moves.length) return null;
    var pos = new Chess(g.fen || C.START), uci = [], sans = [], i;
    for (i = 0; i < g.moves.length; i++) {
      var mo = pos.move(g.moves[i]);
      if (!mo) break;
      uci.push(uciOf(mo)); sans.push(mo.san);
    }
    if (!uci.length) return null;
    return { startFen: pos.startFen, uci: uci, sans: sans, tags: g.tags, result: g.result, pos: pos };
  }

  function Analysis(host, opts) {
    this.host = host; this.opts = opts || {}; this.S = G.App.settings;
    this.game = null; this.res = null; this.rev = null; this.ply = 0; this.retry = null; this.stop = false;
    this.userColor = 'w';
    if (opts && opts.rec) this.load(opts.rec); else this.showSetup();
  }
  var A = Analysis.prototype;

  /* ---------- Setup ---------- */
  A.destroy = function () { this.stop = true; Eng.cancel(1); if (this.keyFn) document.removeEventListener('keydown', this.keyFn); };
  A.showSetup = function () {
    var self = this, host = this.host;
    host.innerHTML = '';
    var games = Store.get('games', []);
    var ta = h('textarea', { class: 'pgn-in', placeholder: '[Event "…"]\n\n1. e4 e5 2. Nf3 Nc6 …\n\nFüge hier eine PGN-Partie ein (z. B. von chess.com oder lichess).' });
    var err = h('div', { class: 'err' });
    var list = h('div', { class: 'glist' });
    if (!games.length) list.appendChild(h('div', { class: 'empty', text: 'Noch keine Partien gespeichert. Spiele gegen einen Bot, danach erscheint sie hier.' }));
    games.forEach(function (r) {
      var res = r.result === '1/2-1/2' ? '½' : (r.result === '1-0') === (r.userColor === 'w') ? 'S' : 'N';
      var cls = res === '½' ? 'd' : res === 'S' ? 'w' : 'l';
      list.appendChild(h('div', { class: 'grow' }, [
        h('button', { class: 'grow-main', type: 'button', onclick: function () { self.load(r); } }, [
          h('span', { class: 'gres ' + cls, text: res }),
          h('span', { class: 'gtxt' }, [h('b', { text: recName(r, 'w') + ' – ' + recName(r, 'b') }), h('small', { text: new Date(r.date).toLocaleDateString(dloc()) + ' · ' + T('{n} Halbzüge', { n: r.plies }) + ' · ' + T(r.reason) })])]),
        h('button', { class: 'icon-btn', title: 'PGN kopieren', type: 'button', onclick: function () { copy(r.pgn); } }, '⧉'),
        h('button', { class: 'icon-btn', title: 'Löschen', type: 'button', onclick: function () { var l = Store.get('games', []).filter(function (x) { return x.id !== r.id; }); Store.set('games', l); self.showSetup(); } }, '🗑')
      ]));
    });
    host.appendChild(h('div', { class: 'view-head' }, [h('h2', { text: 'Partieanalyse' }), h('p', { text: 'Lass deine Partien von der Engine bewerten: mit Brillant, Großartig, Fehler, Patzer, Genauigkeit und Bewertungsgraph. Komplett kostenlos und offline.' })]));
    host.appendChild(h('div', { class: 'an-setup' }, [
      h('div', { class: 'card' }, [h('h3', { text: 'Gespielte Partien' }), list]),
      h('div', { class: 'card' }, [h('h3', { text: 'PGN importieren' }), ta, err,
        h('div', { class: 'row' }, [
          h('button', { class: 'btn primary', type: 'button', onclick: function () {
            var g = parseGame(ta.value);
            if (!g) { err.textContent = T('Die Partie konnte nicht gelesen werden. Prüfe das PGN-Format.'); return; }
            err.textContent = '';
            self.load({ pgn: ta.value, userColor: 'w', white: g.tags.White || T('Weiß'), black: g.tags.Black || T('Schwarz'), imported: true });
          } }, 'Analysieren'),
          h('label', { class: 'btn ghost file' }, ['PGN-Datei öffnen', h('input', { type: 'file', accept: '.pgn,.txt', onchange: function (e) { var f = e.target.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { ta.value = rd.result; }; rd.readAsText(f); } })])
        ])
      ])
    ]));
  };
  function copy(text) {
    try { navigator.clipboard.writeText(text); } catch (e) {
      var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e2) { } document.body.removeChild(t);
    }
  }

  /* ---------- Analyse starten ---------- */
  A.load = function (rec) {
    var self = this, g = parseGame(rec.pgn);
    if (!g) { this.showSetup(); return; }
    this.rec = rec; this.game = g; this.userColor = rec.userColor || 'w'; this.stop = false;
    var host = this.host; host.innerHTML = '';
    var bar = h('div', { class: 'pg-fill' }), txt = h('div', { class: 'pg-txt', text: 'Analysiere Stellung 0 / ' + (g.uci.length + 1) });
    host.appendChild(h('div', { class: 'an-wait card' }, [
      h('h3', { text: 'Analyse läuft …' }), h('p', { text: (recName(rec, 'w') || T('Weiß')) + ' – ' + (recName(rec, 'b') || T('Schwarz')) + ' · ' + T('{n} Halbzüge', { n: g.uci.length }) }),
      h('div', { class: 'pg' }, bar), txt,
      h('button', { class: 'btn ghost', type: 'button', onclick: function () { self.stop = true; self.showSetup(); } }, 'Abbrechen')]));
    var q = this.S.depthMs || 450, jobs = [];
    for (var i = 0; i <= g.uci.length; i++) jobs.push({ type: 'analyze', startFen: g.startFen, moves: g.uci.slice(0, i), depth: 10, movetime: q, multipv: 2 });
    Eng.analyzeMany(jobs, function (d, n) { bar.style.width = (100 * d / n) + '%'; txt.textContent = T('Analysiere Stellung {d} / {n}', { d: d, n: n }); }, function () { return self.stop; }).then(function (res) {
      if (self.stop) return;
      for (var k = 0; k < res.length; k++) if (!res[k]) res[k] = { lines: [], score: 0 };
      self.res = res;
      self.rev = Coach.classifyGame({ startFen: g.startFen, moves: g.uci }, res, { strict: self.S.coach.strict });
      self.series = Coach.evalSeries({ startFen: g.startFen, moves: g.uci }, res);
      self.buildReview();
    });
  };

  /* ---------- Auswertung ---------- */
  A.buildReview = function () {
    var self = this, host = this.host, g = this.game, rev = this.rev;
    host.innerHTML = '';
    var root = this.root = h('div', { class: 'gv analysis' });
    this.evalBar = h('div', { class: 'evalbar' }, [h('div', { class: 'ev-b' }), h('div', { class: 'ev-w' }), h('span', { class: 'ev-t', text: '0.0' })]);
    this.boardEl = h('div', { class: 'board-host' });
    var wn = recName(this.rec, 'w') || T('Weiß'), bn = recName(this.rec, 'b') || T('Schwarz');
    this.topBar = h('div', { class: 'pbar top' }, [h('div', { class: 'pb-info' }, [h('div', { class: 'pb-name' }, [bn, h('span', { class: 'pb-elo', text: T('Schwarz') + ' · ' + rev.acc.b.toFixed(1) + '%' })])])]);
    this.botBar = h('div', { class: 'pbar bot' }, [h('div', { class: 'pb-info' }, [h('div', { class: 'pb-name' }, [wn, h('span', { class: 'pb-elo', text: T('Weiß') + ' · ' + rev.acc.w.toFixed(1) + '%' })])])]);
    root.appendChild(h('div', { class: 'gv-left' }, [this.evalBar, h('div', { class: 'gv-col' }, [this.topBar, this.boardEl, this.botBar])]));

    /* Seitenleiste */
    this.graphEl = h('div', { class: 'graph' });
    this.moveEl = h('div', { class: 'movelist big' });
    this.coachEl = h('div', { class: 'an-coach' });
    this.pvEl = h('div', { class: 'pv' });
    var side = h('div', { class: 'gv-side panel' }, [
      this.summary(), this.graphEl, this.coachEl, this.pvEl,
      h('div', { class: 'ml-wrap' }, this.moveEl),
      h('div', { class: 'nav an-nav' }, [
        h('button', { class: 'nb', type: 'button', title: 'Zum Anfang', onclick: function () { self.go(0); } }, '⏮'), h('button', { class: 'nb', type: 'button', title: 'Ein Zug zurück (Pfeil links)', onclick: function () { self.go(self.ply - 1); } }, '◀'),
        h('button', { class: 'nb main', type: 'button', title: 'Ein Zug vor (Pfeil rechts)', onclick: function () { self.go(self.ply + 1); } }, '▶'), h('button', { class: 'nb', type: 'button', title: 'Zum Ende', onclick: function () { self.go(g.uci.length); } }, '⏭'),
        h('button', { class: 'nb', type: 'button', title: 'Brett drehen', onclick: function () { self.board.flip(); } }, '⇅')]),
      h('div', { class: 'controls an-controls' }, [
        h('button', { class: 'btn', type: 'button', onclick: function () { self.nextMistake(); } }, [h('span', { class: 'ic', text: '⏭' }), h('span', { class: 'lb', text: 'Nächster Fehler' })]),
        h('button', { class: 'btn primary', type: 'button', onclick: function () { self.startRetry(); } }, [h('span', { class: 'ic', text: '🎯' }), h('span', { class: 'lb', text: 'Fehler üben' })]),
        h('button', { class: 'btn', type: 'button', onclick: function () { copy(self.rec.pgn); self.flash(T('PGN kopiert')); } }, [h('span', { class: 'ic', text: '⧉' }), h('span', { class: 'lb', text: 'PGN' })]),
        h('button', { class: 'btn', type: 'button', onclick: function () { self.destroy(); self.showSetup(); } }, [h('span', { class: 'ic', text: '☰' }), h('span', { class: 'lb', text: 'Andere Partie' })])])
    ]);
    root.appendChild(side);
    host.appendChild(root);
    this.board = new G.Board(this.boardEl, {
      coords: this.S.coords, autoQueen: this.S.autoQueen,
      canSelect: function (sq, pc) { return !!self.retry && pc.color === self.retry.color; },
      getTargets: function (sq) { return self.retry ? self.retry.pos.movesFrom(sq).map(function (m) { return { to: m.to, cap: !!m.captured }; }) : []; },
      onMove: function (f, t, p) { return self.retryMove(f, t, p); }
    });
    this.board.showTargets = this.S.legal;
    this.board.setOrientation(this.userColor);
    this.keyFn = function (e) {
      if (!document.body.contains(root)) { document.removeEventListener('keydown', self.keyFn); return; }
      if (e.key === 'ArrowLeft') self.go(self.ply - 1); else if (e.key === 'ArrowRight') self.go(self.ply + 1);
    };
    document.addEventListener('keydown', this.keyFn);
    this.renderGraph(); this.renderMoves(); this.go(0, true);
    var firstBad = rev.moves.filter(function (m) { return m.mover === self.userColor && /^(mistake|blunder|miss)$/.test(m.cls); })[0];
    if (firstBad) this.flash(T('Drücke „Nächster Fehler“, um deine größten Fehler zu sehen.'));
  };
  A.flash = function (t) {
    var f = h('div', { class: 'toast', text: t }); this.root.appendChild(f); setTimeout(function () { f.classList.add('out'); setTimeout(function () { f.remove(); }, 400); }, 2200);
  };

  A.summary = function () {
    var rev = this.rev, self = this, acc = rev.acc;
    var ring = function (v, col) {
      var r = 26, c = 2 * Math.PI * r, d = c * v / 100;
      return h('div', { class: 'ring', html: '<svg viewBox="0 0 64 64" width="64" height="64"><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="6"/><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + d + ' ' + c + '" transform="rotate(-90 32 32)"/></svg><b>' + v.toFixed(0) + '</b>' });
    };
    var head = h('div', { class: 'sum-head' }, [
      h('div', { class: 'sum-side' }, [ring(acc.w, '#e9e4d6'), h('small', { text: 'Weiß' })]),
      h('div', { class: 'sum-mid' }, [h('div', { class: 'sum-t', text: 'Genauigkeit' }), h('small', { text: Coach.summaryText(self.S.coach.persona, acc[self.userColor], rev.counts[self.userColor], self.S.coach.name) })]),
      h('div', { class: 'sum-side' }, [ring(acc.b, '#8f8fa3'), h('small', { text: 'Schwarz' })])]);
    var tbl = h('div', { class: 'sum-tbl' });
    Coach.ORDER.forEach(function (k) {
      var m = Coach.CLS[k], a = rev.counts.w[k], b = rev.counts.b[k];
      if (!a && !b && (k === 'excellent' || k === 'good')) { /* leer ausblenden nur für selten */ }
      tbl.appendChild(h('div', { class: 'sum-row' }, [h('span', { class: 'sw', text: a }), h('span', { class: 'sl' }, [h('i', { class: 'ci', style: { background: m.color }, text: m.sym }), ' ', L(m, 'label')]), h('span', { class: 'sb', text: b })]));
    });
    return h('div', { class: 'summary' }, [head, tbl]);
  };

  A.renderGraph = function () {
    var self = this, el = this.graphEl, ser = this.series, n = ser.length;
    el.innerHTML = '';
    var W = 400, Hh = 70, svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('class', 'gsvg');
    var pts = ser.map(function (v, i) { return [i / Math.max(1, n - 1) * W, Hh - Coach.winPct(v) / 100 * Hh]; });
    var d = 'M0 ' + Hh + ' ' + pts.map(function (p) { return 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ') + ' L' + W + ' ' + Hh + ' Z';
    var bg = document.createElementNS(NS, 'rect'); bg.setAttribute('width', W); bg.setAttribute('height', Hh); bg.setAttribute('fill', '#2a2c33'); svg.appendChild(bg);
    var area = document.createElementNS(NS, 'path'); area.setAttribute('d', d); area.setAttribute('fill', '#e9e4d6'); svg.appendChild(area);
    var mid = document.createElementNS(NS, 'line'); mid.setAttribute('x1', 0); mid.setAttribute('x2', W); mid.setAttribute('y1', Hh / 2); mid.setAttribute('y2', Hh / 2); mid.setAttribute('stroke', 'rgba(120,120,120,.6)'); mid.setAttribute('stroke-width', '1'); svg.appendChild(mid);
    this.rev.moves.forEach(function (m) {
      if (!/^(blunder|mistake|miss|brilliant|great)$/.test(m.cls)) return;
      var x = (m.i + 1) / Math.max(1, n - 1) * W, y = pts[m.i + 1] ? pts[m.i + 1][1] : Hh / 2;
      var c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 3.2); c.setAttribute('fill', Coach.CLS[m.cls].color); c.setAttribute('stroke', '#111'); c.setAttribute('stroke-width', '.8'); svg.appendChild(c);
    });
    this.cursor = document.createElementNS(NS, 'line'); this.cursor.setAttribute('y1', 0); this.cursor.setAttribute('y2', Hh); this.cursor.setAttribute('stroke', '#d9a441'); this.cursor.setAttribute('stroke-width', '2'); svg.appendChild(this.cursor);
    el.appendChild(svg);
    el.addEventListener('click', function (e) { var r = el.getBoundingClientRect(); self.go(Math.round((e.clientX - r.left) / r.width * (n - 1))); });
    this.graphN = n;
  };
  A.renderMoves = function () {
    var self = this, el = this.moveEl; el.innerHTML = '';
    var g = this.game, st = g.startFen.split(' '), off = st[1] === 'b' ? 1 : 0, num = +st[5] || 1;
    this.rev.moves.forEach(function (m, i) {
      var ply = i + off;
      if (ply % 2 === 0) el.appendChild(h('span', { class: 'mn', text: (num + (ply >> 1)) + '.' }));
      else if (i === 0) el.appendChild(h('span', { class: 'mn', text: num + '…' }));
      var meta = Coach.CLS[m.cls];
      el.appendChild(h('span', { class: 'mv', 'data-p': i + 1, onclick: function () { self.go(i + 1); } }, [h('i', { class: 'ci sm', style: { background: meta.color }, text: meta.sym }), m.san]));
    });
  };

  A.go = function (ply, quiet) {
    var g = this.game, rev = this.rev, n = g.uci.length;
    if (this.retry) this.endRetry();
    ply = Math.max(0, Math.min(n, ply)); this.ply = ply;
    var fen = ply === 0 ? g.startFen : rev.moves[ply - 1].fenAfter;
    this.board.setFen(fen); this.board.clearSel();
    var mv = ply ? rev.moves[ply - 1] : null;
    this.board.setLast(mv ? mv.from : null, mv ? mv.to : null);
    var tmp = new Chess(fen); this.board.setCheck(tmp.inCheck() ? C.sqName(tmp.ks[tmp.turn]) : null);
    if (mv) { var m = Coach.CLS[mv.cls]; this.board.setBadge(mv.to, m.color, m.sym); } else this.board.setBadge(null);
    var arrows = [];
    if (mv && mv.bestUci && !mv.isBest && mv.cls !== 'book' && !/^(excellent|good)$/.test(mv.cls)) arrows.push({ from: mv.bestUci.slice(0, 2), to: mv.bestUci.slice(2, 4), color: '#35b36a' });
    this.board.setArrows(arrows);
    var self = this;
    Array.prototype.forEach.call(this.moveEl.querySelectorAll('.mv'), function (e) { e.classList.toggle('cur', +e.dataset.p === ply); });
    var cur = this.moveEl.querySelector('.cur'); if (cur) cur.scrollIntoView({ block: 'nearest' });
    if (this.cursor) { var x = ply / Math.max(1, this.graphN - 1) * 400; this.cursor.setAttribute('x1', x); this.cursor.setAttribute('x2', x); }
    this.setEval(this.series[ply]);
    this.renderCoach(mv, ply);
    if (!quiet && mv) Sound.play(mv.mo.captured ? 'capture' : 'move');
  };
  A.setEval = function (cp) {
    var pct = Coach.winPct(cp), eb = this.evalBar;
    eb.querySelector('.ev-w').style.height = pct + '%';
    var t = Math.abs(cp) > 29000 ? 'M' + Math.ceil((30000 - Math.abs(cp)) / 2) : (Math.abs(cp) / 100).toFixed(1);
    var tt = eb.querySelector('.ev-t'); tt.textContent = t; tt.className = 'ev-t ' + (cp >= 0 ? 'on-w' : 'on-b');
    eb.classList.toggle('flip', this.board && this.board.orient === 'b');
  };
  A.pvSan = function (fen, pv) {
    var p = new Chess(fen), out = [];
    for (var i = 0; i < pv.length && i < 7; i++) { var m = p.move({ from: pv[i].slice(0, 2), to: pv[i].slice(2, 4), promo: pv[i][4] }); if (!m) break; out.push((i === 0 ? (p.turn ? '' : '') : '') + m.san); }
    return out;
  };
  /* Der Coach spricht auch in der Analyse (eigene Clips haben Vorrang vor der Sprachausgabe) */
  A.coachSpeak = function (mv, text) {
    if (!G.Voice || !text) return;
    if (!this._voiced) { this._voiced = true; return; }   /* beim Öffnen der Analyse nicht sofort loslegen */
    var vs = mv ? Coach.voiceSlots(mv) : [];
    if (vs.length) G.Voice.play(vs);
    G.Voice.speak(text);
  };
  A.renderCoach = function (mv, ply) {
    var el = this.coachEl, S = this.S, pers = S.coach.persona, verb = S.coach.verbosity;
    el.innerHTML = '';
    var cc = S.coach, av = G.GameView.avatar(cc, 40);
    var text, tag = null;
    if (!mv) { text = ply === 0 ? 'Wir gehen die Partie gemeinsam durch. Ich markiere Brillantes, Fehler und Patzer. Nutze die Pfeiltasten zum Blättern.' : ''; }
    else {
      tag = Coach.CLS[mv.cls];
      text = Coach.feedback(pers, mv.cls);
      var ex = Coach.extra(pers, mv); if (ex) text = (mv.cls === 'brilliant' ? ex + ' ' + text : text + ' ' + ex);
      if (mv.cls === 'book' && mv.book) text = T('Buchzug: {b}.', { b: mv.book }) + ' ' + text;
      var bad = /^(inaccuracy|mistake|miss|blunder)$/.test(mv.cls);
      if (bad && mv.bestSan) { text += ' ' + Coach.explainBetter(mv.bestSan, mv.bestMo, mv.evalBefore, ply); if (verb >= 2 && mv.reply) text += ' ' + Coach.punishText(mv.reply, mv.replyMo); }
      else if (verb >= 3) text += ' ' + Coach.describeMove(mv.mo, ply);
    }
    var evTxt = this.series[ply] != null ? T('Bewertung: ') + (Math.abs(this.series[ply]) > 29000 ? (this.series[ply] > 0 ? '+' : '-') + 'M' + Math.ceil((30000 - Math.abs(this.series[ply])) / 2) : (this.series[ply] > 0 ? '+' : '') + (this.series[ply] / 100).toFixed(1)) : '';
    el.appendChild(av);
    el.appendChild(h('div', { class: 'ac-body' }, [
      mv ? h('div', { class: 'ac-head' }, [h('span', { class: 'bub-tag', style: { background: tag.color }, text: tag.sym + ' ' + L(tag, 'label') }), h('b', { text: sanLabel(this.game, ply, mv.san) }), h('span', { class: 'ev', text: evTxt })]) : null,
      h('div', { class: 'ac-text', text: text })]));
    this.coachSpeak(mv, text);
    /* Engine-Hauptvariante der aktuellen Stellung */
    var r = this.res[ply], pv = r && r.lines && r.lines[0] ? r.lines[0].pv : null;
    this.pvEl.innerHTML = '';
    if (pv && pv.length) {
      var fen = ply === 0 ? this.game.startFen : this.rev.moves[ply - 1].fenAfter;
      var sans = this.pvSan(fen, pv);
      this.pvEl.appendChild(h('span', { class: 'pv-l', text: 'Engine' })); this.pvEl.appendChild(h('span', { class: 'pv-m', text: sans.join(' ') }));
    }
  };
  function sanLabel(g, ply, san) {
    var st = g.startFen.split(' '), off = st[1] === 'b' ? 1 : 0, num = +st[5] || 1, p = ply - 1 + off;
    return (num + (p >> 1)) + (p % 2 === 0 ? '. ' : '… ') + san;
  }
  A.nextMistake = function () {
    var self = this, ms = this.rev.moves, uc = this.userColor, i;
    for (i = this.ply; i < ms.length; i++) if (/^(mistake|blunder|miss)$/.test(ms[i].cls) && (this.rec.imported || ms[i].mover === uc)) { this.go(i + 1); return; }
    for (i = 0; i < Math.min(this.ply, ms.length); i++) if (/^(mistake|blunder|miss)$/.test(ms[i].cls) && (this.rec.imported || ms[i].mover === uc)) { this.go(i + 1); return; }
    this.flash(T('Keine Fehler gefunden. Starke Partie!'));
  };

  /* ---------- Fehler üben ---------- */
  A.startRetry = function () {
    var self = this, uc = this.userColor;
    var list = this.rev.moves.filter(function (m) { return /^(mistake|blunder|miss|inaccuracy)$/.test(m.cls) && (self.rec.imported || m.mover === uc) && m.bestUci; });
    if (!list.length) { this.flash(T('Keine Fehler zum Üben. Gut gespielt!')); return; }
    this.retryList = list; this.retryIdx = (this.retryIdx == null ? 0 : this.retryIdx) % list.length;
    this.beginRetry(list[this.retryIdx]);
  };
  A.beginRetry = function (m) {
    var pos = new Chess(m.fenBefore);
    this.retry = { m: m, pos: pos, color: m.mover, tries: 0 };
    this.board.setFen(m.fenBefore); this.board.setOrientation(m.mover); this.board.setArrows([]); this.board.setBadge(null); this.board.setLast(null); this.board.clearSel();
    this.board.setInteractive('both');
    var tmp = new Chess(m.fenBefore); this.board.setCheck(tmp.inCheck() ? C.sqName(tmp.ks[tmp.turn]) : null);
    this.setEval(this.series[m.i]);
    var el = this.coachEl; el.innerHTML = '';
    var self = this;
    el.appendChild(G.GameView.avatar(this.S.coach, 40));
    el.appendChild(h('div', { class: 'ac-body' }, [
      h('div', { class: 'ac-head' }, [h('span', { class: 'bub-tag', style: { background: '#5b8def' }, text: '🎯 ' + T('Fehler') + ' ' + (this.retryIdx + 1) + '/' + this.retryList.length }), h('b', { text: sanLabel(this.game, m.i + 1, '?') })]),
      h('div', { class: 'ac-text', text: T('Hier hast du {m} gespielt ({c}). Finde den besseren Zug für {s}.', { m: m.san, c: L(Coach.CLS[m.cls], 'label'), s: T(m.mover === 'w' ? 'Weiß' : 'Schwarz') }) }),
      h('div', { class: 'bub-btns' }, [
        h('button', { class: 'btn sm', type: 'button', onclick: function () { self.board.setArrows([{ from: m.bestUci.slice(0, 2), to: m.bestUci.slice(2, 4), color: '#35b36a' }]); } }, 'Lösung zeigen'),
        h('button', { class: 'btn sm ghost', type: 'button', onclick: function () { self.retryIdx++; self.startRetry(); } }, 'Überspringen'),
        h('button', { class: 'btn sm ghost', type: 'button', onclick: function () { self.go(m.i + 1); } }, 'Beenden')])]));
    G.Voice && G.Voice.speak(el.querySelector('.ac-text').textContent);
  };
  A.endRetry = function () { this.retry = null; this.board.setInteractive(null); this.board.setOrientation(this.userColor); };
  A.retryMove = function (from, to, promo) {
    var r = this.retry; if (!r) return false;
    var mo = r.pos.findMove({ from: from, to: to, promo: promo }); if (!mo) return false;
    var u = uciOf(mo), m = r.m, self = this, ok = u === m.bestUci;
    if (!ok && m.lines[1] && u === m.lines[1].move && Coach.winPct(m.lines[0].score) - Coach.winPct(m.lines[1].score) < 5) ok = true;
    r.tries++;
    if (ok) {
      this.board.play(mo, false); Sound.play('right');
      var okTxt = Coach.feedback(this.S.coach.persona, 'best') + ' ' + T(u === m.bestUci ? 'Das ist der beste Zug.' : 'Das ist ebenfalls sehr gut.');
      this.coachEl.querySelector('.ac-text').textContent = okTxt; G.Voice && G.Voice.speak(okTxt);
      var btns = this.coachEl.querySelector('.bub-btns'); btns.innerHTML = '';
      btns.appendChild(h('button', { class: 'btn sm primary', type: 'button', onclick: function () { self.retryIdx++; self.startRetry(); } }, 'Nächster Fehler'));
      btns.appendChild(h('button', { class: 'btn sm ghost', type: 'button', onclick: function () { self.go(m.i + 1); } }, 'Beenden'));
      this.board.setInteractive(null);
      return true;
    }
    Sound.play('wrong');
    var failTxt = T(r.tries >= 2 ? 'Das ist leider nicht der beste Zug. Versuch es nochmal oder lass dir die Lösung zeigen.' : 'Das ist leider nicht der beste Zug. Versuch es nochmal.');
    this.coachEl.querySelector('.ac-text').textContent = failTxt; G.Voice && G.Voice.speak(failTxt);
    return false;
  };

  G.Analysis = Analysis;
})(window);
