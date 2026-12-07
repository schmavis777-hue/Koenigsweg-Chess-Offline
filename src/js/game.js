/* Königsweg – Spielansicht (Bots & Coach-Training) */
(function (G) {
  'use strict';
  var UI = G.UI, h = UI.h, Eng = UI.Eng, Sound = UI.Sound, Store = UI.Store;
  var T = G.T, L = G.L, C = G.Core, Chess = C.Chess, Coach = G.Coach, D = G.DATA;
  var START_COUNT = { p: 8, n: 2, b: 2, r: 2, q: 1 }, VAL = { p: 1, n: 3, b: 3, r: 5, q: 9 };

  function rand(a, b) { return a + Math.random() * (b - a); }
  function uciOf(m) { return m.from + m.to + (m.promo || ''); }
  function avatar(b, size) {
    var e = h('div', { class: 'avatar', style: { width: size + 'px', height: size + 'px', fontSize: Math.round(size * 0.52) + 'px', background: b.img ? 'center / cover no-repeat url(' + b.img + ')' : 'linear-gradient(145deg,hsl(' + b.hue + ',55%,48%),hsl(' + ((b.hue + 40) % 360) + ',55%,28%))' } }, b.img ? '' : b.emoji);
    return e;
  }

  function GameView(host, cfg) {
    this.host = host; this.cfg = cfg;
    this.S = G.App.settings;
    this.userColor = cfg.userColor;
    this.botColor = cfg.userColor === 'w' ? 'b' : 'w';
    this.pos = new Chess(cfg.startFen || C.START);
    this.tc = cfg.tc || { m: 0, i: 0 };
    this.clock = { w: this.tc.m * 60000, b: this.tc.m * 60000 };
    this.last = null; this.over = false; this.premove = null; this.viewPly = null; this.tok = 0;
    this.cls = {}; this.msgs = []; this.timer = null; this.lastTick = 0; this.clockOn = false;
    this.prefetch = null; this.fbToken = 0; this.evalCp = null; this.drawsOffered = 0; this.hintUsed = 0;
    this.startedAt = Date.now();
    this.build();
    this.begin();
  }
  var P = GameView.prototype;

  P.build = function () {
    var self = this, cfg = this.cfg, isCoach = cfg.mode === 'coach', bot = cfg.bot;
    this.host.innerHTML = '';
    var root = this.root = h('div', { class: 'gv' });
    /* linke Spalte */
    this.evalBar = h('div', { class: 'evalbar' + (isCoach && cfg.feedback ? '' : ' hidden') }, [h('div', { class: 'ev-b' }), h('div', { class: 'ev-w' }), h('span', { class: 'ev-t', text: '0.0' })]);
    this.topBar = this.playerBar(this.botColor, true);
    this.botBar = this.playerBar(this.userColor, false);
    this.boardEl = h('div', { class: 'board-host' });
    var col = h('div', { class: 'gv-col' }, [this.topBar.el, this.boardEl, this.botBar.el]);
    root.appendChild(h('div', { class: 'gv-left' }, [this.evalBar, col]));
    /* rechte Spalte */
    this.chatEl = h('div', { class: 'chat' });
    this.moveEl = h('div', { class: 'movelist' });
    this.openingEl = h('div', { class: 'opening-name', text: '' });
    var who = isCoach ? this.S.coach : bot;
    var head = h('div', { class: 'side-head' }, [avatar(who, 46), h('div', { class: 'sh-txt' }, [
      h('div', { class: 'sh-name', text: isCoach ? who.name : L(bot, 'name') }),
      h('div', { class: 'sh-sub', text: isCoach ? T('Dein Coach · Gegner ca. {e} Elo', { e: cfg.elo }) : (bot.elo + ' Elo · ' + (L(bot, 'bio') || '')) })
    ])]);
    this.btn = {};
    var mk = function (id, label, ic, fn, cls) { var b = h('button', { class: 'btn ' + (cls || ''), type: 'button', title: label, onclick: fn }, [h('span', { class: 'ic', text: ic }), h('span', { class: 'lb', text: label })]); self.btn[id] = b; return b; };
    var nav = h('div', { class: 'nav' }, [
      h('button', { class: 'nb', title: 'Anfang', onclick: function () { self.goto(0); } }, '⏮'),
      h('button', { class: 'nb', title: 'Zurück', onclick: function () { self.goto((self.viewPly == null ? self.pos.hist.length : self.viewPly) - 1); } }, '◀'),
      h('button', { class: 'nb', title: 'Vor', onclick: function () { self.goto((self.viewPly == null ? self.pos.hist.length : self.viewPly) + 1); } }, '▶'),
      h('button', { class: 'nb', title: 'Aktuelle Stellung', onclick: function () { self.goto(null); } }, '⏭'),
      h('button', { class: 'nb', title: 'Brett drehen', onclick: function () { self.board.flip(); self.swapBars(); } }, '⇅')
    ]);
    var ctrl = h('div', { class: 'controls' }, [
      mk('hint', 'Tipp', '💡', function () { self.hint(); }),
      mk('undo', 'Zurück', '↶', function () { self.takeback(); }),
      mk('draw', 'Remis', '½', function () { self.offerDraw(); }),
      mk('resign', 'Aufgeben', '⚑', function () { self.confirmResign(); }, 'danger')
    ]);
    var side = h('div', { class: 'gv-side panel' }, [head, this.chatEl, h('div', { class: 'ml-wrap' }, [this.openingEl, this.moveEl]), nav, ctrl,
      h('div', { class: 'ctrl2' }, [h('button', { class: 'btn ghost', type: 'button', onclick: function () { self.exit(); } }, '← Zurück zum Menü')])]);
    root.appendChild(side);
    this.host.appendChild(root);
    this.board = new G.Board(this.boardEl, {
      coords: this.S.coords, autoQueen: this.S.autoQueen,
      canSelect: function (sq, pc) { return self.canSelect(sq, pc); },
      getTargets: function (sq) { return self.getTargets(sq); },
      onMove: function (f, t, p, d) { return self.onUserMove(f, t, p, d); }
    });
    this.board.showTargets = this.S.legal;
    this.board.setOrientation(this.userColor);
    this.board.setFen(this.pos.fen());
    this.boardEl.addEventListener('contextmenu', function () { self.clearPremove(); });
    this.keyFn = function (e) {
      if (!document.body.contains(root)) { document.removeEventListener('keydown', self.keyFn); return; }
      if (e.key === 'ArrowLeft') self.goto((self.viewPly == null ? self.pos.hist.length : self.viewPly) - 1);
      else if (e.key === 'ArrowRight') self.goto((self.viewPly == null ? self.pos.hist.length : self.viewPly) + 1);
      else if (e.key === 'Escape') self.clearPremove();
    };
    document.addEventListener('keydown', this.keyFn);
    this.renderBars(); this.renderMoves();
    if (cfg.mode !== 'coach') this.btn.hint.style.display = this.cfg.hints ? '' : 'none';
    if (!cfg.takeback) this.btn.undo.style.display = 'none';
  };

  P.playerBar = function (color, top) {
    var cfg = this.cfg, isUser = color === this.userColor, who, name, sub;
    if (isUser) { who = { emoji: '🙂', hue: 210 }; name = T(this.S.name || 'Du'); sub = ''; }
    else if (cfg.mode === 'coach') { who = this.S.coach; name = this.S.coach.name; sub = String(cfg.elo); }
    else { who = cfg.bot; name = L(cfg.bot, 'name'); sub = String(cfg.bot.elo); }
    var cap = h('div', { class: 'captured' }), clk = h('div', { class: 'clock', text: this.tc.m ? UI.fmtClock(this.clock[color]) : '∞' });
    var el = h('div', { class: 'pbar ' + (top ? 'top' : 'bot') }, [avatar(who, 38), h('div', { class: 'pb-info' }, [h('div', { class: 'pb-name' }, [name, sub ? h('span', { class: 'pb-elo', text: sub }) : null]), cap]), clk]);
    return { el: el, cap: cap, clk: clk, color: color };
  };
  P.swapBars = function () {
    var par = this.topBar.el.parentNode, a = this.topBar.el, b = this.botBar.el;
    var t = this.topBar; this.topBar = this.botBar; this.botBar = t;
    par.insertBefore(this.topBar.el, this.boardEl); par.appendChild(this.botBar.el);
    this.topBar.el.className = 'pbar top'; this.botBar.el.className = 'pbar bot';
  };

  /* ---------- Ablauf ---------- */
  P.begin = function () {
    var self = this, cfg = this.cfg;
    var persona = this.S.coach.persona;
    if (cfg.mode === 'coach') {
      this.say('coach', Coach.other(persona, 'greet', this.S.coach.name) + ' ' + Coach.other(persona, 'start'));
    } else {
      var s = L(cfg.bot, 'say') && L(cfg.bot, 'say').start;
      this.say('bot', s ? s[(Math.random() * s.length) | 0] : 'Viel Glück!');
    }
    Sound.play('start');
    this.timer = setInterval(function () { self.tick(); }, 100);
    this.lastTick = performance.now();
    if (this.pos.turn === (this.botColor === 'w' ? 0 : 1)) setTimeout(function () { self.botTurn(); }, 450);
    else this.prefetchEval();
  };
  P.destroy = function () {
    clearInterval(this.timer); this.tok++; Eng.cancel(0); Eng.cancel(1);
    document.removeEventListener('keydown', this.keyFn);
  };
  P.exit = function () {
    var self = this;
    if (!this.over && this.pos.hist.length > 0) {
      this.modal('Partie verlassen?', 'Die laufende Partie geht verloren.', [{ t: 'Abbrechen', c: 'ghost' }, { t: 'Verlassen', c: 'danger', f: function () { self.destroy(); self.cfg.onExit && self.cfg.onExit(); } }]);
    } else { this.destroy(); this.cfg.onExit && this.cfg.onExit(); }
  };

  P.turnColor = function () { return this.pos.turn ? 'b' : 'w'; };
  P.canSelect = function (sq, pc) {
    if (this.over || this.viewPly != null || !pc) return false;
    if (pc.color !== this.userColor) return false;
    if (this.turnColor() !== this.userColor) return !!this.S.premove && this.pos.hist.length > 0 || (this.S.premove && this.pos.hist.length === 0 && this.userColor === 'b');
    return true;
  };
  P.getTargets = function (sq) {
    var out = [], seen = {}, i;
    if (this.turnColor() === this.userColor) {
      var ms = this.pos.movesFrom(sq);
      for (i = 0; i < ms.length; i++) if (!seen[ms[i].to]) { seen[ms[i].to] = 1; out.push({ to: ms[i].to, cap: !!ms[i].captured }); }
      return out;
    }
    var parts = this.pos.fen().split(' '); parts[1] = this.userColor; parts[3] = '-';
    var tmp = new Chess(parts.join(' ')), raw = tmp.gen(false), from = C.sqParse(sq);
    for (i = 0; i < raw.length; i++) {
      if ((raw[i] & 127) !== from) continue;
      var to = C.sqName((raw[i] >> 7) & 127);
      if (!seen[to]) { seen[to] = 1; out.push({ to: to, cap: !!((raw[i] >> 17) & 1) }); }
    }
    return out;
  };
  P.onUserMove = function (from, to, promo, dragged) {
    if (this.over) return false;
    if (this.turnColor() !== this.userColor) {
      if (!this.S.premove) return false;
      var pc = this.board.pieceAt(from);
      this.premove = { from: from, to: to, promo: pc && pc.type === 'p' && (to[1] === '8' || to[1] === '1') ? (promo || 'q') : undefined };
      this.board.setPremove(this.premove);
      this.board.clearSel();
      var e = this.board.pcs[from]; if (e) this.board.placeEl(e, from);
      return true;
    }
    var mo = this.pos.findMove({ from: from, to: to, promo: promo });
    if (!mo) return false;
    this.clearPremove();
    this.commit(mo, true, dragged);
    return true;
  };
  P.clearPremove = function () { if (this.premove) { this.premove = null; this.board.setPremove(null); } };

  P.commit = function (mo, byUser, dragged) {
    var self = this, pos = this.pos, mover = this.turnColor();
    var fenBefore = pos.fen();
    var preAn = byUser && this.cfg.mode === 'coach' && this.cfg.feedback ? this.prefetch : null;
    var m = pos.move({ from: mo.from, to: mo.to, promo: mo.promo });
    if (!m) return;
    this.viewPly = null;
    /* Uhr: Inkrement, erst nach dem ersten Zug beider Seiten aktiv */
    if (this.tc.m && pos.hist.length > 2) this.clock[mover] += this.tc.i * 1000;
    this.clockOn = pos.hist.length >= 2; this.lastTick = performance.now();
    this.board.play(m, !dragged);
    this.last = [m.from, m.to]; this.board.setLast(m.from, m.to);
    this.board.setBadge(null);
    this.board.setArrows([]);
    var inChk = pos.inCheck();
    this.board.setCheck(inChk ? C.sqName(pos.ks[pos.turn]) : null);
    Sound.play(m.castle ? 'castle' : inChk ? 'check' : m.captured ? 'capture' : 'move');
    this.renderBars(); this.renderMoves();
    var st = pos.status();
    if (st.over) { this.finish(st.result, st.reason, st.winner); if (byUser && preAn) this.feedback(fenBefore, m, preAn, true); return; }
    if (byUser && this.cfg.mode === 'coach' && this.cfg.feedback) this.feedback(fenBefore, m, preAn, false);
    if (this.turnColor() === this.botColor) { setTimeout(function () { self.botTurn(); }, 30); }
    else {
      this.prefetchEval();
      if (this.premove) {
        var pm = this.premove; this.clearPremove();
        var pmo = pos.findMove({ from: pm.from, to: pm.to, promo: pm.promo });
        if (pmo) setTimeout(function () { if (!self.over && self.turnColor() === self.userColor) self.commit(pmo, true, true); }, 40);
      }
    }
  };

  /* ---------- Bot ---------- */
  P.bookPick = function () {
    var b = this.cfg.bot, pos = this.pos, sans = pos.hist.map(function (m) { return m.san; });
    if (sans.length > 12 || this.cfg.noBook) return null;
    var own = b.book && b.book[this.botColor], cand = {}, n = 0, i;
    if (own) own.forEach(function (line) {
      var t = line.split(' ');
      if (t.length <= sans.length) return;
      for (var k = 0; k < sans.length; k++) if (t[k] !== sans[k]) return;
      cand[t[sans.length]] = (cand[t[sans.length]] || 0) + 3; n++;
    });
    if (!n) {
      var p = b.kind === 'char' ? 0.45 : Math.min(0.9, Math.max(0, (b.elo - 500) / 1500));
      if (b.id === 'hannah' || b.id === 'sam' || b.id === 'rudi') p = 0;
      if (Math.random() > p) return null;
      var bm = Coach.bookMoves(sans); if (!bm) return null; cand = bm;
    }
    var keys = Object.keys(cand), tot = 0; keys.forEach(function (k) { tot += cand[k]; });
    var r = Math.random() * tot, pick = keys[0];
    for (i = 0; i < keys.length; i++) { r -= cand[keys[i]]; if (r <= 0) { pick = keys[i]; break; } }
    var mo = pos.findMove(pick);
    return mo ? mo : null;
  };
  P.botTurn = function () {
    if (this.over) return;
    var self = this, b = this.cfg.bot, token = ++this.tok, pos = this.pos, t0 = performance.now();
    var tc = this.tc, rem = tc.m ? this.clock[this.botColor] : 1e9, inc = tc.i * 1000;
    var elo = b.elo, fast = b.fast || (tc.m && tc.m <= 2);
    var think = elo < 800 ? 300 : elo < 1400 ? 600 : elo < 2000 ? 1000 : elo < 2600 ? 1500 : 2200;
    if (tc.m) think = Math.min(think, Math.max(60, rem / 32 + inc * 0.5));
    if (b.fast) think = 70;
    var book = this.bookPick();
    var minDelay = book ? rand(250, 750) : (b.fast ? rand(40, 160) : fast ? rand(120, 420) : rand(380, 1100));
    var p;
    if (book) p = Promise.resolve({ move: uciOf(book) });
    else p = Eng.req(0, { type: 'bot', startFen: pos.startFen, moves: pos.hist.map(uciOf), elo: elo, movetime: think, style: b.style || null, pBl: b.pBl });
    p.then(function (r) {
      if (!r || token !== self.tok || self.over) return;
      var wait = Math.max(0, minDelay - (performance.now() - t0));
      setTimeout(function () {
        if (token !== self.tok || self.over) return;
        if (!r.move) return;
        var mo = self.pos.findMove({ from: r.move.slice(0, 2), to: r.move.slice(2, 4), promo: r.move[4] });
        if (mo) {
          self.commit(mo, false);
          self.botReact(mo);
        }
      }, wait);
    }).catch(function () { });
  };
  P.botReact = function (mo) {
    if (this.cfg.mode === 'coach') return;
    var b = this.cfg.bot, sy = L(b, 'say'), s = sy && sy.capture;
    if (s && mo.captured && Math.random() < 0.12) this.say('bot', s[(Math.random() * s.length) | 0]);
  };

  /* ---------- Uhr ---------- */
  P.tick = function () {
    var now = performance.now(), dt = now - this.lastTick; this.lastTick = now;
    if (this.over || !this.tc.m) return;
    var c = this.turnColor();
    if (this.clockOn) {
      this.clock[c] -= dt;
      if (this.clock[c] <= 0) {
        this.clock[c] = 0; this.renderClocks();
        var opp = c === 'w' ? 'b' : 'w';
        var winner = this.pos.insufficient() ? null : opp;
        this.finish(winner ? (winner === 'w' ? '1-0' : '0-1') : '1/2-1/2', winner ? 'Zeitüberschreitung' : 'Zeit abgelaufen, aber ungenügendes Material', winner);
        return;
      }
      if (c === this.userColor && this.clock[c] < 10000 && Math.floor(this.clock[c] / 1000) !== Math.floor((this.clock[c] + dt) / 1000)) Sound.play('low');
    }
    this.renderClocks();
  };
  P.renderClocks = function () {
    var self = this;
    [this.topBar, this.botBar].forEach(function (b) {
      if (!self.tc.m) return;
      var ms = self.clock[b.color];
      b.clk.textContent = UI.fmtClock(ms);
      b.clk.classList.toggle('active', !self.over && self.turnColor() === b.color && self.clockOn);
      b.clk.classList.toggle('low', ms < (self.tc.m <= 2 ? 10000 : 30000));
    });
  };

  /* ---------- Anzeige ---------- */
  P.renderBars = function () {
    var fen = this.viewPly == null ? this.pos.fen() : this.fenAt(this.viewPly), rows = fen.split(' ')[0], cnt = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } }, i, ch;
    for (i = 0; i < rows.length; i++) {
      ch = rows[i]; if (/[pnbrq]/.test(ch)) cnt.b[ch]++; else if (/[PNBRQ]/.test(ch)) cnt.w[ch.toLowerCase()]++;
    }
    var score = { w: 0, b: 0 };
    ['w', 'b'].forEach(function (c) { Object.keys(VAL).forEach(function (k) { score[c] += cnt[c][k] * VAL[k]; }); });
    var diff = score.w - score.b;
    var self = this;
    var base = this.baseCnt;
    if (!base) {
      base = this.baseCnt = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
      var sr = this.pos.startFen.split(' ')[0], q;
      for (q = 0; q < sr.length; q++) { var c0 = sr[q]; if (/[pnbrq]/.test(c0)) base.b[c0]++; else if (/[PNBRQ]/.test(c0)) base.w[c0.toLowerCase()]++; }
    }
    [this.topBar, this.botBar].forEach(function (bar) {
      var c = bar.color, o = c === 'w' ? 'b' : 'w';
      bar.cap.innerHTML = '';
      ['q', 'r', 'b', 'n', 'p'].forEach(function (k) {
        var miss = Math.max(0, base[o][k] - cnt[o][k]);
        for (var j = 0; j < miss; j++) {
          var s = G.Board.pieceSvg(o, k); s.setAttribute('class', 'pcs ' + o + ' mini'); bar.cap.appendChild(s);
        }
      });
      var adv = c === 'w' ? diff : -diff;
      if (adv > 0) bar.cap.appendChild(h('span', { class: 'adv', text: '+' + adv }));
    });
    this.renderClocks();
  };
  P.fenAt = function (ply) { return ply === 0 ? this.pos.startFen : this.pos.hist[ply - 1].fen; };
  P.renderMoves = function () {
    var self = this, hist = this.pos.hist, el = this.moveEl, cur = this.viewPly == null ? hist.length : this.viewPly;
    el.innerHTML = '';
    var startTurn = this.pos.startFen.split(' ')[1] === 'b' ? 1 : 0, num = +this.pos.startFen.split(' ')[5] || 1;
    for (var i = 0; i < hist.length; i++) {
      var ply = i + startTurn;
      if (ply % 2 === 0) el.appendChild(h('span', { class: 'mn', text: (num + (ply >> 1)) + '.' }));
      else if (i === 0) el.appendChild(h('span', { class: 'mn', text: num + '…' }));
      (function (idx) {
        var c = self.cls[idx], mv = hist[idx];
        var m = h('span', { class: 'mv' + (idx + 1 === cur ? ' cur' : ''), onclick: function () { self.goto(idx + 1); } }, [
          c ? h('i', { class: 'dot', style: { background: Coach.CLS[c].color }, title: L(Coach.CLS[c], 'label') }) : null, mv.san]);
        el.appendChild(m);
      })(i);
    }
    var curEl = el.querySelector('.cur'); if (curEl) curEl.scrollIntoView({ block: 'nearest' }); else el.scrollTop = el.scrollHeight;
    var nm = null;
    for (var j = hist.length - 1; j >= 0 && !nm; j--) nm = Coach.bookName(hist[j].fen);
    this.openingEl.textContent = nm ? '📖 ' + nm : '';
  };
  P.goto = function (ply) {
    var n = this.pos.hist.length;
    if (ply == null || ply >= n) { ply = null; }
    else if (ply < 0) ply = 0;
    if (ply === this.viewPly) return;
    this.viewPly = ply;
    var p = ply == null ? n : ply, fen = ply == null ? this.pos.fen() : this.fenAt(ply);
    this.board.setFen(fen); this.board.clearSel(); this.board.setArrows([]);
    var mv = p > 0 ? this.pos.hist[p - 1] : null;
    this.board.setLast(mv ? mv.from : null, mv ? mv.to : null);
    var tmp = new Chess(fen); this.board.setCheck(tmp.inCheck() ? C.sqName(tmp.ks[tmp.turn]) : null);
    var c = this.cls[p - 1];
    if (mv && c) { var m = Coach.CLS[c]; this.board.setBadge(mv.to, m.color, m.sym); } else this.board.setBadge(null);
    if (mv) Sound.play(mv.captured ? 'capture' : 'move');
    this.renderMoves(); this.renderBars();
  };

  /* ---------- Chat ---------- */
  P.say = function (who, text, opts) {
    opts = opts || {};
    var self = this, ws = who === 'coach' ? this.S.coach : who === 'bot' ? this.cfg.bot : null;
    var bub = h('div', { class: 'bub ' + who + (opts.cls ? ' ' + opts.cls : '') }, [
      opts.tag ? h('div', { class: 'bub-tag', style: { background: opts.tag.color }, text: opts.tag.sym + ' ' + L(opts.tag, 'label') }) : null,
      h('div', { class: 'bub-t', text: text })]);
    if (opts.buttons) bub.appendChild(h('div', { class: 'bub-btns' }, opts.buttons.map(function (b) { return h('button', { class: 'btn sm', type: 'button', onclick: function () { b.f(bub); } }, b.t); })));
    if (who === 'coach' && opts.speak !== false) G.Voice.speak(text);
    this.chatEl.appendChild(bub);
    while (this.chatEl.children.length > 40) this.chatEl.removeChild(this.chatEl.firstChild);
    this.chatEl.scrollTop = this.chatEl.scrollHeight;
    return bub;
  };

  /* ---------- Coach-Feedback ---------- */
  P.prefetchEval = function () {
    if (this.cfg.mode !== 'coach' && !this.cfg.hints) { this.prefetch = null; return; }
    if (this.cfg.mode !== 'coach' || !this.cfg.feedback) return;
    var pos = this.pos;
    this.prefetch = Eng.req(1, { type: 'analyze', startFen: pos.startFen, moves: pos.hist.map(uciOf), depth: 8, movetime: 380, multipv: 2 }).catch(function () { return null; });
  };
  P.feedback = function (fenBefore, m, pre, ended) {
    var self = this, token = ++this.fbToken, pos = this.pos, idx = pos.hist.length - 1;
    var persona = this.S.coach.persona, verb = this.S.coach.verbosity;
    var post = ended ? Promise.resolve({ terminal: true, score: pos.inCheck() ? -30000 : 0, lines: [] }) :
      Eng.req(1, { type: 'analyze', startFen: pos.startFen, moves: pos.hist.map(uciOf), depth: 8, movetime: 320, multipv: 1 }).catch(function () { return null; });
    Promise.all([Promise.resolve(pre), post]).then(function (rs) {
      var a = rs[0], b = rs[1];
      if (token !== self.fbToken || !a || !b) return;
      var game = { startFen: fenBefore, moves: [uciOf(m)] }, r = Coach.classifyGame(game, [a, b], { strict: self.S.coach.strict });
      var e = r.moves[0]; if (!e) return;
      self.cls[idx] = e.cls; self.renderMoves();
      var meta = Coach.CLS[e.cls];
      if (self.viewPly == null) self.board.setBadge(m.to, meta.color, meta.sym);
      var w = b.terminal ? (b.score < -29000 ? -30000 : 0) : b.score;
      self.setEval(pos.turn === 0 ? w : -w);
      var vs = Coach.voiceSlots(e); if (vs.length) G.Voice.play(vs);
      var text = Coach.feedback(persona, e.cls), ex = Coach.extra(persona, e);
      if (ex) text = (e.cls === 'brilliant' ? ex + ' ' + text : text + ' ' + ex);
      var bad = e.cls === 'inaccuracy' || e.cls === 'mistake' || e.cls === 'miss' || e.cls === 'blunder';
      if (verb >= 2 && bad && e.bestSan) {
        text += ' ' + Coach.explainBetter(e.bestSan, e.bestMo, e.evalBefore, pos.hist.length);
        if (verb >= 3 && e.reply) text += ' ' + Coach.punishText(e.reply, e.replyMo);
      } else if (verb >= 3 && e.cls === 'book' && e.book) text += ' (' + e.book + ')';
      else if (verb >= 3 && (e.cls === 'best' || e.cls === 'great' || e.cls === 'brilliant')) text += ' ' + Coach.describeMove(e.mo, pos.hist.length);
      var buttons = null;
      if (bad && !ended) {
        buttons = [
          { t: 'Besten Zug zeigen', f: function () { if (e.bestUci) self.board.setArrows([{ from: e.bestUci.slice(0, 2), to: e.bestUci.slice(2, 4), color: '#35b36a' }]); } },
          self.cfg.takeback ? { t: 'Zug zurücknehmen', f: function (bub) { self.takeback(); } } : null
        ].filter(Boolean);
      }
      self.say('coach', text, { tag: meta, buttons: buttons });
      if (bad) Sound.play('wrong'); else if (e.cls === 'brilliant' || e.cls === 'great') Sound.play('right');
    });
  };
  P.setEval = function (whiteCp) {
    this.evalCp = whiteCp;
    var pct = Coach.winPct(whiteCp), eb = this.evalBar;
    eb.querySelector('.ev-w').style.height = pct + '%';
    var t = Math.abs(whiteCp) > 29000 ? 'M' + Math.ceil((30000 - Math.abs(whiteCp)) / 2) : (Math.abs(whiteCp) / 100).toFixed(1);
    var tt = eb.querySelector('.ev-t'); tt.textContent = t; tt.className = 'ev-t ' + (whiteCp >= 0 ? 'on-w' : 'on-b');
    eb.classList.toggle('flip', this.board && this.board.orient === 'b');
  };

  /* ---------- Aktionen ---------- */
  P.hint = function () {
    var self = this;
    if (this.over || this.turnColor() !== this.userColor) return;
    this.hintUsed++;
    var pos = this.pos, pers = this.S.coach.persona;
    this.btn.hint.disabled = true;
    Eng.req(1, { type: 'analyze', startFen: pos.startFen, moves: pos.hist.map(uciOf), depth: 10, movetime: 800, multipv: 1 }).then(function (r) {
      self.btn.hint.disabled = false;
      if (!r || !r.lines.length || self.over) return;
      var u = r.lines[0].move, mo = pos.findMove({ from: u.slice(0, 2), to: u.slice(2, 4), promo: u[4] });
      self.board.setArrows([{ from: u.slice(0, 2), to: u.slice(2, 4), color: '#35b36a' }]);
      var txt = Coach.other(pers, 'hint') + ' ' + (mo ? mo.san + '. ' + Coach.describeMove(mo, pos.hist.length) : '');
      self.say(self.cfg.mode === 'coach' ? 'coach' : 'sys', txt);
    }).catch(function () { self.btn.hint.disabled = false; });
  };
  P.takeback = function () {
    if (this.over || !this.pos.hist.length) return;
    this.tok++; Eng.cancel(0); this.fbToken++;
    var n = this.pos.hist.length, undo = (this.turnColor() === this.userColor) ? 2 : 1;
    if (n < undo) undo = n;
    for (var i = 0; i < undo; i++) { this.pos.undo(); delete this.cls[this.pos.hist.length]; }
    this.viewPly = null; this.clearPremove();
    this.board.setFen(this.pos.fen()); this.board.setArrows([]); this.board.setBadge(null);
    var l = this.pos.hist[this.pos.hist.length - 1]; this.board.setLast(l ? l.from : null, l ? l.to : null);
    this.board.setCheck(this.pos.inCheck() ? C.sqName(this.pos.ks[this.pos.turn]) : null);
    this.renderBars(); this.renderMoves();
    if (this.turnColor() === this.botColor) this.botTurn(); else this.prefetchEval();
  };
  P.offerDraw = function () {
    var self = this;
    if (this.over || this.pos.hist.length < 10) { this.say('sys', 'Remis kann erst nach einigen Zügen angeboten werden.'); return; }
    if (this.drawsOffered >= 3) { this.say('sys', 'Du hast schon zu oft Remis angeboten.'); return; }
    this.drawsOffered++;
    var pos = this.pos;
    Eng.req(1, { type: 'analyze', startFen: pos.startFen, moves: pos.hist.map(uciOf), depth: 8, movetime: 300, multipv: 1 }).then(function (r) {
      if (self.over) return;
      var botScore = pos.turn === (self.botColor === 'w' ? 0 : 1) ? r.score : -r.score;
      var accept = botScore <= 30 && (self.cfg.bot.id !== 'rolf' ? Math.random() < 0.7 : true);
      if (self.cfg.bot.id === 'rolf' && botScore <= 120) accept = true;
      if (accept) { self.say(self.cfg.mode === 'coach' ? 'coach' : 'bot', 'Remis angenommen.'); self.finish('1/2-1/2', 'Remis durch Einigung'); }
      else self.say(self.cfg.mode === 'coach' ? 'coach' : 'bot', 'Ich lehne das Remis ab, ich sehe noch Chancen.');
    }).catch(function () { });
  };
  P.confirmResign = function () {
    var self = this;
    if (this.over) return;
    this.modal('Partie aufgeben?', 'Die Partie wird als Niederlage gewertet.', [{ t: 'Weiterspielen', c: 'ghost' }, { t: 'Aufgeben', c: 'danger', f: function () { self.finish(self.userColor === 'w' ? '0-1' : '1-0', 'Aufgabe', self.botColor); } }]);
  };

  /* ---------- Ende ---------- */
  P.finish = function (result, reason, winner) {
    if (this.over) return;
    this.over = true; this.tok++; Eng.cancel(0);
    clearInterval(this.timer);
    this.clearPremove(); this.board.setInteractive(null); this.renderClocks();
    var userWon = (winner === this.userColor), draw = result === '1/2-1/2';
    var pers = this.S.coach.persona;
    Sound.play(draw ? 'end' : userWon ? 'win' : 'end');
    setTimeout(function () { G.Voice.play([draw ? 'draw' : userWon ? 'win' : 'lose']); }, 500);
    this.result = { result: result, reason: reason, userWon: userWon, draw: draw };
    var saved = this.save();
    var title = draw ? 'Remis' : userWon ? 'Du hast gewonnen!' : 'Du hast verloren';
    var cfg = this.cfg, self = this, b = cfg.mode === 'coach' ? this.S.coach : cfg.bot;
    var line = '';
    if (cfg.mode === 'coach') line = Coach.other(pers, draw ? 'draw' : userWon ? 'win' : 'lose');
    else { var sy2 = L(b, 'say'), s = sy2 && sy2[draw ? 'x' : userWon ? 'lose' : 'win']; line = s ? s[(Math.random() * s.length) | 0] : ''; }
    if (line) this.say(cfg.mode === 'coach' ? 'coach' : 'bot', line);
    var box = h('div', { class: 'res' }, [
      h('div', { class: 'res-t ' + (draw ? 'd' : userWon ? 'w' : 'l'), text: title }),
      h('div', { class: 'res-s', text: T(reason) + ' · ' + result }),
      h('div', { class: 'res-b' }, [avatar(b, 54), h('div', { class: 'res-q', text: line || '' })]),
      h('div', { class: 'res-btns' }, [
        h('button', { class: 'btn primary', type: 'button', onclick: function () { self.closeModal(); G.App.analyzeSaved(saved.id); } }, 'Partie analysieren'),
        h('button', { class: 'btn', type: 'button', onclick: function () { self.closeModal(); self.destroy(); G.App.newGameLike(self.cfg, true); } }, 'Revanche'),
        h('button', { class: 'btn ghost', type: 'button', onclick: function () { self.closeModal(); self.destroy(); self.cfg.onExit && self.cfg.onExit(); } }, 'Zum Menü'),
        h('button', { class: 'btn ghost', type: 'button', onclick: function () { self.closeModal(); } }, 'Brett ansehen')
      ])
    ]);
    setTimeout(function () { self.showModal(box); }, 650);
  };
  P.save = function () {
    var cfg = this.cfg, b = cfg.mode === 'coach' ? { name: this.S.coach.name, elo: cfg.elo } : cfg.bot;
    var uw = this.userColor === 'w';
    var tags = {
      Event: cfg.mode === 'coach' ? 'Coach-Training' : 'Bot-Partie', Site: 'Königsweg', Date: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
      White: uw ? (this.S.name || 'Du') : b.name, Black: uw ? b.name : (this.S.name || 'Du'),
      Result: this.result.result, WhiteElo: uw ? '' : String(b.elo), BlackElo: uw ? String(b.elo) : '',
      TimeControl: this.tc.m ? (this.tc.m * 60) + (this.tc.i ? '+' + this.tc.i : '') : '-', Termination: this.result.reason
    };
    if (uw) delete tags.WhiteElo; else delete tags.BlackElo;
    var rec = {
      id: UI.uid(), date: Date.now(), white: tags.White, black: tags.Black, userColor: this.userColor, result: this.result.result,
      reason: this.result.reason, tc: this.tc, opp: b.name, botId: b.id, oppElo: b.elo, mode: cfg.mode, pgn: this.pos.pgn(tags), plies: this.pos.hist.length
    };
    var list = Store.get('games', []); list.unshift(rec); if (list.length > 150) list.length = 150;
    Store.set('games', list);
    return rec;
  };

  /* ---------- Dialoge ---------- */
  P.showModal = function (content) {
    this.closeModal();
    this.modalEl = h('div', { class: 'modal-bg' }, [h('div', { class: 'modal' }, content)]);
    this.root.appendChild(this.modalEl);
  };
  P.closeModal = function () { if (this.modalEl && this.modalEl.parentNode) this.modalEl.parentNode.removeChild(this.modalEl); this.modalEl = null; };
  P.modal = function (title, text, buttons) {
    var self = this;
    this.showModal([h('h3', { text: title }), h('p', { text: text }), h('div', { class: 'res-btns' }, buttons.map(function (b) {
      return h('button', { class: 'btn ' + (b.c || ''), type: 'button', onclick: function () { self.closeModal(); if (b.f) b.f(); } }, b.t);
    }))]);
  };

  G.GameView = GameView;
  G.GameView.avatar = avatar;
})(window);
