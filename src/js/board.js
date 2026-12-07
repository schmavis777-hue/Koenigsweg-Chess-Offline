/* Königsweg – Schachbrett (DOM + SVG, Drag & Drop, Premove, Pfeile) */
(function (G) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var FILES = 'abcdefgh';

  var M = 'style="fill:var(--pf);stroke:var(--ps);stroke-width:var(--psw);stroke-linejoin:round;stroke-linecap:round"';
  var D = 'style="fill:none;stroke:var(--pd);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round"';
  var BASE = '<path ' + M + ' d="M25 90 Q25 83 32 83 H68 Q75 83 75 90 Z"/>';
  var SPRITE =
    '<svg xmlns="' + NS + '" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    /* Bauer */
    '<symbol id="pc-p" viewBox="0 0 100 100">' +
    '<path ' + M + ' d="M38 83 C39 68 44 60 45 54 C38 52 36 47 40 44 H60 C64 47 62 52 55 54 C56 60 61 68 62 83 Z"/>' +
    '<circle ' + M + ' cx="50" cy="32" r="13"/>' + BASE + '</symbol>' +
    /* Springer */
    '<symbol id="pc-n" viewBox="0 0 100 100">' +
    '<path ' + M + ' d="M26 88 C25 74 29 63 38 55 C31 56 24 59 18 58 C12 57 11 52 14 48 C19 41 27 36 33 28 L32 15 L41 22 L47 13 L50 24 C63 25 76 40 77 66 C78 75 77 82 77 88 Z"/>' +
    '<path ' + D + ' d="M44 46 C40 52 36 55 31 55"/>' +
    '<circle cx="38" cy="33" r="2.8" style="fill:var(--pd);stroke:none"/>' +
    '<path ' + D + ' d="M18 52 L21 53"/>' +
    '</symbol>' +
    /* Läufer */
    '<symbol id="pc-b" viewBox="0 0 100 100">' +
    '<path ' + M + ' d="M42 80 C44 72 45 66 43 62 H57 C55 66 56 72 58 80 Z"/>' +
    '<path ' + M + ' d="M50 17 C64 28 68 44 59 58 H41 C32 44 36 28 50 17 Z"/>' +
    '<circle ' + M + ' cx="50" cy="13" r="5"/>' +
    '<path ' + M + ' d="M38 58 H62 L60 65 H40 Z"/>' +
    '<path ' + D + ' d="M50 28 V40 M44 34 H56"/>' + BASE + '<path ' + M + ' d="M34 83 C38 78 41 74 42 70 H58 C59 74 62 78 66 83 Z"/></symbol>' +
    /* Turm */
    '<symbol id="pc-r" viewBox="0 0 100 100">' +
    '<path ' + M + ' d="M29 90 V84 L33 80 V46 L30 41 V24 H41 V31 H46 V24 H54 V31 H59 V24 H70 V41 L67 46 V80 L71 84 V90 Z"/>' +
    '<path ' + D + ' d="M30 41 H70 M33 80 H67"/></symbol>' +
    /* Dame */
    '<symbol id="pc-q" viewBox="0 0 100 100">' +
    '<path ' + M + ' d="M30 70 L22 34 L36 53 L38 28 L46 52 L50 24 L54 52 L62 28 L64 53 L78 34 L70 70 Z"/>' +
    '<circle ' + M + ' cx="22" cy="31" r="4.5"/><circle ' + M + ' cx="38" cy="25" r="4.5"/><circle ' + M + ' cx="50" cy="21" r="4.5"/>' +
    '<circle ' + M + ' cx="62" cy="25" r="4.5"/><circle ' + M + ' cx="78" cy="31" r="4.5"/>' +
    '<path ' + M + ' d="M31 70 H69 C67 76 70 80 73 84 H27 C30 80 33 76 31 70 Z"/>' +
    '<path ' + D + ' d="M33 76 H67"/>' + BASE + '</symbol>' +
    /* König */
    '<symbol id="pc-k" viewBox="0 0 100 100">' +
    '<path ' + M + ' d="M50 30 C70 28 80 46 72 62 L70 68 H30 L28 62 C20 46 30 28 50 30 Z"/>' +
    '<path ' + M + ' d="M47 6 H53 V13 H60 V19 H53 V28 H47 V19 H40 V13 H47 Z"/>' +
    '<path ' + M + ' d="M30 68 H70 C68 75 71 80 74 84 H26 C29 80 32 75 30 68 Z"/>' +
    '<path ' + D + ' d="M34 75 H66 M38 52 C44 46 56 46 62 52"/>' + BASE + '</symbol>' +
    '</defs></svg>';

  function ensureSprite() {
    if (document.getElementById('pc-p')) return;
    var d = document.createElement('div');
    d.innerHTML = SPRITE;
    document.body.appendChild(d.firstChild);
  }
  function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  function sqName(f, r) { return FILES[f] + (r + 1); }
  function sqF(s) { return s.charCodeAt(0) - 97; }
  function sqR(s) { return s.charCodeAt(1) - 49; }

  function pieceSvg(color, type) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 100 100');
    s.setAttribute('class', 'pcs ' + color);
    var u = document.createElementNS(NS, 'use');
    u.setAttribute('href', '#pc-' + type);
    s.appendChild(u);
    return s;
  }

  function Board(root, opts) {
    ensureSprite();
    this.o = opts || {};
    this.root = root;
    root.classList.add('bd');
    root.innerHTML = '';
    this.sqLayer = el('div', 'bd-sq', root);
    this.marks = document.createElementNS(NS, 'svg');
    this.marks.setAttribute('class', 'bd-mark');
    this.marks.setAttribute('viewBox', '0 0 800 800');
    root.appendChild(this.marks);
    this.pcLayer = el('div', 'bd-pcs', root);
    this.badgeEl = el('div', 'bd-badge', root);
    this.promoLayer = el('div', 'bd-promo', root);
    this.promoLayer.style.display = 'none';
    this.orient = 'w';
    this.sqEls = {};
    this.pcs = {};
    this.sel = null;
    this.targets = [];
    this.last = null;
    this.checkSq = null;
    this.pre = null;
    this.userMarks = {};
    this.userArrows = [];
    this.extraArrows = [];
    this.drag = null;
    this.interactive = 'both';
    this.showTargets = true;
    this.buildSquares();
    this.bind();
  }
  var P = Board.prototype;

  P.buildSquares = function () {
    this.sqLayer.innerHTML = '';
    this.sqEls = {};
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
      var n = sqName(f, r), s = el('div', 'sq ' + (((f + r) & 1) ? 'lt' : 'dk'), this.sqLayer);
      s.dataset.sq = n;
      this.sqEls[n] = s;
    }
    this.layoutSquares();
  };
  P.pos = function (n) {
    var f = sqF(n), r = sqR(n);
    return this.orient === 'w' ? { x: f, y: 7 - r } : { x: 7 - f, y: r };
  };
  P.layoutSquares = function () {
    var self = this;
    Object.keys(this.sqEls).forEach(function (n) {
      var p = self.pos(n), s = self.sqEls[n];
      s.style.left = p.x * 12.5 + '%'; s.style.top = p.y * 12.5 + '%';
      s.innerHTML = '';
      if (self.o.coords !== false) {
        if (p.x === 0) { var rk = el('span', 'co co-r', s); rk.textContent = n[1]; }
        if (p.y === 7) { var fl = el('span', 'co co-f', s); fl.textContent = n[0]; }
      }
    });
  };
  P.placeEl = function (e, n) {
    var p = this.pos(n);
    e.style.left = p.x * 12.5 + '%'; e.style.top = p.y * 12.5 + '%';
  };
  P.setCoords = function (on) { this.o.coords = on; this.layoutSquares(); };
  P.setOrientation = function (c) {
    this.orient = c; this.layoutSquares();
    var self = this;
    Object.keys(this.pcs).forEach(function (n) { var e = self.pcs[n]; e.classList.add('nomove'); self.placeEl(e, n); });
    var _ = this.pcLayer.offsetWidth; // reflow
    Object.keys(this.pcs).forEach(function (n) { self.pcs[n].classList.remove('nomove'); });
    this.redrawArrows();
    if (this.badgeSq) { var bd = this.badgeEl.firstChild, pp = this.pos(this.badgeSq); if (bd) { bd.style.left = (pp.x * 12.5 + 12.5) + '%'; bd.style.top = (pp.y * 12.5) + '%'; } }
  };
  P.flip = function () { this.setOrientation(this.orient === 'w' ? 'b' : 'w'); };

  P.setFen = function (fen) {
    var rows = fen.split(' ')[0].split('/'), r, f, i, ch;
    this.pcLayer.innerHTML = ''; this.pcs = {};
    for (r = 7; r >= 0; r--) {
      var row = rows[7 - r]; f = 0;
      for (i = 0; i < row.length; i++) {
        ch = row[i];
        if (ch >= '1' && ch <= '8') { f += +ch; continue; }
        this.addPiece(sqName(f, r), ch === ch.toUpperCase() ? 'w' : 'b', ch.toLowerCase());
        f++;
      }
    }
    this.fen = fen;
  };
  P.addPiece = function (n, color, type) {
    var e = el('div', 'pc', this.pcLayer);
    e.dataset.color = color; e.dataset.type = type;
    e.appendChild(pieceSvg(color, type));
    this.placeEl(e, n);
    this.pcs[n] = e;
    return e;
  };
  P.pieceAt = function (n) { var e = this.pcs[n]; return e ? { color: e.dataset.color, type: e.dataset.type } : null; };

  /* Zug auf dem Brett nachvollziehen (inkrementell, mit Animation) */
  P.play = function (mo, animate) {
    var from = mo.from, to = mo.to, e = this.pcs[from], self = this;
    if (!e) { return; }
    var cap = this.pcs[to];
    if (cap) { cap.classList.add('cap'); (function (c) { setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, animate === false ? 0 : 180); })(cap); }
    if (mo.ep) {
      var cs = to[0] + from[1], ce = this.pcs[cs];
      if (ce) { ce.parentNode.removeChild(ce); delete this.pcs[cs]; }
    }
    delete this.pcs[from];
    this.pcs[to] = e;
    if (animate === false) e.classList.add('nomove');
    e.classList.remove('drag');
    e.style.zIndex = '';
    this.placeEl(e, to);
    if (mo.promo) {
      e.dataset.type = mo.promo; e.innerHTML = ''; e.appendChild(pieceSvg(e.dataset.color, mo.promo));
    }
    if (mo.castle) {
      var rr = from[1], rf = mo.castle === 'k' ? 'h' : 'a', rt = mo.castle === 'k' ? 'f' : 'd';
      var re = this.pcs[rf + rr];
      if (re) { delete this.pcs[rf + rr]; this.pcs[rt + rr] = re; if (animate === false) re.classList.add('nomove'); this.placeEl(re, rt + rr); if (animate === false) setTimeout(function () { re.classList.remove('nomove'); }, 30); }
    }
    if (animate === false) setTimeout(function () { e.classList.remove('nomove'); }, 30);
    this.clearSel();
  };

  P.setLast = function (from, to) {
    this.last = from ? [from, to] : null; this.paint();
  };
  P.setBadge = function (sq, color, sym) {
    var b = this.badgeEl; b.innerHTML = ''; this.badgeSq = null;
    if (!sq) return;
    var p = this.pos(sq), d = el('div', 'badge', b);
    d.style.left = (p.x * 12.5 + 12.5) + '%'; d.style.top = (p.y * 12.5) + '%';
    d.style.background = color; d.textContent = sym; this.badgeSq = sq;
  };
  P.setCheck = function (sq) { this.checkSq = sq || null; this.paint(); };
  P.setPremove = function (pm) { this.pre = pm || null; this.paint(); };
  P.setInteractive = function (c) { this.interactive = c; if (!c) this.clearSel(); };
  P.clearSel = function () { this.sel = null; this.targets = []; this.paint(); };
  P.paint = function () {
    var n, s, self = this;
    for (n in this.sqEls) {
      s = this.sqEls[n];
      s.classList.remove('last', 'sel', 'chk', 'tg', 'tgc', 'pre', 'mk', 'mk2', 'mk3');
      var h = s.querySelector('.hn'); if (h) h.parentNode.removeChild(h);
    }
    if (this.last) { this.sqEls[this.last[0]].classList.add('last'); this.sqEls[this.last[1]].classList.add('last'); }
    if (this.checkSq && this.sqEls[this.checkSq]) this.sqEls[this.checkSq].classList.add('chk');
    if (this.sel) this.sqEls[this.sel].classList.add('sel');
    if (this.pre) { this.sqEls[this.pre.from].classList.add('pre'); this.sqEls[this.pre.to].classList.add('pre'); }
    if (this.showTargets) this.targets.forEach(function (t) {
      var sq = self.sqEls[t.to];
      sq.classList.add(t.cap ? 'tgc' : 'tg');
    });
    Object.keys(this.userMarks).forEach(function (k) { self.sqEls[k].classList.add(self.userMarks[k]); });
  };

  /* Pfeile */
  P.arrowPath = function (from, to, color, w) {
    var a = this.pos(from), b = this.pos(to);
    var x1 = a.x * 100 + 50, y1 = a.y * 100 + 50, x2 = b.x * 100 + 50, y2 = b.y * 100 + 50;
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('opacity', '0.82');
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy);
    var knight = (Math.abs(dx) === 100 && Math.abs(dy) === 200) || (Math.abs(dx) === 200 && Math.abs(dy) === 100);
    var hw = w * 2.1, hl = w * 2.3, pts;
    var path = document.createElementNS(NS, 'path');
    if (knight) {
      var mx = Math.abs(dx) === 200 ? x2 : x1, my = Math.abs(dx) === 200 ? y1 : y2;
      var ux = Math.sign(x2 - mx), uy = Math.sign(y2 - my);
      path.setAttribute('d', 'M' + x1 + ' ' + y1 + ' L' + mx + ' ' + my + ' L' + (x2 - ux * hl) + ' ' + (y2 - uy * hl));
      path.setAttribute('fill', 'none'); path.setAttribute('stroke', color); path.setAttribute('stroke-width', w); path.setAttribute('stroke-linejoin', 'round');
      g.appendChild(path);
      var hd = document.createElementNS(NS, 'path'), nx = -uy, ny = ux;
      hd.setAttribute('d', 'M' + x2 + ' ' + y2 + ' L' + (x2 - ux * hl + nx * hw) + ' ' + (y2 - uy * hl + ny * hw) + ' L' + (x2 - ux * hl - nx * hw) + ' ' + (y2 - uy * hl - ny * hw) + ' Z');
      hd.setAttribute('fill', color); g.appendChild(hd);
      return g;
    }
    var ux2 = dx / len, uy2 = dy / len, nx2 = -uy2, ny2 = ux2, sx = x1 + ux2 * 18, sy = y1 + uy2 * 18, ex = x2 - ux2 * hl - ux2 * 4, ey = y2 - uy2 * hl - uy2 * 4;
    path.setAttribute('d', 'M' + sx + ' ' + sy + ' L' + ex + ' ' + ey);
    path.setAttribute('stroke', color); path.setAttribute('stroke-width', w); path.setAttribute('stroke-linecap', 'round');
    g.appendChild(path);
    var h2 = document.createElementNS(NS, 'path'), tx = x2 - ux2 * 4, ty = y2 - uy2 * 4;
    h2.setAttribute('d', 'M' + tx + ' ' + ty + ' L' + (tx - ux2 * hl + nx2 * hw) + ' ' + (ty - uy2 * hl + ny2 * hw) + ' L' + (tx - ux2 * hl - nx2 * hw) + ' ' + (ty - uy2 * hl - ny2 * hw) + ' Z');
    h2.setAttribute('fill', color); g.appendChild(h2);
    return g;
  };
  P.redrawArrows = function () {
    var self = this;
    while (this.marks.firstChild) this.marks.removeChild(this.marks.firstChild);
    this.extraArrows.forEach(function (a) { self.marks.appendChild(self.arrowPath(a.from, a.to, a.color || '#2fb36b', a.w || 15)); });
    this.userArrows.forEach(function (a) { self.marks.appendChild(self.arrowPath(a.from, a.to, a.color, 15)); });
  };
  P.setArrows = function (arr) { this.extraArrows = arr || []; this.redrawArrows(); };
  P.clearUser = function () { this.userMarks = {}; this.userArrows = []; this.paint(); this.redrawArrows(); };

  /* Eingabe */
  P.sqFromEvent = function (ev) {
    var r = this.root.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
    if (x < 0 || y < 0 || x >= 1 || y >= 1) return null;
    var cx = Math.floor(x * 8), cy = Math.floor(y * 8);
    return this.orient === 'w' ? sqName(cx, 7 - cy) : sqName(7 - cx, cy);
  };
  P.bind = function () {
    var self = this, root = this.root;
    root.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    root.addEventListener('pointerdown', function (e) { self.down(e); });
    window.addEventListener('pointermove', function (e) { self.move(e); });
    window.addEventListener('pointerup', function (e) { self.up(e); });
  };
  P.down = function (e) {
    if (this.promoOpen) return;
    var sq = this.sqFromEvent(e);
    if (!sq) return;
    if (e.button === 2) {
      this.rc = { sq: sq, color: e.shiftKey ? '#e5484d' : (e.ctrlKey || e.metaKey) ? '#3b82f6' : e.altKey ? '#f5b82e' : '#35b36a' };
      return;
    }
    if (e.button !== 0) return;
    if (Object.keys(this.userMarks).length || this.userArrows.length) this.clearUser();
    var o = this.o;
    if (this.sel && this.sel !== sq) {
      var t = this.targets.filter(function (x) { return x.to === sq; })[0];
      if (t) { this.attempt(this.sel, sq); return; }
    }
    var pc = this.pieceAt(sq);
    var can = pc && (o.canSelect ? o.canSelect(sq, pc) : (this.interactive === 'both' || this.interactive === pc.color));
    if (can) {
      var wasSel = this.sel === sq;
      this.sel = sq;
      this.targets = o.getTargets ? o.getTargets(sq) : [];
      this.paint();
      this.drag = { sq: sq, x0: e.clientX, y0: e.clientY, moved: false, wasSel: wasSel, el: this.pcs[sq], id: e.pointerId };
    } else {
      this.clearSel();
      if (o.onEmptyClick) o.onEmptyClick(sq);
    }
  };
  P.move = function (e) {
    var d = this.drag;
    if (!d) return;
    if (!d.moved && Math.abs(e.clientX - d.x0) + Math.abs(e.clientY - d.y0) < 5) return;
    if (!d.moved) { d.moved = true; d.el.classList.add('drag'); }
    var r = this.root.getBoundingClientRect();
    d.el.style.left = ((e.clientX - r.left) / r.width * 100 - 6.25) + '%';
    d.el.style.top = ((e.clientY - r.top) / r.height * 100 - 6.25) + '%';
  };
  P.up = function (e) {
    if (this.rc) {
      var sq = this.sqFromEvent(e), rc = this.rc; this.rc = null;
      if (!sq) return;
      if (sq === rc.sq) {
        var k = this.userMarks[sq] === 'mk' ? null : 'mk';
        if (k) this.userMarks[sq] = k; else delete this.userMarks[sq];
        this.userMarks[sq] && (this.userMarks[sq] = rc.color === '#e5484d' ? 'mk2' : rc.color === '#3b82f6' ? 'mk3' : 'mk');
        this.paint();
      } else {
        var found = -1;
        this.userArrows.forEach(function (a, i) { if (a.from === rc.sq && a.to === sq) found = i; });
        if (found >= 0) this.userArrows.splice(found, 1); else this.userArrows.push({ from: rc.sq, to: sq, color: rc.color });
        this.redrawArrows();
      }
      return;
    }
    var d = this.drag;
    if (!d) return;
    this.drag = null;
    if (!d.moved) {
      if (d.wasSel) this.clearSel();
      return;
    }
    var to = this.sqFromEvent(e), from = d.sq;
    d.el.classList.remove('drag');
    var ok = to && to !== from && this.targets.some(function (t) { return t.to === to; });
    if (ok) { this.attempt(from, to, true); }
    else { this.placeEl(d.el, from); if (!to || to === from) { /* bleibt ausgewählt */ } else this.clearSel(); }
  };
  P.attempt = function (from, to, dragged) {
    var self = this, o = this.o, t = this.targets.filter(function (x) { return x.to === to; })[0];
    var go = function (promo) {
      var res = o.onMove ? o.onMove(from, to, promo, !!dragged) : false;
      if (res === false) { var e = self.pcs[from]; if (e) self.placeEl(e, from); self.clearSel(); }
    };
    var pc = this.pieceAt(from);
    if (pc && pc.type === 'p' && (to[1] === '8' || to[1] === '1') && !(o.autoQueen)) {
      this.askPromo(to, pc.color, function (p) { if (!p) { var e = self.pcs[from]; if (e) self.placeEl(e, from); self.clearSel(); return; } go(p); });
    } else go(pc && pc.type === 'p' && (to[1] === '8' || to[1] === '1') ? 'q' : undefined);
  };
  P.askPromo = function (to, color, cb) {
    var self = this, L = this.promoLayer, p = this.pos(to), down = p.y === 0;
    L.innerHTML = ''; L.style.display = 'block'; this.promoOpen = true;
    var shade = el('div', 'promo-shade', L);
    var col = el('div', 'promo-col', L);
    col.style.left = p.x * 12.5 + '%';
    col.style[down ? 'top' : 'bottom'] = '0';
    var order = ['q', 'n', 'r', 'b'];
    order.forEach(function (t) {
      var b = el('button', 'promo-btn', col); b.type = 'button';
      b.appendChild(pieceSvg(color, t));
      b.addEventListener('click', function (ev) { ev.stopPropagation(); close(t); });
    });
    function close(t) { L.style.display = 'none'; L.innerHTML = ''; self.promoOpen = false; cb(t); }
    shade.addEventListener('click', function () { close(null); });
  };

  /* Hilfsfunktion: statische Miniatur-Figur */
  Board.pieceSvg = pieceSvg;
  Board.ensureSprite = ensureSprite;
  G.Board = Board;
})(window);
