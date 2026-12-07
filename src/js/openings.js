/* Königsweg – Eröffnungstrainer: Auswahl + Lernen / Üben / Vertiefen */
(function (G) {
  'use strict';
  var UI = G.UI, h = UI.h, Eng = UI.Eng, Sound = UI.Sound, Store = UI.Store;
  var C = G.Core, Chess = C.Chess, Coach = G.Coach, D = G.DATA, T = G.T, L = G.L;
  function cmt(mv) { return G.I18N.get() === 'en' && mv.ce ? mv.ce : mv.c; }

  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function sanNum(ply, san) { return (Math.floor((ply - 1) / 2) + 1) + (ply % 2 ? '. ' : '… ') + san; }
  function uciOf(m) { return m.from + m.to + (m.promo || ''); }

  function buildTree(o) {
    var root = { ch: [], ply: 0 };
    o.lines.forEach(function (l, li) {
      var n = root;
      l.moves.forEach(function (mv, i) {
        var c = n.ch.filter(function (x) { return x.san === mv.san; })[0];
        if (!c) { c = { san: mv.san, c: mv.c, ce: mv.ce, ch: [], lines: [li], ply: i + 1 }; n.ch.push(c); }
        else { if (!c.c && mv.c) { c.c = mv.c; c.ce = mv.ce; } c.lines.push(li); }
        n = c;
      });
      n.end = true;
    });
    return root;
  }
  function progress() { return Store.get('prog', {}); }
  function mastery(o) {
    var p = progress()[o.id]; if (!p) return 0;
    var tot = 0; o.lines.forEach(function (l, i) { tot += Math.min(3, (p.lines && p.lines[i]) || 0); });
    return Math.round(100 * tot / (3 * o.lines.length));
  }
  function addProgress(o, li, clean) {
    var all = progress(), p = all[o.id] || { lines: {}, runs: 0, clean: 0 };
    p.runs++; if (clean) { p.clean++; p.lines[li] = (p.lines[li] || 0) + 1; }
    all[o.id] = p; Store.set('prog', all);
  }

  /* ================= Auswahl ================= */
  function openingsList(host, onPick) {
    var filt = { side: 'all', q: '', lvl: 0, kind: 'all', eco: 'all' };
    host.innerHTML = '';
    var grid = h('div', { class: 'op-grid' });
    function render() {
      grid.innerHTML = '';
      var io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); e.target._draw && e.target._draw(); } }); }, { rootMargin: '300px' }) : null;
      var q = filt.q.toLowerCase();
      var list = D.openings.filter(function (o) {
        return (filt.side === 'all' || o.side === filt.side) && (!filt.lvl || o.level === filt.lvl) && (filt.kind === 'all' || (filt.kind === 'custom') === !!o.custom) && (filt.eco === 'all' || (o.eco || '').charAt(0) === filt.eco) && (!q || (o.name + ' ' + (o.name_en || '') + ' ' + o.eco + ' ' + o.idea + ' ' + (o.idea_en || '')).toLowerCase().indexOf(q) >= 0);
      });
      var cn = host.querySelector('.op-count'); if (cn) cn.textContent = T('{n} Eröffnungen · {l} Linien', { n: list.length, l: list.reduce(function (a, o) { return a + (o.sub ? 0 : o.lines.length); }, 0) });
      if (!list.length) grid.appendChild(h('div', { class: 'empty', text: 'Keine Eröffnung gefunden.' }));
      list.forEach(function (o) {
        var mini = h('div', { class: 'mini' });
        var card = h('button', { class: 'op-card', type: 'button', onclick: function () { onPick(o); } }, [
          h('div', { class: 'op-mini' }, mini),
          h('div', { class: 'op-info' }, [
            h('div', { class: 'op-top' }, [h('span', { class: 'tag ' + (o.side === 'w' ? 'tw' : 'tb'), text: o.side === 'w' ? 'Weiß' : 'Schwarz' }), h('span', { class: 'eco', text: o.eco })]),
            h('div', { class: 'op-name', text: L(o, 'name') }),
            h('div', { class: 'op-idea', text: L(o, 'idea') }),
            h('div', { class: 'op-foot' }, [h('span', { class: 'lvl l' + o.level, text: L(o, 'eloHint') }), h('span', { class: 'cnt', text: o.lines.length + ' ' + T(o.lines.length === 1 ? 'Linie' : 'Linien') }),
              h('div', { class: 'bar' }, h('i', { style: { width: mastery(o) + '%' } })), h('span', { class: 'pct', text: mastery(o) + '%' })])
          ])
        ]);
        grid.appendChild(card);
        var drawMini = function () {
          if (mini.dataset.done) return; mini.dataset.done = '1';
          var pos = new Chess(), ml = o.lines[0].moves;
          for (var i = 0; i < Math.min(ml.length, 8); i++) pos.move(ml[i].san);
          var b = new G.Board(mini, { coords: false }); b.setFen(pos.fen()); b.setOrientation(o.side);
          var last = pos.hist[pos.hist.length - 1]; if (last) b.setLast(last.from, last.to); b.setInteractive(null);
        };
        if (io) { mini._draw = drawMini; io.observe(mini); } else drawMini();
        if (o.custom) card.appendChild(h('span', { class: 'op-del', title: 'Löschen', role: 'button', onclick: function (e) {
          e.stopPropagation(); if (!confirm(T('Diese eigene Eröffnung löschen?'))) return;
          var all = Store.get('custom_openings', []).filter(function (x) { return x.id !== o.id; }); Store.set('custom_openings', all);
          D.openings.splice(D.openings.indexOf(o), 1); render();
        } }, '🗑'));
      });
    }
    function seg(label, key, val) { return h('button', { class: 'seg' + (filt[key] === val ? ' on' : ''), type: 'button', onclick: function (e) { filt[key] = val; Array.prototype.forEach.call(e.target.parentNode.children, function (c) { c.classList.remove('on'); }); e.target.classList.add('on'); render(); } }, label); }
    host.appendChild(h('div', { class: 'view-head' }, [h('h2', { text: 'Eröffnungen' }), h('p', { text: 'Wähle eine Eröffnung und lerne sie interaktiv mit deinem Coach, danach übst und vertiefst du die Linien.' })]));
    host.appendChild(h('div', { class: 'filters' }, [
      h('div', { class: 'segs' }, [seg('Alle', 'side', 'all'), seg('Mit Weiß', 'side', 'w'), seg('Mit Schwarz', 'side', 'b')]),
      h('div', { class: 'segs' }, [seg('Jedes Niveau', 'lvl', 0), seg('Anfänger', 'lvl', 1), seg('Fortgeschritten', 'lvl', 2), seg('Experte', 'lvl', 3)]),
      h('div', { class: 'segs' }, [seg('Alle ECO', 'eco', 'all')].concat(['A', 'B', 'C', 'D', 'E'].map(function (c) { return seg(c, 'eco', c); }))),
      h('input', { class: 'search', type: 'search', placeholder: 'Eröffnung suchen …', oninput: function (e) { filt.q = e.target.value; render(); } }),
      h('button', { class: 'btn sm', type: 'button', onclick: function () { importDialog(host, function () { openingsList(host, onPick); }); } }, '＋ Eigene Linien importieren')
    ]));
    host.appendChild(h('div', { class: 'op-count', text: '' }));
    host.appendChild(grid);
    render();
  }

  /* ================= Studienansicht ================= */
  function Study(host, o, cfg) {
    this.host = host; this.o = o; this.cfg = cfg || {};
    this.S = G.App.settings; this.tree = buildTree(o);
    this.mode = cfg.mode || 'learn'; this.li = 0; this.node = this.tree; this.pos = new Chess();
    this.auto = null; this.errors = 0; this.hintLvl = 0; this.wrongHere = 0; this.stats = { runs: 0, clean: 0, streak: 0 };
    this.build(); this.setMode(this.mode);
  }
  var S = Study.prototype;
  S.build = function () {
    var self = this, o = this.o;
    this.host.innerHTML = '';
    var root = this.root = h('div', { class: 'gv study' });
    this.boardEl = h('div', { class: 'board-host' });
    this.nameBar = h('div', { class: 'pbar top' }, [h('div', { class: 'pb-info' }, [h('div', { class: 'pb-name' }, [L(o, 'name'), h('span', { class: 'pb-elo', text: o.eco })])])]);
    this.prog = h('div', { class: 'study-prog' });
    root.appendChild(h('div', { class: 'gv-left' }, h('div', { class: 'gv-col' }, [this.nameBar, this.boardEl, this.prog])));
    this.chatEl = h('div', { class: 'chat' });
    this.tabs = h('div', { class: 'segs wide' }, [['learn', 'Lernen'], ['practice', 'Üben'], ['drill', 'Vertiefen']].map(function (m) {
      return h('button', { class: 'seg', type: 'button', 'data-m': m[0], onclick: function () { self.setMode(m[0]); } }, m[1]);
    }));
    this.linesEl = h('div', { class: 'lines' });
    this.ctrl = h('div', { class: 'controls' });
    var C0 = this.S.coach;
    var head = h('div', { class: 'side-head' }, [G.GameView.avatar(C0, 46), h('div', { class: 'sh-txt' }, [h('div', { class: 'sh-name', text: C0.name }), h('div', { class: 'sh-sub', text: 'Dein Eröffnungscoach' })])]);
    root.appendChild(h('div', { class: 'gv-side panel' }, [head, this.tabs, this.linesEl, this.chatEl, this.ctrl,
      h('div', { class: 'ctrl2' }, [h('button', { class: 'btn ghost', type: 'button', onclick: function () { self.destroy(); self.cfg.onExit && self.cfg.onExit(); } }, '← Alle Eröffnungen')])]));
    this.host.appendChild(root);
    this.board = new G.Board(this.boardEl, {
      coords: this.S.coords, autoQueen: this.S.autoQueen,
      canSelect: function (sq, pc) { return self.canSelect(sq, pc); },
      getTargets: function (sq) { return self.targets(sq); },
      onMove: function (f, t, p, d) { return self.userMove(f, t, p, d); }
    });
    this.board.showTargets = this.S.legal;
    this.board.setOrientation(o.side);
    this.keyFn = function (e) {
      if (!document.body.contains(root)) { document.removeEventListener('keydown', self.keyFn); return; }
      if (self.mode === 'learn') { if (e.key === 'ArrowRight') self.step(1); else if (e.key === 'ArrowLeft') self.step(-1); }
    };
    document.addEventListener('keydown', this.keyFn);
  };
  S.destroy = function () { this.stopAuto(); clearTimeout(this.oppT); document.removeEventListener('keydown', this.keyFn); Eng.cancel(1); };
  S.say = function (text, opts) {
    if (!(opts && opts.speak === false)) G.Voice.speak(text);
    opts = opts || {};
    var bub = h('div', { class: 'bub coach' + (opts.cls ? ' ' + opts.cls : '') }, [
      opts.title ? h('div', { class: 'bub-tag', style: { background: opts.color || '#b08d66' }, text: opts.title }) : null,
      h('div', { class: 'bub-t', text: text })]);
    if (opts.buttons) bub.appendChild(h('div', { class: 'bub-btns' }, opts.buttons.map(function (b) { return h('button', { class: 'btn sm', type: 'button', onclick: function () { b.f(bub); } }, b.t); })));
    this.chatEl.appendChild(bub);
    this.chatEl.scrollTop = this.chatEl.scrollHeight;
    return bub;
  };
  S.setMode = function (m) {
    var self = this, o = this.o;
    this.mode = m; this.stopAuto(); clearTimeout(this.oppT);
    Array.prototype.forEach.call(this.tabs.children, function (b) { b.classList.toggle('on', b.dataset.m === m); });
    this.chatEl.innerHTML = '';
    var pers = this.S.coach.persona;
    /* Linienliste */
    this.linesEl.innerHTML = '';
    var pr = progress()[o.id] || { lines: {} };
    if (m !== 'drill') {
      var many = o.lines.length > 12, btns = [];
      self.linesEl.classList.toggle('big', many);
      var applyQ = function () { var q = (self.lq || '').toLowerCase(); btns.forEach(function (b) { b.style.display = !q || b.dataset.q.indexOf(q) >= 0 ? '' : 'none'; }); };
      if (many) self.linesEl.appendChild(h('input', { class: 'line-q', type: 'search', placeholder: T('Linie suchen … ({n} Linien)', { n: o.lines.length }), value: self.lq || '', oninput: function (e) { self.lq = e.target.value; applyQ(); } }));
      o.lines.forEach(function (l, i) {
        var lb = h('button', { class: 'line' + (i === self.li ? ' on' : ''), type: 'button', onclick: function () { self.li = i; self.setMode(self.mode); } }, [
          h('span', { class: 'ln', text: L(l, 'n') }), h('span', { class: 'lm', text: '×' + Math.min(3, pr.lines[i] || 0) + '/3' })]);
        lb.dataset.q = (l.n + ' ' + (l.n_en || '')).toLowerCase(); btns.push(lb); self.linesEl.appendChild(lb);
        if (i === self.li) setTimeout(function () { lb.scrollIntoView && lb.scrollIntoView({ block: 'nearest' }); }, 0);
      });
      applyQ();
    } else this.linesEl.appendChild(h('div', { class: 'drill-info', text: 'Vertiefen: Zufällige Linie, Gegner variiert, kein Tipp ohne Fehlerpunkt.' }));
    this.ctrl.innerHTML = '';
    var mkb = function (t, ic, f, cls) { return h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick: f }, [h('span', { class: 'ic', text: ic }), h('span', { class: 'lb', text: t })]); };
    if (m === 'learn') {
      this.autoBtn = mkb('Auto', '▶', function () { self.toggleAuto(); });
      [mkb('Zurück', '◀', function () { self.step(-1); }), mkb('Weiter', '▶', function () { self.step(1); }, 'primary'), this.autoBtn,
        mkb('Neu', '↺', function () { self.restart(); })].forEach(function (b) { self.ctrl.appendChild(b); });
      this.askEl = h('div', { class: 'ask' }, [
        h('button', { class: 'chip', type: 'button', onclick: function () { self.askWhy(); } }, 'Warum dieser Zug?'),
        h('button', { class: 'chip', type: 'button', onclick: function () { self.askAlt(); } }, 'Alternativen?'),
        h('button', { class: 'chip', type: 'button', onclick: function () { self.askPlans(); } }, 'Typische Pläne'),
        h('button', { class: 'chip', type: 'button', onclick: function () { self.setMode('practice'); } }, 'Quiz mich')]);
      this.ctrl.appendChild(this.askEl);
    } else {
      [mkb('Tipp', '💡', function () { self.hint(); }), mkb('Neu', '↺', function () { self.restart(); }), mkb('Linie zeigen', '👁', function () { self.revealLine(); })].forEach(function (b) { self.ctrl.appendChild(b); });
    }
    this.restart(true);
    if (m === 'learn') this.say(T('Wir schauen uns „{n}“ Zug für Zug an. Drück auf Weiter oder spiele den Zug selbst auf dem Brett.', { n: L(o.lines[this.li], 'n') }) + ' ' + (L(o, 'idea') || ''), { title: L(o, 'name'), color: '#b08d66' });
    else if (m === 'practice') this.say(T(o.side === 'w' ? 'Jetzt bist du dran. Spiele die weißen Züge der Linie „{n}“ aus dem Kopf. Bei Unsicherheit hilft dir der Tipp.' : 'Jetzt bist du dran. Spiele die schwarzen Züge der Linie „{n}“ aus dem Kopf. Bei Unsicherheit hilft dir der Tipp.', { n: L(o.lines[this.li], 'n') }), { title: 'Üben', color: '#35b36a' });
    else this.say('Vertiefen: Ich wähle zufällig eine Linie, und der Gegner wechselt die Varianten. Spiele ohne Hilfe, jeder Fehler zählt.', { title: 'Vertiefen', color: '#e8695f' });
  };
  S.restart = function (silent) {
    this.stopAuto(); clearTimeout(this.oppT);
    this.pos = new Chess(); this.node = this.tree; this.errors = 0; this.hintLvl = 0; this.wrongHere = 0; this.done = false; this.moveIdx = 0;
    this.board.setFen(this.pos.fen()); this.board.setLast(null); this.board.setCheck(null); this.board.setArrows([]); this.board.setBadge(null); this.board.clearSel();
    if (this.mode === 'drill') this.drillPick();
    this.updateProg();
    if (this.mode !== 'learn') this.nextTurn();
    if (!silent && this.mode !== 'learn') this.say('Neuer Versuch. Los!');
  };
  S.drillPick = function () {
    var o = this.o; this.li = (Math.random() * o.lines.length) | 0;
  };
  S.updateProg = function () {
    var o = this.o, l = o.lines[this.li], total = l.moves.length;
    var m = this.mode, txt = '';
    if (m === 'learn') txt = T('Zug {a} / {b}', { a: this.moveIdx || 0, b: total }) + ' · ' + L(l, 'n');
    else if (m === 'practice') txt = T('Fehler: {e}', { e: this.errors }) + ' · ' + L(l, 'n');
    else txt = T('Serie: {s} · Linien sauber: {c}/{r} · Fehler: {e}', { s: this.stats.streak, c: this.stats.clean, r: this.stats.runs, e: this.errors });
    this.prog.innerHTML = '';
    this.prog.appendChild(h('div', { class: 'pbar-track' }, h('i', { style: { width: Math.round(100 * (this.moveIdx || 0) / total) + '%' } })));
    this.prog.appendChild(h('div', { class: 'pbar-txt', text: txt }));
  };

  /* ---- Lernen ---- */
  S.lineMove = function (i) { return this.o.lines[this.li].moves[i]; };
  S.applySan = function (san, animate) {
    var mo = this.pos.move(san);
    if (!mo) return null;
    this.board.play(mo, animate !== false); this.board.setLast(mo.from, mo.to); this.board.setCheck(this.pos.inCheck() ? C.sqName(this.pos.ks[this.pos.turn]) : null);
    this.board.setArrows([]); this.board.setBadge(null);
    Sound.play(mo.castle ? 'castle' : mo.check ? 'check' : mo.captured ? 'capture' : 'move');
    return mo;
  };
  S.step = function (d) {
    var l = this.o.lines[this.li];
    if (d > 0) {
      if (this.moveIdx >= l.moves.length) { this.stopAuto(); this.say(T('Die Linie ist zu Ende. Mit „Quiz mich“ prüfst du dein Wissen.'), { title: 'Fertig', color: '#35b36a' }); return; }
      var mv = this.lineMove(this.moveIdx), mo = this.applySan(mv.san);
      this.moveIdx++;
      var txt = cmt(mv) || Coach.describeMove(mo, this.moveIdx);
      this.say(txt, { title: sanNum(this.moveIdx, mo.san), color: this.moveIdx % 2 ? '#d9d2c3' : '#4a4a52' });
      this.lastMo = mo; this.lastNode = mv;
    } else {
      if (this.moveIdx <= 0) return;
      this.pos.undo(); this.moveIdx--;
      this.board.setFen(this.pos.fen()); this.board.clearSel(); this.board.setArrows([]);
      var lm = this.pos.hist[this.pos.hist.length - 1]; this.board.setLast(lm ? lm.from : null, lm ? lm.to : null);
      this.board.setCheck(this.pos.inCheck() ? C.sqName(this.pos.ks[this.pos.turn]) : null);
    }
    this.updateProg();
  };
  S.toggleAuto = function () {
    if (this.auto) { this.stopAuto(); return; }
    var self = this; this.autoBtn.querySelector('.ic').textContent = '⏸';
    this.step(1);
    this.auto = setInterval(function () { if (self.moveIdx >= self.o.lines[self.li].moves.length) { self.stopAuto(); return; } self.step(1); }, 2600);
  };
  S.stopAuto = function () { if (this.auto) { clearInterval(this.auto); this.auto = null; } if (this.autoBtn) this.autoBtn.querySelector('.ic').textContent = '▶'; };
  S.askWhy = function () {
    if (!this.lastMo || !this.pos.hist.length) { this.say('Spiele zuerst einen Zug, dann erkläre ich ihn dir.'); return; }
    var mo = this.pos.hist[this.pos.hist.length - 1], mv = this.lineMove(this.moveIdx - 1);
    var txt = (mv && cmt(mv) ? cmt(mv) + ' ' : '') + Coach.describeMove(mo, this.moveIdx);
    var nm = Coach.bookName(this.pos.fen()); if (nm) txt += ' ' + T('Die Stellung gehört zur Struktur „{n}“.', { n: nm });
    this.say(txt, { title: T('Warum {m}?', { m: mo.san }), color: '#5b8def' });
  };
  S.askAlt = function () {
    var self = this, pos = this.pos;
    var bub = this.say('Ich frage die Engine …', { title: 'Alternativen', color: '#5b8def' });
    Eng.req(1, { type: 'analyze', startFen: pos.startFen, moves: pos.hist.map(uciOf), depth: 9, movetime: 700, multipv: 2 }).then(function (r) {
      if (!r || !r.lines.length) { bub.querySelector('.bub-t').textContent = T('Keine Antwort von der Engine.'); return; }
      var parts = r.lines.map(function (ln) {
        var mo = pos.findMove({ from: ln.move.slice(0, 2), to: ln.move.slice(2, 4), promo: ln.move[4] });
        return (mo ? mo.san : ln.move) + ' (' + Coach.fmtEval(ln.score, pos.turn === 0) + ')';
      });
      bub.querySelector('.bub-t').textContent = T('Die Engine sieht hier {p}. Bewertung in Bauerneinheiten aus Sicht von Weiß.', { p: parts.join(T(' und ')) });
      var u = r.lines[0].move; self.board.setArrows([{ from: u.slice(0, 2), to: u.slice(2, 4), color: '#5b8def' }]);
    }).catch(function () { });
  };
  S.askPlans = function () {
    var o = this.o;
    if (!(o.plans && o.plans.length)) { this.say(T('Zu dieser Eröffnung gibt es keine festen Pläne. Achte auf Entwicklung, Zentrum und Königssicherheit, und nutze „Warum dieser Zug?“ bei jedem Zug.'), { title: T('Typische Pläne'), color: '#b08d66' }); return; }
    this.say((G.I18N.get() === 'en' && o.plans_en ? o.plans_en : o.plans).map(function (p) { return '• ' + p; }).join('\n'), { title: 'Typische Pläne', color: '#b08d66' });
  };

  /* ---- Üben / Vertiefen ---- */
  S.userSide = function () { return this.o.side; };
  S.canSelect = function (sq, pc) {
    if (this.done) return false;
    if (this.mode === 'learn') return (pc.color === (this.pos.turn ? 'b' : 'w'));
    return pc.color === this.userSide() && (this.pos.turn ? 'b' : 'w') === this.userSide();
  };
  S.targets = function (sq) {
    var ms = this.pos.movesFrom(sq), seen = {}, out = [];
    ms.forEach(function (m) { if (!seen[m.to]) { seen[m.to] = 1; out.push({ to: m.to, cap: !!m.captured }); } });
    return out;
  };
  S.nextTurn = function () {
    var self = this, side = this.pos.turn ? 'b' : 'w';
    if (this.mode === 'learn') return;
    var l = this.o.lines[this.li];
    if (this.mode === 'practice') {
      if (this.moveIdx >= l.moves.length) return this.complete();
    } else if (!this.node.ch.length) return this.complete();
    if (side !== this.userSide()) {
      this.board.setInteractive(null);
      this.oppT = setTimeout(function () {
        if (self.mode === 'practice') { var mv = l.moves[self.moveIdx]; self.oppPlay(mv.san); }
        else { var c = self.node.ch[(Math.random() * self.node.ch.length) | 0]; self.oppPlay(c.san); }
      }, 550);
    } else { this.board.setInteractive('both'); this.hintLvl = 0; this.wrongHere = 0; }
  };
  S.oppPlay = function (san) {
    var mo = this.applySan(san); if (!mo) return;
    var l = this.o.lines[this.li];
    if (this.mode === 'practice') { this.moveIdx++; }
    else { this.node = this.node.ch.filter(function (c) { return c.san === san; })[0]; this.moveIdx++; }
    this.updateProg();
    this.nextTurn();
  };
  S.userMove = function (from, to, promo) {
    if (this.mode === 'learn') {
      var l = this.o.lines[this.li];
      if (this.moveIdx >= l.moves.length) return false;
      var want = this.pos.findMove(this.lineMove(this.moveIdx).san), got = this.pos.findMove({ from: from, to: to, promo: promo });
      if (want && got && uciOf(want) === uciOf(got)) { this.step(1); return true; }
      this.say(T('In dieser Linie folgt {m}.', { m: this.lineMove(this.moveIdx).san }) + ' ' + Coach.msg(this.S.coach.persona, 'no', this.S.coach.name), { cls: 'warn' });
      Sound.play('wrong'); return false;
    }
    var got2 = this.pos.findMove({ from: from, to: to, promo: promo }); if (!got2) return false;
    var l2 = this.o.lines[this.li], fenBefore = this.pos.fen(), self = this, pers = this.S.coach.persona;
    var ok, child = null;
    if (this.mode === 'practice') { var exp = l2.moves[this.moveIdx]; ok = exp && exp.san.replace(/[+#]/g, '') === got2.san.replace(/[+#]/g, ''); }
    else { child = this.node.ch.filter(function (c) { return c.san.replace(/[+#]/g, '') === got2.san.replace(/[+#]/g, ''); })[0]; ok = !!child; }
    if (ok) {
      var cm = this.mode === 'practice' ? cmt(l2.moves[this.moveIdx]) : cmt(child);
      this.applySan(got2.san, false);
      if (this.mode === 'practice') this.moveIdx++; else { this.node = child; this.moveIdx++; }
      Sound.play('right');
      this.say(Coach.msg(pers, 'ok', this.S.coach.name) + (cm ? ' ' + cm : ''), { title: sanNum(this.moveIdx, got2.san), color: '#35b36a' });
      this.updateProg(); this.nextTurn(); return true;
    }
    /* falsch */
    this.errors++; this.wrongHere++; Sound.play('wrong');
    var correct = this.mode === 'practice' ? [l2.moves[this.moveIdx].san] : this.node.ch.map(function (c) { return c.san; });
    var msg = Coach.msg(pers, 'no', this.S.coach.name) + ' ' + T('Gesucht: {m}.', { m: correct.join(T(' oder ')) });
    if (this.wrongHere >= 2 || this.mode === 'practice') { /* nach Fehler Hinweis auf Zug nur im Übungsmodus */ }
    var bub = this.say(msg, { title: T('Nicht im Repertoire'), color: '#d63d3d', cls: 'warn' });
    this.updateProg();
    /* Engine-Check: ist der Zug trotzdem spielbar? */
    var pos0 = this.pos;
    var movesU = pos0.hist.map(uciOf);
    Promise.all([
      Eng.req(1, { type: 'analyze', startFen: pos0.startFen, moves: movesU, depth: 7, movetime: 300, multipv: 1 }),
      Eng.req(1, { type: 'analyze', startFen: pos0.startFen, moves: movesU.concat([uciOf(got2)]), depth: 7, movetime: 300, multipv: 1 })
    ]).then(function (rs) {
      var a = rs[0], b = rs[1]; if (!a || !b) return;
      var after = b.terminal ? (b.score < -29000 ? 30000 : 0) : -b.score, loss = Coach.winPct(a.score) - Coach.winPct(after);
      var t = T(loss < 4 ? 'Dein Zug ist objektiv ebenfalls gut spielbar, gehört aber nicht zu diesem Repertoire.' : loss < 12 ? 'Dein Zug ist etwas ungenau und gibt dem Gegner leichte Vorteile.' : 'Dein Zug ist objektiv schwach, die Engine bestraft ihn.');
      bub.querySelector('.bub-t').textContent += ' ' + t;
    }).catch(function () { });
    if (this.wrongHere >= 2) { this.hintLvl = 2; this.showHint(); }
    return false;
  };
  S.expected = function () {
    if (this.mode === 'practice') return this.o.lines[this.li].moves[this.moveIdx] ? [this.o.lines[this.li].moves[this.moveIdx].san] : [];
    return this.node.ch.map(function (c) { return c.san; });
  };
  S.hint = function () {
    if (this.done || (this.pos.turn ? 'b' : 'w') !== this.userSide()) return;
    this.hintLvl++; if (this.mode === 'drill' && this.hintLvl === 1) { this.errors++; this.updateProg(); }
    this.showHint();
  };
  S.showHint = function () {
    var exp = this.expected(); if (!exp.length) return;
    var mo = this.pos.findMove(exp[0]); if (!mo) return;
    if (this.hintLvl <= 1) { this.board.sel = mo.from; this.board.targets = []; this.board.paint(); this.say(T('Tipp: Bewege {p} auf {s}.', { p: Coach.pa(mo.piece), s: mo.from }), { title: 'Tipp', color: '#f1b73a' }); }
    else { this.board.setArrows([{ from: mo.from, to: mo.to, color: '#35b36a' }]); this.say(T('Der Zug ist {m}.', { m: mo.san }), { title: 'Lösung', color: '#f1b73a' }); }
  };
  S.revealLine = function () {
    var l = this.o.lines[this.li];
    var s = l.moves.map(function (m, i) { return (i % 2 === 0 ? (i / 2 + 1) + '. ' : '') + m.san; }).join(' ');
    this.say(s, { title: L(l, 'n'), color: '#b08d66' });
  };
  S.complete = function () {
    if (this.done) return; this.done = true; this.board.setInteractive(null);
    var self = this, clean = this.errors === 0, o = this.o, pers = this.S.coach.persona;
    addProgress(o, this.li, clean);
    this.stats.runs++; if (clean) { this.stats.clean++; this.stats.streak++; } else this.stats.streak = 0;
    Sound.play(clean ? 'win' : 'end');
    var txt = clean ? Coach.msg(pers, 'clean', this.S.coach.name) : Coach.msg(pers, 'errs', this.S.coach.name, this.errors);
    this.updateProg();
    this.say(txt, { title: T(clean ? 'Linie gemeistert ✓' : 'Linie beendet'), color: clean ? '#35b36a' : '#f1b73a', buttons: [
      { t: this.mode === 'drill' ? 'Nächste Linie' : 'Nochmal', f: function () { self.restart(); } },
      this.mode === 'practice' && o.lines.length > 1 ? { t: 'Nächste Linie', f: function () { self.li = (self.li + 1) % o.lines.length; self.setMode('practice'); } } : null
    ].filter(Boolean) });
    if (this.mode === 'drill') setTimeout(function () { }, 0);
  };

  /* ================= Eigene Eröffnungen (Import) ================= */
  function cleanSan(t) { return t.replace(/[!?]+$/g, '').replace(/^0-0-0$/, 'O-O-O').replace(/^0-0$/, 'O-O'); }
  function parseImport(text) {
    var games = C.parsePGN(text.indexOf('[') >= 0 ? text : '[X "x"]\n\n' + text), lines = [], err = [];
    games.forEach(function (g, gi) {
      var p = new Chess(), ok = [], toks = g.moves.map(cleanSan).filter(function (t) { return !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t); });
      for (var i = 0; i < toks.length; i++) { var r = p.move(toks[i]); if (!r) { err.push(T('Linie {n}: Zug {i} („{m}“) ist illegal, die Linie wurde gekürzt.', { n: gi + 1, i: i + 1, m: toks[i] })); break; } ok.push(r.san); }
      if (ok.length >= 2) lines.push({ n: g.tags.Variation || g.tags.Event && g.tags.Event !== 'x' && g.tags.Event || T('Linie {n}', { n: lines.length + 1 }), m: ok.join(' ') });
    });
    return { lines: lines, err: err };
  }
  function addCustom(rec) {
    var o = { id: rec.id, name: rec.name, name_en: rec.name, eco: rec.eco || '—', side: rec.side, level: 2, idea: rec.idea || 'Eigene Eröffnung', idea_en: rec.idea || 'Custom opening', plans: [], custom: true, more: true,
      eloHint: 'Eigene', eloHint_en: 'Custom', lines: rec.lines.map(function (l) { return { n: l.n, n_en: l.n, m: l.m, moves: D.parseLine(l.m) }; }) };
    D.openings.push(o); return o;
  }
  function loadCustom() { Store.get('custom_openings', []).forEach(function (r) { if (!D.openings.some(function (o) { return o.id === r.id; })) addCustom(r); }); }
  function importDialog(host, done) {
    var name = h('input', { class: 'txt', type: 'text', placeholder: 'Name der Eröffnung', maxlength: 60 });
    var side = 'w', segs = h('div', { class: 'segs' });
    [['w', 'Ich spiele Weiß'], ['b', 'Ich spiele Schwarz']].forEach(function (x) { segs.appendChild(h('button', { class: 'seg' + (side === x[0] ? ' on' : ''), type: 'button', onclick: function (e) { side = x[0]; Array.prototype.forEach.call(segs.children, function (c) { c.classList.remove('on'); }); e.currentTarget.classList.add('on'); } }, x[1])); });
    var ta = h('textarea', { class: 'pgn-in', placeholder: '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 …\n\nMehrere Linien: als PGN mit [Event "Linienname"] oder jeweils durch eine Leerzeile und [Tags] trennen.' });
    var msg = h('div', { class: 'err' }), bg;
    var close = function () { if (bg && bg.parentNode) bg.parentNode.removeChild(bg); };
    var box = h('div', { class: 'modal wide-modal' }, [h('h3', { text: 'Eigene Linien importieren' }),
      h('p', { text: 'Füge Züge oder eine PGN-Datei ein, zum Beispiel aus chess.com, lichess oder einem Eröffnungsbuch. Jede Partie wird eine Linie.' }),
      name, segs, ta, msg,
      h('div', { class: 'modal-btns' }, [h('button', { class: 'btn ghost', type: 'button', onclick: close }, 'Abbrechen'),
        h('button', { class: 'btn primary', type: 'button', onclick: function () {
          var nm = name.value.trim(); if (!nm) { msg.textContent = T('Bitte gib einen Namen ein.'); return; }
          var r = parseImport(ta.value); if (!r.lines.length) { msg.textContent = (r.err[0] || T('Keine gültigen Züge gefunden.')); return; }
          var rec = { id: 'custom_' + Date.now(), name: nm, side: side, lines: r.lines };
          var all = Store.get('custom_openings', []); all.push(rec); Store.set('custom_openings', all); addCustom(rec);
          close(); done && done();
        } }, 'Importieren')])]);
    bg = h('div', { class: 'modal-bg' }, box); document.body.appendChild(bg);
    name.focus();
  }

  G.Openings = { list: openingsList, Study: Study, mastery: mastery, loadCustom: loadCustom, parseImport: parseImport };
})(window);
