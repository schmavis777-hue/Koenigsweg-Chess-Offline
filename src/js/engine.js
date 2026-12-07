/* Königsweg – Such-Engine (Alpha-Beta, Elo-Skalierung, Bot-Stile, Analyse) */
(function (G) {
  'use strict';
  var C = G.Core, Chess = C.Chess, sqName = C.sqName;
  var MATE = 30000, INF = 32000, MAXPLY = 96;
  var MGV = [0, 82, 337, 365, 477, 1025, 0], EGV = [0, 94, 281, 297, 512, 936, 0];
  var VALO = [0, 100, 320, 330, 500, 900, 20000];
  var PMG = [], PEG = [];

  (function build() {
    for (var t = 1; t <= 6; t++) { PMG[t] = new Int16Array(128); PEG[t] = new Int16Array(128); }
    var pmgR = [0, 0, 2, 6, 14, 30, 55, 0], pegR = [0, 0, 4, 12, 26, 52, 95, 0];
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
      var sq = r * 16 + f, dc = Math.abs(f - 3.5), cen = 3.5 - Math.max(dc, Math.abs(r - 3.5));
      PMG[1][sq] = pmgR[r] + ((f === 3 || f === 4) && r >= 2 && r <= 4 ? 9 : 0) - ((f === 0 || f === 7) ? 4 : 0) + ((f === 3 || f === 4) && r === 1 ? -10 : 0);
      PEG[1][sq] = pegR[r] - ((f === 0 || f === 7) ? 3 : 0);
      PMG[2][sq] = Math.round(14 * cen - 24); PEG[2][sq] = Math.round(12 * cen - 20);
      PMG[3][sq] = Math.round(6 * cen - 10) - (r === 0 ? 6 : 0); PEG[3][sq] = Math.round(5 * cen - 8);
      PMG[4][sq] = (r === 6 ? 14 : 0) + ((f === 3 || f === 4) && r === 0 ? 6 : 0); PEG[4][sq] = r === 6 ? 18 : 0;
      PMG[5][sq] = Math.round(2 * cen - 6); PEG[5][sq] = Math.round(4 * cen - 8);
      PMG[6][sq] = r === 0 ? (f === 6 ? 32 : (f === 1 || f === 2) ? 26 : (f === 7 || f === 0) ? 8 : -6) : -26 * r;
      PEG[6][sq] = Math.round(12 * cen - 22);
    }
  })();

  var evalStyle = { aggr: 0 };
  var PASSED_MG = [0, 4, 8, 16, 30, 52, 90, 0], PASSED_EG = [0, 10, 20, 38, 66, 110, 180, 0];

  function evaluate(pos) {
    var b = pos.b, mg = 0, eg = 0, phase = 0, r, f, sq, pc, t, c, i;
    var wp = [0, 0, 0, 0, 0, 0, 0, 0], bp = [0, 0, 0, 0, 0, 0, 0, 0];
    var bish = [0, 0], pieces = [], pawns = [];
    for (r = 0; r < 8; r++) for (f = 0; f < 8; f++) {
      sq = r * 16 + f; pc = b[sq];
      if (!pc) continue;
      t = pc & 7; c = pc >> 3;
      var psq = c === 0 ? sq : (7 - r) * 16 + f;
      var vm = MGV[t] + PMG[t][psq], ve = EGV[t] + PEG[t][psq];
      if (c === 0) { mg += vm; eg += ve; } else { mg -= vm; eg -= ve; }
      if (t === 1) { if (c === 0) wp[f] |= 1 << r; else bp[f] |= 1 << r; pawns.push(sq); }
      else if (t !== 6) { phase += t === 5 ? 4 : t === 4 ? 2 : 1; pieces.push(sq); if (t === 3) bish[c]++; }
    }
    if (phase > 24) phase = 24;
    if (bish[0] >= 2) { mg += 30; eg += 45; }
    if (bish[1] >= 2) { mg -= 30; eg -= 45; }
    /* Bauernstruktur */
    for (i = 0; i < pawns.length; i++) {
      sq = pawns[i]; pc = b[sq]; c = pc >> 3; f = sq & 7; r = sq >> 4;
      var own = c === 0 ? wp : bp, opp = c === 0 ? bp : wp, sign = c === 0 ? 1 : -1;
      var lf = f > 0 ? own[f - 1] : 0, rf = f < 7 ? own[f + 1] : 0;
      if (!lf && !rf) { mg -= sign * 10; eg -= sign * 14; }
      var cntf = own[f]; if (cntf & (cntf - 1)) { mg -= sign * 7; eg -= sign * 12; }
      var passed;
      if (c === 0) {
        var m0 = ~((1 << (r + 1)) - 1);
        passed = !((opp[f] & m0) || (f > 0 && (opp[f - 1] & m0)) || (f < 7 && (opp[f + 1] & m0)));
        if (passed) { mg += PASSED_MG[r]; eg += PASSED_EG[r]; }
      } else {
        var m1 = (1 << r) - 1;
        passed = !((opp[f] & m1) || (f > 0 && (opp[f - 1] & m1)) || (f < 7 && (opp[f + 1] & m1)));
        if (passed) { mg -= PASSED_MG[7 - r]; eg -= PASSED_EG[7 - r]; }
      }
    }
    /* Figurenaktivität, Türme, Königsangriff */
    var aggr = evalStyle.aggr, ek = pos.ks;
    for (i = 0; i < pieces.length; i++) {
      sq = pieces[i]; pc = b[sq]; t = pc & 7; c = pc >> 3; f = sq & 7; r = sq >> 4;
      var sgn = c === 0 ? 1 : -1, mob = 0, k, o, s, tc, offs;
      if (t === 2) {
        for (k = 0; k < 8; k++) { s = sq + KN[k]; if (!(s & 0x88)) { tc = b[s]; if (!tc || (tc >> 3) !== c) mob++; } }
        mg += sgn * (mob - 4) * 4; eg += sgn * (mob - 4) * 4;
      } else {
        offs = t === 3 ? BD : t === 4 ? RD : QD;
        for (k = 0; k < offs.length; k++) {
          o = offs[k]; s = sq + o;
          while (!(s & 0x88)) { tc = b[s]; if (!tc) mob++; else { if ((tc >> 3) !== c) mob++; break; } s += o; }
        }
        if (t === 3) { mg += sgn * (mob - 6) * 4; eg += sgn * (mob - 6) * 4; }
        else if (t === 4) { mg += sgn * (mob - 7) * 2; eg += sgn * (mob - 7) * 4; }
        else { mg += sgn * (mob - 13); eg += sgn * (mob - 13) * 2; }
      }
      if (t === 4) {
        var ownp = c === 0 ? wp[f] : bp[f], oppp = c === 0 ? bp[f] : wp[f];
        if (!ownp) { var bonus = oppp ? 10 : 20; mg += sgn * bonus; eg += sgn * 8; }
      }
      if (aggr) {
        var kk = ek[c ^ 1], d = Math.max(Math.abs((kk & 7) - f), Math.abs((kk >> 4) - r));
        mg += sgn * (7 - d) * aggr;
      }
    }
    /* Königssicherheit: Bauernschild */
    for (c = 0; c < 2; c++) {
      var kq = ek[c], kf = kq & 7, kr = kq >> 4, shield = 0, sg = c === 0 ? 1 : -1, d1 = c === 0 ? 16 : -16;
      if ((c === 0 && kr <= 1) || (c === 1 && kr >= 6)) {
        for (var df = -1; df <= 1; df++) {
          var ff = kf + df; if (ff < 0 || ff > 7) continue;
          var s1 = kq + d1 + df, s2 = s1 + d1;
          if (b[s1] === (1 | (c << 3))) shield += 9; else if (!(s2 & 0x88) && b[s2] === (1 | (c << 3))) shield += 4;
          else shield -= 8;
        }
        mg += sg * shield;
      }
      var own2 = c === 0 ? wp[kf] : bp[kf];
      if (!own2 && phase > 8) mg -= sg * 14;
    }
    var sc = ((mg * phase + eg * (24 - phase)) / 24) | 0;
    return (pos.turn === 0 ? sc : -sc) + 10;
  }
  var KN = [-33, -31, -18, -14, 14, 18, 31, 33], BD = [-17, -15, 15, 17], RD = [-16, -1, 1, 16], QD = BD.concat(RD), KG = [-17, -16, -15, -1, 1, 15, 16, 17];

  /* Transpositionstabelle */
  var TTN = 1 << 20, TTM = TTN - 1;
  var tLo = new Int32Array(TTN), tHi = new Int32Array(TTN), tMv = new Int32Array(TTN), tSc = new Int32Array(TTN), tDp = new Int8Array(TTN), tFl = new Int8Array(TTN);
  var hist = new Int32Array(128 * 128), killers = new Int32Array(MAXPLY * 2);
  var pos, nodes, deadline, stopped, canStop;

  function hasPieces(p, c) {
    var b = p.b;
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) { var pc = b[r * 16 + f]; if (pc && (pc >> 3) === c) { var t = pc & 7; if (t > 1 && t < 6) return true; } }
    return false;
  }
  function orderMoves(ms, ttMove, ply) {
    var sc = new Array(ms.length), b = pos.b;
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i], s = 0;
      if (m === ttMove) s = 1e7;
      else if ((m >> 17) & 1) {
        var v = ((m >> 17) & 2) ? 1 : (b[(m >> 7) & 127] & 7);
        s = 1e6 + VALO[v] * 10 - (b[m & 127] & 7);
      } else if (((m >> 14) & 7) === 5) s = 9e5;
      else if (m === killers[ply * 2]) s = 8e5;
      else if (m === killers[ply * 2 + 1]) s = 7e5;
      else s = hist[(m & 127) * 128 + ((m >> 7) & 127)];
      sc[i] = s;
    }
    return sc;
  }
  function pick(ms, sc, i) {
    var bi = i, bs = sc[i];
    for (var j = i + 1; j < ms.length; j++) if (sc[j] > bs) { bs = sc[j]; bi = j; }
    if (bi !== i) { var tm = ms[i]; ms[i] = ms[bi]; ms[bi] = tm; var ts = sc[i]; sc[i] = sc[bi]; sc[bi] = ts; }
    return ms[i];
  }

  function qsearch(alpha, beta, ply) {
    if ((++nodes & 2047) === 0 && canStop && Date.now() > deadline) stopped = true;
    if (stopped) return 0;
    var inChk = pos.inCheck(), best, sp = 0;
    if (!inChk) { sp = evaluate(pos); if (sp >= beta) return sp; if (sp > alpha) alpha = sp; best = sp; }
    else best = -MATE + ply;
    if (ply >= MAXPLY - 1) return inChk ? 0 : sp;
    var ms = pos.gen(!inChk), sc = orderMoves(ms, 0, ply);
    for (var i = 0; i < ms.length; i++) {
      var m = pick(ms, sc, i);
      if (!inChk && !(((m >> 14) & 7) === 5)) {
        var vv = ((m >> 17) & 2) ? 1 : (pos.b[(m >> 7) & 127] & 7);
        if (sp + VALO[vv] + 180 < alpha) continue;
      }
      if (!pos.make(m)) continue;
      var s = -qsearch(-beta, -alpha, ply + 1);
      pos.unmake();
      if (stopped) return 0;
      if (s > best) { best = s; if (s > alpha) { alpha = s; if (alpha >= beta) return s; } }
    }
    return best;
  }

  function search(depth, alpha, beta, ply, nullOK) {
    if ((++nodes & 2047) === 0 && canStop && Date.now() > deadline) stopped = true;
    if (stopped) return 0;
    var isPV = beta - alpha > 1;
    if (ply > 0) {
      if (pos.half >= 100 || pos.repCount() >= 2) return 0;
      if (alpha < -MATE + ply) alpha = -MATE + ply;
      if (beta > MATE - ply - 1) beta = MATE - ply - 1;
      if (alpha >= beta) return alpha;
    }
    var inChk = pos.inCheck();
    if (inChk) depth++;
    if (depth <= 0) return qsearch(alpha, beta, ply);
    if (ply >= MAXPLY - 1) return evaluate(pos);
    var idx = pos.hlo & TTM, ttMove = 0;
    if (tLo[idx] === pos.hlo && tHi[idx] === pos.hhi) {
      ttMove = tMv[idx];
      if (tDp[idx] >= depth && ply > 0) {
        var ts = tSc[idx];
        if (ts > MATE - 200) ts -= ply; else if (ts < -MATE + 200) ts += ply;
        var fl = tFl[idx];
        if (!isPV || fl === 0) {
          if (fl === 0) return ts;
          if (fl === 1 && ts >= beta) return ts;
          if (fl === 2 && ts <= alpha) return ts;
        }
      }
    }
    var ev = 0;
    if (!isPV && !inChk) {
      ev = evaluate(pos);
      if (depth <= 3 && ev - 110 * depth >= beta && Math.abs(beta) < MATE - 200) return ev;
      if (nullOK && depth >= 3 && ev >= beta && hasPieces(pos, pos.turn)) {
        var R = 2 + (depth > 6 ? 1 : 0);
        pos.makeNull();
        var ns = -search(depth - 1 - R, -beta, -beta + 1, ply + 1, false);
        pos.unmakeNull();
        if (stopped) return 0;
        if (ns >= beta) return ns > MATE - 200 ? beta : ns;
      }
    }
    var ms = pos.gen(false), sc = orderMoves(ms, ttMove, ply);
    var best = -INF, bestMove = 0, origAlpha = alpha, legal = 0;
    for (var i = 0; i < ms.length; i++) {
      var m = pick(ms, sc, i);
      var isCap = (m >> 17) & 1, isPromo = (m >> 14) & 7;
      if (!pos.make(m)) continue;
      legal++;
      var s, nd = depth - 1;
      if (legal === 1) s = -search(nd, -beta, -alpha, ply + 1, true);
      else {
        var red = 0;
        if (depth >= 3 && legal > 4 && !isCap && !isPromo && !inChk && !pos.inCheck()) red = 1 + (legal > 9 ? 1 : 0) + (depth > 7 ? 1 : 0);
        s = -search(nd - red, -alpha - 1, -alpha, ply + 1, true);
        if (s > alpha && red > 0) s = -search(nd, -alpha - 1, -alpha, ply + 1, true);
        if (s > alpha && s < beta) s = -search(nd, -beta, -alpha, ply + 1, true);
      }
      pos.unmake();
      if (stopped) return 0;
      if (s > best) {
        best = s; bestMove = m;
        if (s > alpha) {
          alpha = s;
          if (alpha >= beta) {
            if (!isCap) {
              if (killers[ply * 2] !== m) { killers[ply * 2 + 1] = killers[ply * 2]; killers[ply * 2] = m; }
              hist[(m & 127) * 128 + ((m >> 7) & 127)] += depth * depth;
            }
            break;
          }
        }
      }
    }
    if (!legal) return inChk ? -MATE + ply : 0;
    var flag = best >= beta ? 1 : best > origAlpha ? 0 : 2, store = best;
    if (store > MATE - 200) store += ply; else if (store < -MATE + 200) store -= ply;
    if (tDp[idx] <= depth || tLo[idx] !== pos.hlo) {
      tLo[idx] = pos.hlo; tHi[idx] = pos.hhi; tMv[idx] = bestMove; tSc[idx] = store; tDp[idx] = depth; tFl[idx] = flag;
    }
    return best;
  }

  function uci(m) { var p = (m >> 14) & 7; return sqName(m & 127) + sqName((m >> 7) & 127) + (p ? 'nbrq'[p - 2] : ''); }

  function setup(startFen, moves) {
    pos = new Chess(startFen || C.START);
    (moves || []).forEach(function (u) {
      var l = pos.legal(), found = 0;
      for (var i = 0; i < l.length; i++) if (uci(l[i]) === u) { found = l[i]; break; }
      if (!found) throw new Error('Unzulässiger Zug im Verlauf: ' + u);
      pos.make(found);
    });
    return pos;
  }

  function pvLine(maxLen) {
    var out = [], made = 0;
    for (var i = 0; i < maxLen; i++) {
      var idx = pos.hlo & TTM;
      if (tLo[idx] !== pos.hlo || tHi[idx] !== pos.hhi || !tMv[idx]) break;
      var m = tMv[idx], l = pos.legal(), ok = false;
      for (var k = 0; k < l.length; k++) if (l[k] === m) { ok = true; break; }
      if (!ok) break;
      out.push(uci(m)); pos.make(m); made++;
      if (pos.repCount() > 1) break;
    }
    while (made--) pos.unmake();
    return out;
  }

  function newSearch() {
    for (var i = 0; i < hist.length; i++) hist[i] >>= 3;
    killers.fill(0);
  }

  function searchRoot(maxDepth, ms, excl) {
    nodes = 0; stopped = false; canStop = false;
    var t0 = Date.now(); deadline = t0 + ms;
    var root = pos.legal().filter(function (m) { return !excl || excl.indexOf(m) < 0; });
    if (!root.length) return null;
    var best = root[0], bestScore = -INF, done = 0;
    newSearch();
    for (var d = 1; d <= maxDepth; d++) {
      canStop = d > 1;
      var alpha = -INF, beta = INF, curBest = 0, curScore = -INF, i;
      var idx0 = root.indexOf(best); if (idx0 > 0) { root.splice(idx0, 1); root.unshift(best); }
      for (i = 0; i < root.length; i++) {
        var m = root[i];
        pos.make(m);
        var s;
        if (i === 0) s = -search(d - 1, -beta, -alpha, 1, true);
        else { s = -search(d - 1, -alpha - 1, -alpha, 1, true); if (s > alpha && !stopped) s = -search(d - 1, -beta, -alpha, 1, true); }
        pos.unmake();
        if (stopped) break;
        if (s > curScore) { curScore = s; curBest = m; if (s > alpha) alpha = s; }
      }
      if (stopped) {
        if (curBest && d > 1) { best = curBest; bestScore = curScore; }
        break;
      }
      best = curBest; bestScore = curScore; done = d;
      if (Math.abs(bestScore) > MATE - 200 && d >= 3) break;
      if (root.length === 1 && d >= 2) break;
      if (Date.now() - t0 > ms * 0.55) break;
    }
    return { move: best, score: bestScore, depth: done, nodes: nodes, pv: [] };
  }

  /* Alle Wurzelzüge einzeln bewerten (für schwächere Stufen) */
  function scoreRoot(maxDepth, ms) {
    nodes = 0; stopped = false; canStop = false;
    var t0 = Date.now(); deadline = t0 + ms;
    var root = pos.legal(), res = null, d, i, doneD = 0;
    newSearch();
    for (d = 1; d <= maxDepth; d++) {
      canStop = d > 1;
      var cur = [];
      for (i = 0; i < root.length; i++) {
        pos.make(root[i]);
        var chk = pos.inCheck();
        var s = -search(d - 1, -INF, INF, 1, true);
        pos.unmake();
        if (stopped) break;
        cur.push({ m: root[i], s: s, chk: chk });
      }
      if (stopped) break;
      res = cur; doneD = d;
      cur.sort(function (a, b) { return b.s - a.s; });
      root = cur.map(function (x) { return x.m; });
      if (Date.now() - t0 > ms * 0.6) break;
    }
    return { list: res, depth: doneD, nodes: nodes };
  }

  function levelFor(elo) {
    var depth = elo < 500 ? 1 : elo < 1100 ? 2 : elo < 1500 ? 3 : elo < 1700 ? 4 : elo < 1900 ? 5 : elo < 2100 ? 6 : elo < 2300 ? 7 : elo < 2500 ? 9 : elo < 2700 ? 11 : 14;
    var T = elo >= 2300 ? 0 : 6 + 380 * Math.exp(-(elo - 250) / 330);
    var pBl = elo < 1500 ? Math.max(0, (1500 - elo) / 1500) * 0.26 : 0;
    return { depth: depth, T: T, pBl: pBl };
  }

  function styleBias(m, chk, st) {
    if (!st) return 0;
    var from = m & 127, to = (m >> 7) & 127, fl = m >> 17, pc = pos.b[to], t = pc & 7, bias = 0;
    // nach make(): Figur steht auf 'to'
    if ((fl & 1) && st.cap) bias += st.cap;
    if (chk && st.chk) bias += st.chk;
    if (t === 1) {
      bias += st.pawn || 0;
      var rr = (to >> 4); var adv = (pc >> 3) ? 7 - rr : rr;
      if (adv >= 4) bias += st.pawnAdv || 0;
      var ff = to & 7; if ((ff === 6 || ff === 7) && st.hg) bias += st.hg;
      if ((ff === 0 || ff === 7) && st.rim) bias += st.rim;
    }
    if (t === 2) bias += st.knight || 0;
    if (t === 3) bias += st.bishop || 0;
    if (t === 4) bias += st.rook || 0;
    if (t === 5) bias += st.queen || 0;
    if (t === 6) bias += (fl & 24) ? (st.castle || 0) : (st.king || 0);
    if (st.sac && t > 1 && t < 6 && pos.attacked(to, pos.turn)) bias += st.sac;
    return bias;
  }

  function botMove(d) {
    setup(d.startFen, d.moves);
    var elo = Math.max(100, Math.min(3300, d.elo || 1200));
    var lv = levelFor(elo), ms = d.movetime || 1000;
    if (d.pBl != null) lv.pBl = Math.max(lv.pBl, d.pBl);
    evalStyle.aggr = d.style && d.style.aggr || 0;
    var legal = pos.legal();
    if (!legal.length) return { move: null };
    if (legal.length === 1) return { move: uci(legal[0]), score: 0, depth: 0 };
    var depth = Math.min(lv.depth, d.maxDepth || 99);
    if (lv.T === 0 && !(lv.pBl > 0) && !(d.style && Object.keys(d.style).some(function (k) { return k !== 'aggr' && d.style[k]; }))) {
      var r = searchRoot(depth, ms, null);
      return { move: uci(r.move), score: r.score, depth: r.depth, nodes: r.nodes };
    }
    var sr = scoreRoot(depth, Math.min(ms, elo < 1200 ? 500 : 1400));
    var list = sr.list;
    if (!list) { var l0 = legal[(Math.random() * legal.length) | 0]; return { move: uci(l0), score: 0, depth: 0 }; }
    /* Stil-Bonus (nach make() ausgewertet) */
    var st = d.style || null, j;
    for (j = 0; j < list.length; j++) {
      var e = list[j];
      pos.make(e.m); e.adj = e.s + styleBias(e.m, e.chk, st); pos.unmake();
    }
    list.sort(function (a, b) { return b.adj - a.adj; });
    var bestAdj = list[0].adj;
    var pick1;
    if (Math.random() < lv.pBl) pick1 = list[(Math.random() * list.length) | 0];
    else if (lv.T < 1) pick1 = list[0];
    else {
      var w = [], tot = 0;
      for (j = 0; j < list.length; j++) {
        var x = Math.exp(Math.max(-60, (list[j].adj - bestAdj) / lv.T));
        w.push(x); tot += x;
      }
      var rv = Math.random() * tot; pick1 = list[list.length - 1];
      for (j = 0; j < list.length; j++) { rv -= w[j]; if (rv <= 0) { pick1 = list[j]; break; } }
    }
    return { move: uci(pick1.m), score: list[0].s, depth: sr.depth, nodes: sr.nodes };
  }

  function analyze(d) {
    setup(d.startFen, d.moves);
    evalStyle.aggr = 0;
    var legal = pos.legal();
    if (!legal.length) return { terminal: true, lines: [], score: pos.inCheck() ? -MATE : 0 };
    var depth = d.depth || 8, ms = d.movetime || 800, mpv = d.multipv || 1, lines = [];
    var r1 = searchRoot(depth, mpv > 1 ? ms * 0.6 : ms, null);
    lines.push({ move: uci(r1.move), score: r1.score, depth: r1.depth, pv: [uci(r1.move)] });
    pos.make(r1.move); lines[0].pv = [uci(r1.move)].concat(pvLine(7)); pos.unmake();
    if (mpv > 1 && legal.length > 1) {
      var r2 = searchRoot(depth, ms * 0.4, [r1.move]);
      if (r2) lines.push({ move: uci(r2.move), score: r2.score, depth: r2.depth, pv: [uci(r2.move)] });
    }
    return { lines: lines, score: r1.score, nodes: r1.nodes, depth: r1.depth };
  }

  G.Engine = { botMove: botMove, analyze: analyze, levelFor: levelFor, evaluate: function (fen) { var p = new Chess(fen); return evaluate(p); } };
})(typeof globalThis !== 'undefined' ? globalThis : self);
