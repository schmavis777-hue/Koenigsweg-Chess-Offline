/* Königsweg – Schachregeln (0x88). Läuft im Hauptthread und im Worker. */
(function (G) {
  'use strict';
  var FILES = 'abcdefgh';
  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var KN = [-33, -31, -18, -14, 14, 18, 31, 33];
  var KG = [-17, -16, -15, -1, 1, 15, 16, 17];
  var BD = [-17, -15, 15, 17];
  var RD = [-16, -1, 1, 16];
  var QD = BD.concat(RD);
  var VAL = [0, 1, 3, 3, 5, 9, 0];
  var PL = ' PNBRQK';
  var MAXP = 4096;

  function sqName(s) { return FILES[s & 7] + ((s >> 4) + 1); }
  function sqParse(n) { return (n.charCodeAt(1) - 49) * 16 + (n.charCodeAt(0) - 97); }

  /* Zobrist */
  var seed = 0x2545F491 | 0;
  function rnd() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0; }
  var ZP_LO = new Int32Array(16 * 128), ZP_HI = new Int32Array(16 * 128);
  var ZC_LO = new Int32Array(16), ZC_HI = new Int32Array(16);
  var ZE_LO = new Int32Array(8), ZE_HI = new Int32Array(8);
  var i, ZS_LO, ZS_HI;
  for (i = 0; i < ZP_LO.length; i++) { ZP_LO[i] = rnd(); ZP_HI[i] = rnd(); }
  for (i = 0; i < 16; i++) { ZC_LO[i] = rnd(); ZC_HI[i] = rnd(); }
  for (i = 0; i < 8; i++) { ZE_LO[i] = rnd(); ZE_HI[i] = rnd(); }
  ZS_LO = rnd(); ZS_HI = rnd();

  var CR = new Int8Array(128).fill(15);
  CR[0] = 13; CR[4] = 12; CR[7] = 14; CR[112] = 7; CR[116] = 3; CR[119] = 11;

  function Chess(fen) {
    this.b = new Int8Array(128);
    this.ks = [0, 0];
    this.uCap = new Int8Array(MAXP);
    this.uCastle = new Int8Array(MAXP);
    this.uEp = new Int16Array(MAXP);
    this.uHalf = new Int16Array(MAXP);
    this.uLo = new Int32Array(MAXP);
    this.uHi = new Int32Array(MAXP);
    this.uMv = new Int32Array(MAXP);
    this.n = 0;
    this.hist = [];
    this.load(fen || START);
  }
  var P = Chess.prototype;

  P.load = function (fen) {
    var p = fen.trim().split(/\s+/), b = this.b, r, f, k, ch, sq;
    b.fill(0);
    var rows = p[0].split('/');
    for (r = 0; r < 8; r++) {
      var row = rows[7 - r]; f = 0;
      for (k = 0; k < row.length; k++) {
        ch = row[k];
        if (ch >= '1' && ch <= '8') { f += +ch; continue; }
        var col = ch === ch.toUpperCase() ? 0 : 1;
        var t = 'pnbrqk'.indexOf(ch.toLowerCase()) + 1;
        sq = r * 16 + f;
        b[sq] = t | (col << 3);
        if (t === 6) this.ks[col] = sq;
        f++;
      }
    }
    this.turn = p[1] === 'b' ? 1 : 0;
    var c = p[2] || '-', cs = 0;
    if (c.indexOf('K') >= 0) cs |= 1;
    if (c.indexOf('Q') >= 0) cs |= 2;
    if (c.indexOf('k') >= 0) cs |= 4;
    if (c.indexOf('q') >= 0) cs |= 8;
    this.castle = cs;
    this.ep = p[3] && p[3] !== '-' ? sqParse(p[3]) : -1;
    this.half = +p[4] || 0;
    this.full = +p[5] || 1;
    this.n = 0; this.hist = [];
    this.startFen = this.fen();
    this.rehash();
  };

  P.rehash = function () {
    var lo = 0, hi = 0, b = this.b, sq;
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
      sq = r * 16 + f;
      if (b[sq]) { lo ^= ZP_LO[b[sq] * 128 + sq]; hi ^= ZP_HI[b[sq] * 128 + sq]; }
    }
    lo ^= ZC_LO[this.castle]; hi ^= ZC_HI[this.castle];
    if (this.ep >= 0) { lo ^= ZE_LO[this.ep & 7]; hi ^= ZE_HI[this.ep & 7]; }
    if (this.turn) { lo ^= ZS_LO; hi ^= ZS_HI; }
    this.hlo = lo; this.hhi = hi;
  };

  P.fen = function () {
    var s = '', b = this.b, r, f, e;
    for (r = 7; r >= 0; r--) {
      e = 0;
      for (f = 0; f < 8; f++) {
        var pc = b[r * 16 + f];
        if (!pc) { e++; continue; }
        if (e) { s += e; e = 0; }
        var ch = PL[pc & 7];
        s += (pc >> 3) ? ch.toLowerCase() : ch;
      }
      if (e) s += e;
      if (r) s += '/';
    }
    var c = '';
    if (this.castle & 1) c += 'K';
    if (this.castle & 2) c += 'Q';
    if (this.castle & 4) c += 'k';
    if (this.castle & 8) c += 'q';
    return s + ' ' + (this.turn ? 'b' : 'w') + ' ' + (c || '-') + ' ' + (this.ep >= 0 ? sqName(this.ep) : '-') + ' ' + this.half + ' ' + this.full;
  };

  P.attacked = function (sq, by) {
    var b = this.b, pc = by << 3, s, k, o, p;
    if (by === 0) {
      s = sq - 15; if (!(s & 0x88) && b[s] === 1) return true;
      s = sq - 17; if (!(s & 0x88) && b[s] === 1) return true;
    } else {
      s = sq + 15; if (!(s & 0x88) && b[s] === 9) return true;
      s = sq + 17; if (!(s & 0x88) && b[s] === 9) return true;
    }
    for (k = 0; k < 8; k++) {
      s = sq + KN[k]; if (!(s & 0x88) && b[s] === (pc | 2)) return true;
      s = sq + KG[k]; if (!(s & 0x88) && b[s] === (pc | 6)) return true;
    }
    for (k = 0; k < 4; k++) {
      o = BD[k]; s = sq + o;
      while (!(s & 0x88)) { p = b[s]; if (p) { if (p === (pc | 3) || p === (pc | 5)) return true; break; } s += o; }
      o = RD[k]; s = sq + o;
      while (!(s & 0x88)) { p = b[s]; if (p) { if (p === (pc | 4) || p === (pc | 5)) return true; break; } s += o; }
    }
    return false;
  };

  P.inCheck = function () { return this.attacked(this.ks[this.turn], this.turn ^ 1); };

  P.gen = function (caps) {
    var out = [], b = this.b, us = this.turn, them = us ^ 1, r, f, sq, pc, t, to, tc, k, o, offs, s;
    for (r = 0; r < 8; r++) for (f = 0; f < 8; f++) {
      sq = r * 16 + f; pc = b[sq];
      if (!pc || (pc >> 3) !== us) continue;
      t = pc & 7;
      if (t === 1) {
        var dir = us === 0 ? 16 : -16, sr = us === 0 ? 1 : 6, pr = us === 0 ? 6 : 1;
        to = sq + dir;
        if (!(to & 0x88) && !b[to]) {
          if ((sq >> 4) === pr) {
            out.push(sq | (to << 7) | (5 << 14));
            if (!caps) { out.push(sq | (to << 7) | (4 << 14)); out.push(sq | (to << 7) | (3 << 14)); out.push(sq | (to << 7) | (2 << 14)); }
          } else if (!caps) {
            out.push(sq | (to << 7));
            if ((sq >> 4) === sr && !b[to + dir]) out.push(sq | ((to + dir) << 7) | (4 << 17));
          }
        }
        for (k = -1; k <= 1; k += 2) {
          to = sq + dir + k;
          if (to & 0x88) continue;
          tc = b[to];
          if (tc && (tc >> 3) === them) {
            if ((sq >> 4) === pr) {
              out.push(sq | (to << 7) | (5 << 14) | (1 << 17));
              if (!caps) { out.push(sq | (to << 7) | (4 << 14) | (1 << 17)); out.push(sq | (to << 7) | (3 << 14) | (1 << 17)); out.push(sq | (to << 7) | (2 << 14) | (1 << 17)); }
            } else out.push(sq | (to << 7) | (1 << 17));
          } else if (to === this.ep) out.push(sq | (to << 7) | (3 << 17));
        }
      } else if (t === 2 || t === 6) {
        offs = t === 2 ? KN : KG;
        for (k = 0; k < 8; k++) {
          to = sq + offs[k];
          if (to & 0x88) continue;
          tc = b[to];
          if (!tc) { if (!caps) out.push(sq | (to << 7)); }
          else if ((tc >> 3) === them) out.push(sq | (to << 7) | (1 << 17));
        }
        if (t === 6 && !caps) {
          if (us === 0 && sq === 4) {
            if ((this.castle & 1) && !b[5] && !b[6] && b[7] === 4 && !this.attacked(4, 1) && !this.attacked(5, 1)) out.push(4 | (6 << 7) | (8 << 17));
            if ((this.castle & 2) && !b[3] && !b[2] && !b[1] && b[0] === 4 && !this.attacked(4, 1) && !this.attacked(3, 1)) out.push(4 | (2 << 7) | (16 << 17));
          } else if (us === 1 && sq === 116) {
            if ((this.castle & 4) && !b[117] && !b[118] && b[119] === 12 && !this.attacked(116, 0) && !this.attacked(117, 0)) out.push(116 | (118 << 7) | (8 << 17));
            if ((this.castle & 8) && !b[115] && !b[114] && !b[113] && b[112] === 12 && !this.attacked(116, 0) && !this.attacked(115, 0)) out.push(116 | (114 << 7) | (16 << 17));
          }
        }
      } else {
        offs = t === 3 ? BD : t === 4 ? RD : QD;
        for (k = 0; k < offs.length; k++) {
          o = offs[k]; s = sq + o;
          while (!(s & 0x88)) {
            tc = b[s];
            if (!tc) { if (!caps) out.push(sq | (s << 7)); }
            else { if ((tc >> 3) === them) out.push(sq | (s << 7) | (1 << 17)); break; }
            s += o;
          }
        }
      }
    }
    return out;
  };

  P.make = function (m) {
    var b = this.b, from = m & 127, to = (m >> 7) & 127, promo = (m >> 14) & 7, fl = m >> 17;
    var us = this.turn, n = this.n, pc = b[from], cap = b[to], lo = this.hlo, hi = this.hhi;
    this.uCap[n] = cap; this.uCastle[n] = this.castle; this.uEp[n] = this.ep; this.uHalf[n] = this.half;
    this.uLo[n] = lo; this.uHi[n] = hi; this.uMv[n] = m;
    if (this.ep >= 0) { lo ^= ZE_LO[this.ep & 7]; hi ^= ZE_HI[this.ep & 7]; }
    lo ^= ZC_LO[this.castle]; hi ^= ZC_HI[this.castle];
    lo ^= ZP_LO[pc * 128 + from]; hi ^= ZP_HI[pc * 128 + from];
    b[from] = 0;
    if (cap) { lo ^= ZP_LO[cap * 128 + to]; hi ^= ZP_HI[cap * 128 + to]; }
    var np = promo ? (promo | (us << 3)) : pc;
    b[to] = np; lo ^= ZP_LO[np * 128 + to]; hi ^= ZP_HI[np * 128 + to];
    if (fl & 2) {
      var cs = us === 0 ? to - 16 : to + 16, cp = b[cs];
      this.uCap[n] = cp; b[cs] = 0;
      lo ^= ZP_LO[cp * 128 + cs]; hi ^= ZP_HI[cp * 128 + cs];
    }
    if ((pc & 7) === 6) this.ks[us] = to;
    if (fl & 8) {
      var rk = b[to + 1]; b[to + 1] = 0; b[to - 1] = rk;
      lo ^= ZP_LO[rk * 128 + to + 1] ^ ZP_LO[rk * 128 + to - 1]; hi ^= ZP_HI[rk * 128 + to + 1] ^ ZP_HI[rk * 128 + to - 1];
    } else if (fl & 16) {
      var rq = b[to - 2]; b[to - 2] = 0; b[to + 1] = rq;
      lo ^= ZP_LO[rq * 128 + to - 2] ^ ZP_LO[rq * 128 + to + 1]; hi ^= ZP_HI[rq * 128 + to - 2] ^ ZP_HI[rq * 128 + to + 1];
    }
    this.castle &= CR[from] & CR[to];
    this.ep = (fl & 4) ? (us === 0 ? from + 16 : from - 16) : -1;
    this.half = ((pc & 7) === 1 || cap || (fl & 2)) ? 0 : this.half + 1;
    if (us === 1) this.full++;
    this.turn = us ^ 1;
    lo ^= ZS_LO; hi ^= ZS_HI;
    lo ^= ZC_LO[this.castle]; hi ^= ZC_HI[this.castle];
    if (this.ep >= 0) { lo ^= ZE_LO[this.ep & 7]; hi ^= ZE_HI[this.ep & 7]; }
    this.hlo = lo; this.hhi = hi;
    this.n = n + 1;
    if (this.attacked(this.ks[us], us ^ 1)) { this.unmake(); return false; }
    return true;
  };

  P.unmake = function () {
    var n = --this.n, m = this.uMv[n], b = this.b;
    var from = m & 127, to = (m >> 7) & 127, promo = (m >> 14) & 7, fl = m >> 17;
    var us = this.turn ^ 1;
    this.turn = us;
    if (us === 1) this.full--;
    var pc = promo ? (1 | (us << 3)) : b[to];
    b[from] = pc;
    if (fl & 2) { b[to] = 0; b[us === 0 ? to - 16 : to + 16] = this.uCap[n]; }
    else b[to] = this.uCap[n];
    if ((pc & 7) === 6) this.ks[us] = from;
    if (fl & 8) { b[to + 1] = b[to - 1]; b[to - 1] = 0; }
    else if (fl & 16) { b[to - 2] = b[to + 1]; b[to + 1] = 0; }
    this.castle = this.uCastle[n]; this.ep = this.uEp[n]; this.half = this.uHalf[n];
    this.hlo = this.uLo[n]; this.hhi = this.uHi[n];
  };

  P.makeNull = function () {
    var n = this.n;
    this.uEp[n] = this.ep; this.uHalf[n] = this.half; this.uLo[n] = this.hlo; this.uHi[n] = this.hhi; this.uMv[n] = 0; this.uCastle[n] = this.castle; this.uCap[n] = 0;
    if (this.ep >= 0) { this.hlo ^= ZE_LO[this.ep & 7]; this.hhi ^= ZE_HI[this.ep & 7]; }
    this.ep = -1; this.turn ^= 1; this.hlo ^= ZS_LO; this.hhi ^= ZS_HI; this.half++;
    this.n = n + 1;
  };
  P.unmakeNull = function () {
    var n = --this.n;
    this.turn ^= 1; this.ep = this.uEp[n]; this.half = this.uHalf[n]; this.hlo = this.uLo[n]; this.hhi = this.uHi[n];
  };

  P.legal = function () {
    var ms = this.gen(false), out = [];
    for (var k = 0; k < ms.length; k++) if (this.make(ms[k])) { this.unmake(); out.push(ms[k]); }
    return out;
  };

  P.repCount = function () {
    var c = 1, lim = Math.min(this.n, this.half);
    for (var k = this.n - 2; k >= this.n - lim && k >= 0; k -= 2) if (this.uLo[k] === this.hlo && this.uHi[k] === this.hhi) c++;
    return c;
  };

  P.insufficient = function () {
    var b = this.b, minors = 0, bishopsW = 0, bishopsB = 0, knights = 0, sq, pc;
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
      sq = r * 16 + f; pc = b[sq];
      if (!pc) continue;
      var t = pc & 7;
      if (t === 1 || t === 4 || t === 5) return false;
      if (t === 2) { knights++; minors++; }
      if (t === 3) { minors++; if ((r + f) & 1) bishopsW++; else bishopsB++; }
    }
    if (minors <= 1) return true;
    if (knights === 0 && (bishopsW === 0 || bishopsB === 0)) return true;
    return false;
  };

  /* ===== Hohe API ===== */
  function moveToObj(pos, m, legalList) {
    var from = m & 127, to = (m >> 7) & 127, promo = (m >> 14) & 7, fl = m >> 17;
    var pc = pos.b[from], t = pc & 7, s = '';
    var cap = (fl & 1) ? true : false;
    if (fl & 8) s = 'O-O';
    else if (fl & 16) s = 'O-O-O';
    else {
      if (t !== 1) {
        s = PL[t];
        var amb = false, sf = false, sr = false;
        for (var k = 0; k < legalList.length; k++) {
          var o = legalList[k], of = o & 127;
          if (of !== from && ((o >> 7) & 127) === to && (pos.b[of] & 7) === t) {
            amb = true;
            if ((of & 7) === (from & 7)) sf = true;
            if ((of >> 4) === (from >> 4)) sr = true;
          }
        }
        if (amb) { if (!sf) s += FILES[from & 7]; else if (!sr) s += ((from >> 4) + 1); else s += sqName(from); }
      } else if (cap) s += FILES[from & 7];
      if (cap) s += 'x';
      s += sqName(to);
      if (promo) s += '=' + PL[promo];
    }
    var capt = (fl & 2) ? 1 : (pos.b[to] & 7);
    pos.make(m);
    var chk = pos.inCheck();
    if (chk) { s += pos.legal().length ? '+' : '#'; }
    pos.unmake();
    return {
      m: m, from: sqName(from), to: sqName(to), promo: promo ? PL[promo].toLowerCase() : undefined,
      san: s, piece: PL[t].toLowerCase(), color: pos.turn ? 'b' : 'w', captured: cap ? PL[capt].toLowerCase() : null,
      flags: fl, castle: (fl & 8) ? 'k' : (fl & 16) ? 'q' : null, ep: !!(fl & 2), check: chk
    };
  }

  P.moves = function () {
    var l = this.legal(), out = [];
    for (var k = 0; k < l.length; k++) out.push(moveToObj(this, l[k], l));
    return out;
  };
  P.movesFrom = function (sq) {
    var a = this.moves(), r = [];
    for (var k = 0; k < a.length; k++) if (a[k].from === sq) r.push(a[k]);
    return r;
  };

  P.findMove = function (x) {
    var ms = this.moves(), k, a;
    if (typeof x === 'string') {
      var want = x.replace(/[+#!?]+$/g, '').replace(/0/g, 'O');
      for (k = 0; k < ms.length; k++) if (ms[k].san.replace(/[+#]/g, '') === want) return ms[k];
      var mm = /^([NBRQK])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([NBRQnbrq]))?$/.exec(want);
      if (mm) {
        var piece = (mm[1] || 'P').toLowerCase(), pr = mm[5] ? mm[5].toLowerCase() : undefined, cand = [];
        for (k = 0; k < ms.length; k++) {
          a = ms[k];
          if (a.piece === piece.toLowerCase() && a.to === mm[4] && (a.promo || undefined) === pr &&
            (!mm[2] || a.from[0] === mm[2]) && (!mm[3] || a.from[1] === mm[3])) cand.push(a);
        }
        if (cand.length === 1) return cand[0];
      }
      return null;
    }
    for (k = 0; k < ms.length; k++) {
      a = ms[k];
      if (a.from === x.from && a.to === x.to && (a.promo || undefined) === (x.promo || undefined)) return a;
    }
    return null;
  };

  P.move = function (x) {
    var mo = this.findMove(x);
    if (!mo) return null;
    var fenBefore = this.fen();
    this.make(mo.m);
    mo.fenBefore = fenBefore;
    mo.fen = this.fen();
    this.hist.push(mo);
    return mo;
  };
  P.undo = function () {
    if (!this.hist.length) return null;
    this.unmake();
    return this.hist.pop();
  };
  P.get = function (sq) {
    var pc = this.b[sqParse(sq)];
    if (!pc) return null;
    return { type: PL[pc & 7].toLowerCase(), color: (pc >> 3) ? 'b' : 'w' };
  };
  P.turnChar = function () { return this.turn ? 'b' : 'w'; };
  P.status = function () {
    var l = this.legal();
    if (!l.length) {
      if (this.inCheck()) return { over: true, result: this.turn === 0 ? '0-1' : '1-0', reason: 'Schachmatt', winner: this.turn === 0 ? 'b' : 'w' };
      return { over: true, result: '1/2-1/2', reason: 'Patt' };
    }
    if (this.insufficient()) return { over: true, result: '1/2-1/2', reason: 'Ungenügendes Material' };
    if (this.repCount() >= 3) return { over: true, result: '1/2-1/2', reason: 'Dreifache Stellungswiederholung' };
    if (this.half >= 100) return { over: true, result: '1/2-1/2', reason: '50-Züge-Regel' };
    return { over: false };
  };
  P.clone = function () { return new Chess(this.fen()); };

  P.pgn = function (tags) {
    tags = tags || {};
    var s = '', k;
    var order = ['Event', 'Site', 'Date', 'White', 'Black', 'Result', 'WhiteElo', 'BlackElo', 'TimeControl'];
    var t = {}; for (k in tags) t[k] = tags[k];
    if (!t.Event) t.Event = 'Königsweg Partie';
    if (!t.Site) t.Site = 'Offline';
    if (!t.Result) t.Result = '*';
    var seen = {};
    order.forEach(function (key) { if (t[key] !== undefined) { s += '[' + key + ' "' + t[key] + '"]\n'; seen[key] = 1; } });
    for (k in t) if (!seen[k]) s += '[' + k + ' "' + t[k] + '"]\n';
    if (this.startFen !== START) s += '[SetUp "1"]\n[FEN "' + this.startFen + '"]\n';
    s += '\n';
    var startTurn = this.startFen.split(' ')[1] === 'b' ? 1 : 0, startFull = +this.startFen.split(' ')[5] || 1;
    var out = [];
    for (k = 0; k < this.hist.length; k++) {
      var ply = k + startTurn;
      if (ply % 2 === 0) out.push((startFull + (ply >> 1)) + '. ' + this.hist[k].san);
      else if (k === 0) out.push(startFull + '... ' + this.hist[k].san);
      else out.push(this.hist[k].san);
    }
    return s + out.join(' ') + ' ' + t.Result + '\n';
  };

  /* ===== Hilfsfunktionen ===== */
  function gainQ(pos, depth) {
    if (depth <= 0) return 0;
    var best = 0, ms = pos.gen(true), k, m, v;
    for (k = 0; k < ms.length; k++) {
      m = ms[k];
      v = ((m >> 17) & 2) ? 1 : VAL[pos.b[(m >> 7) & 127] & 7];
      if (((m >> 14) & 7) === 5) v += 8;
      if (v <= best) continue;
      if (!pos.make(m)) continue;
      var g = v - gainQ(pos, depth - 1);
      pos.unmake();
      if (g > best) best = g;
    }
    return best;
  }
  function material(pos) {
    var s = 0;
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
      var pc = pos.b[r * 16 + f];
      if (pc) s += ((pc >> 3) ? -1 : 1) * VAL[pc & 7];
    }
    return s;
  }
  /* Opfer-Wert eines Zuges aus Sicht des ziehenden Spielers (in Bauern) */
  function sacrificeValue(fenBefore, uciOrObj) {
    var pos = new Chess(fenBefore), mo = pos.findMove(uciOrObj);
    if (!mo) return 0;
    var us = pos.turn, before = material(pos) * (us === 0 ? 1 : -1);
    pos.make(mo.m);
    var after = material(pos) * (us === 0 ? 1 : -1) - gainQ(pos, 8);
    return before - after;
  }
  var PV = [0, 1, 3, 3, 5, 9, 100];
  /* ungeschützte bzw. unterbewertet angegriffene Figuren */
  function hanging(pos, color) {
    var out = [], c = color === 'w' ? 0 : 1;
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
      var sq = r * 16 + f, pc = pos.b[sq];
      if (!pc || (pc >> 3) !== c || (pc & 7) === 6 || (pc & 7) === 1 && false) continue;
      if (!pos.attacked(sq, c ^ 1)) continue;
      var t = pc & 7, low = attackerMin(pos, sq, c ^ 1);
      var defended = pos.attacked(sq, c);
      if (!defended || low < PV[t]) out.push({ sq: sqName(sq), piece: PL[t].toLowerCase(), low: low, defended: defended });
    }
    return out;
  }
  function attackerMin(pos, sq, by) {
    var b = pos.b, pc = by << 3, s, k, o, p, min = 100;
    if (by === 0) { s = sq - 15; if (!(s & 0x88) && b[s] === 1) min = 1; s = sq - 17; if (!(s & 0x88) && b[s] === 1) min = 1; }
    else { s = sq + 15; if (!(s & 0x88) && b[s] === 9) min = 1; s = sq + 17; if (!(s & 0x88) && b[s] === 9) min = 1; }
    for (k = 0; k < 8; k++) {
      s = sq + KN[k]; if (!(s & 0x88) && b[s] === (pc | 2)) min = Math.min(min, 3);
      s = sq + KG[k]; if (!(s & 0x88) && b[s] === (pc | 6)) min = Math.min(min, 100);
    }
    for (k = 0; k < 4; k++) {
      o = BD[k]; s = sq + o;
      while (!(s & 0x88)) { p = b[s]; if (p) { if (p === (pc | 3)) min = Math.min(min, 3); else if (p === (pc | 5)) min = Math.min(min, 9); break; } s += o; }
      o = RD[k]; s = sq + o;
      while (!(s & 0x88)) { p = b[s]; if (p) { if (p === (pc | 4)) min = Math.min(min, 5); else if (p === (pc | 5)) min = Math.min(min, 9); break; } s += o; }
    }
    return min;
  }

  /* PGN lesen */
  function parsePGN(text) {
    var games = [], chunks = text.replace(/\r/g, '').split(/\n\s*\n(?=\s*\[)/);
    chunks.forEach(function (chunk) {
      var tags = {}, re = /\[(\w+)\s+"([^"]*)"\]/g, mt;
      while ((mt = re.exec(chunk))) tags[mt[1]] = mt[2];
      var body = chunk.replace(/\[(\w+)\s+"([^"]*)"\]/g, ' ');
      body = body.replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' ');
      var depth = 0, clean = '';
      for (var k = 0; k < body.length; k++) {
        var ch = body[k];
        if (ch === '(') depth++; else if (ch === ')') depth = Math.max(0, depth - 1); else if (!depth) clean += ch;
      }
      clean = clean.replace(/\$\d+/g, ' ').replace(/\d+\.(\.\.)?/g, ' ');
      var toks = clean.split(/\s+/).filter(Boolean), res = tags.Result || '*';
      var moves = [];
      toks.forEach(function (tk) {
        if (/^(1-0|0-1|1\/2-1\/2|\*)$/.test(tk)) { res = tk; return; }
        moves.push(tk);
      });
      if (moves.length || Object.keys(tags).length) games.push({ tags: tags, moves: moves, result: res, fen: tags.FEN || null });
    });
    return games;
  }

  G.Core = {
    Chess: Chess, START: START, sqName: sqName, sqParse: sqParse, VAL: VAL, PL: PL,
    gainQ: gainQ, material: material, sacrificeValue: sacrificeValue, hanging: hanging, parsePGN: parsePGN, FILES: FILES
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
