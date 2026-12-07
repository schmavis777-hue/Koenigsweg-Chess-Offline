/* Königsweg – Coach-Stimme: eigene Aufnahmen pro Situation (IndexedDB, komplett lokal) */
(function (G) {
  'use strict';
  var T = G.T, h = null;
  var DB = 'koenigsweg_voice', cache = {}, ready = false, db = null, cur = null, curUrl = null;
  var SLOTS = [
    { g: 'Opfer (brillanter Zug)', g_en: 'Sacrifice (brilliant move)', items: [
      ['sac_q', 'Dame geopfert', 'Queen sacrificed', 'He sacrificed the queen!'], ['sac_r', 'Turm geopfert', 'Rook sacrificed', 'He sacrificed the rook!'],
      ['sac_b', 'Läufer geopfert', 'Bishop sacrificed', 'He sacrificed the bishop!'], ['sac_n', 'Springer geopfert', 'Knight sacrificed', 'He sacrificed the knight!'],
      ['sac_p', 'Bauer geopfert', 'Pawn sacrificed', 'He sacrificed the pawn!']] },
    { g: 'Figur eingestellt', g_en: 'Piece left hanging', items: [
      ['hang_q', 'Dame eingestellt', 'Queen hung', 'He just hung the queen!'], ['hang_r', 'Turm eingestellt', 'Rook hung', 'He just hung the rook!']] },
    { g: 'Zugbewertungen', g_en: 'Move ratings', items: [
      ['brilliant', 'Brillant', 'Brilliant', 'Brilliant move!'], ['great', 'Großartig', 'Great move', 'Great move!'], ['mistake', 'Fehler', 'Mistake', 'That is a mistake.'],
      ['blunder', 'Patzer', 'Blunder', 'That is a blunder!'], ['miss', 'Verpasst', 'Miss', 'You missed it!']] },
    { g: 'Partieende', g_en: 'End of game', items: [
      ['win', 'Sieg', 'Win', 'You won!'], ['lose', 'Niederlage', 'Loss', 'You lost.'], ['draw', 'Remis', 'Draw', 'A draw.']] }
  ];

  function open(cb) {
    if (db) return cb(db);
    var rq; try { rq = indexedDB.open(DB, 2); } catch (e) { return cb(null); }
    rq.onupgradeneeded = function () { var d = rq.result; if (!d.objectStoreNames.contains('clips')) d.createObjectStore('clips', { keyPath: 'id', autoIncrement: true }); if (!d.objectStoreNames.contains('tts')) d.createObjectStore('tts'); };
    rq.onsuccess = function () { db = rq.result; cb(db); };
    rq.onerror = function () { cb(null); };
  }
  function load(cb) {
    open(function (d) {
      if (!d) { ready = true; cb && cb(); return; }
      var rq = d.transaction('clips').objectStore('clips').getAll();
      rq.onsuccess = function () { cache = {}; rq.result.forEach(function (c) { (cache[c.slot] = cache[c.slot] || []).push(c); }); ready = true; cb && cb(); };
      rq.onerror = function () { ready = true; cb && cb(); };
    });
  }
  function add(slot, blob, name, cb) {
    open(function (d) {
      if (!d) return cb && cb(false);
      var rec = { slot: slot, name: name || 'clip', blob: blob, t: Date.now() };
      var rq = d.transaction('clips', 'readwrite').objectStore('clips').add(rec);
      rq.onsuccess = function () { rec.id = rq.result; (cache[slot] = cache[slot] || []).push(rec); cb && cb(true); };
      rq.onerror = function () { cb && cb(false); };
    });
  }
  function del(slot, id, cb) {
    open(function (d) {
      if (!d) return;
      var rq = d.transaction('clips', 'readwrite').objectStore('clips').delete(id);
      rq.onsuccess = function () { cache[slot] = (cache[slot] || []).filter(function (c) { return c.id !== id; }); cb && cb(); };
    });
  }
  function stop() { stopStitch(); if (cur) { try { cur.pause(); } catch (e) {} cur = null; } if (curUrl) { URL.revokeObjectURL(curUrl); curUrl = null; } }
  function playClip(c) {
    stop();
    try {
      curUrl = URL.createObjectURL(c.blob); cur = new Audio(curUrl); cur.volume = Math.min(1, Math.max(0.1, V.vol));
      cur.onended = stop; var p = cur.play(); if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }
  /* Kandidaten-Slots der Reihe nach probieren, einen zufälligen Clip des ersten belegten Slots abspielen */
  function play(slots) {
    if (!V.on) return false;
    for (var i = 0; i < slots.length; i++) {
      var a = cache[slots[i]]; if (a && a.length) { V.clipAt = Date.now(); playClip(a[(Math.random() * a.length) | 0]); return true; }
    }
    return false;
  }

  /* ---------- Sprachausgabe: liest Coach-Texte vor ----------
     Modi: 'system' = Windows-Stimme (offline), 'eleven' = ElevenLabs. Jeder online erzeugte Satz wird dauerhaft gespeichert
     und danach offline abgespielt. Ein „Stimmpaket“ erzeugt alle festen Coach-Sätze auf einmal. Fehlt ein Satz offline,
     liest die Windows-Stimme ihn vor. */
  var speakTok = 0, memBlobs = {};
  function cleanText(t) {
    return String(t).replace(/[\u{1F000}-\u{1FFFF}☀-➿]/gu, ' ').replace(/[≡•→←]/g, ' ').replace(/\?\?/g, '?').replace(/\s+/g, ' ').trim();
  }
  /* Text in Sätze teilen: Jeder Satz ist eine Einheit im Offline-Speicher (gleiche Funktion für Abspielen und Stimmpaket) */
  function chunks(text) {
    var t = cleanText(text); if (!t) return [];
    return t.split(/(?<=[.!?])\s+/).map(function (c) { return c.trim().slice(0, 400); }).filter(function (c) { return /[A-Za-zÄÖÜäöüß0-9]/.test(c); });
  }
  function langTag() { var l = G.Coach && G.Coach.lang ? G.Coach.lang() : 'de'; return l === 'en' ? 'en' : 'de'; }
  function ttsKey(text) { var c = V.cfg; return (c.voiceId || '') + '|' + (c.model || 'eleven_multilingual_v2') + '|' + text; }
  function sysSpeak(text, onend) {
    if (!window.speechSynthesis) { V.err = T('Dieses System hat keine Sprachausgabe.'); onend && onend(); return; }
    var c = V.cfg, u = new SpeechSynthesisUtterance(naturalize(text)), lt = langTag(), vs = speechSynthesis.getVoices();
    u.lang = lt === 'en' ? 'en-US' : 'de-DE';
    var loc = vs.filter(function (v) { return v.lang && v.lang.toLowerCase().indexOf(lt) === 0; });
    var rank = function (v) { return /natural|neural/i.test(v.name) ? 0 : /microsoft/i.test(v.name) ? 1 : /google/i.test(v.name) ? 2 : 3; };
    loc.sort(function (a, b) { return rank(a) - rank(b); });
    var pick = vs.filter(function (v) { return c.sysVoice && v.name === c.sysVoice; })[0] || loc[0];
    if (pick) { u.voice = pick; u.lang = pick.lang; }
    /* leichte Schwankung bei Tempo und Tonhöhe, damit es weniger gleichförmig klingt */
    u.rate = (c.rate || 1) * (0.97 + Math.random() * 0.06); u.pitch = 0.97 + Math.random() * 0.08; u.volume = Math.min(1, Math.max(0.1, V.vol));
    u.onend = u.onerror = function () { onend && onend(); };
    speechSynthesis.speak(u);
  }
  function ttsGet(key, cb) {
    if (memBlobs[key]) return cb(memBlobs[key]);
    open(function (d) {
      if (!d) return cb(null);
      var rq = d.transaction('tts').objectStore('tts').get(key);
      rq.onsuccess = function () { if (rq.result) memBlobs[key] = rq.result; cb(rq.result || null); };
      rq.onerror = function () { cb(null); };
    });
  }
  function ttsPut(key, blob, cb) {
    memBlobs[key] = blob;
    open(function (d) { if (!d) return cb && cb(); var rq = d.transaction('tts', 'readwrite').objectStore('tts').put(blob, key); rq.onsuccess = rq.onerror = function () { cb && cb(); }; });
  }
  function ttsCount(cb) { open(function (d) { if (!d) return cb(0); var rq = d.transaction('tts').objectStore('tts').count(); rq.onsuccess = function () { cb(rq.result); }; rq.onerror = function () { cb(0); }; }); }
  function ttsCountWords(cb) { open(function (d) { if (!d) return cb(0); var n = 0, rq = d.transaction('tts').objectStore('tts').openKeyCursor(); rq.onsuccess = function () { var c = rq.result; if (c) { if (String(c.key).indexOf('|w|') > 0) n++; c.continue(); } else cb(n); }; rq.onerror = function () { cb(0); }; }); }
  function ttsClear(cb) { memBlobs = {}; open(function (d) { if (!d) return cb && cb(); var rq = d.transaction('tts', 'readwrite').objectStore('tts').clear(); rq.onsuccess = rq.onerror = function () { cb && cb(); }; }); }
  /* Text für die Stimme natürlicher machen: kein Schreien in Großbuchstaben, keine Ausrufezeichen-Ketten, ausgeschriebene Abkürzungen */
  function naturalize(t) {
    var de = langTag() === 'de';
    t = String(t).replace(/\b([A-ZÄÖÜ]{3,})\b/g, function (w) { return /^(ECO|PGN|FIDE|ELO|SAN|UCI)$/.test(w) ? w : w.charAt(0) + w.slice(1).toLowerCase(); })
      .replace(/([!?])\1+/g, '$1').replace(/!\?|\?!/g, '?').replace(/\.{3,}|…/g, '…').replace(/[„“”"]/g, '').replace(/\s[–—]\s/g, ', ');
    if (de) t = t.replace(/z\. ?B\./g, 'zum Beispiel').replace(/u\. ?a\./g, 'unter anderem').replace(/d\. ?h\./g, 'das heißt').replace(/ca\./g, 'circa').replace(/\bvs\.?\b/g, 'gegen');
    return t.replace(/\s+/g, ' ').trim();
  }
  var EXPR = { calm: { stability: 0.65, style: 0 }, natural: { stability: 0.45, style: 0.15 }, lively: { stability: 0.3, style: 0.35 } };
  function fetchTts(text, cb, ctx) {
    var c = V.cfg;
    if (!c.key || !c.voiceId) return cb(T('API-Key oder Voice-ID fehlt.'), null, 0);
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return cb(T('Offline'), null, 0);
    fetch('https://api.elevenlabs.io/v1/text-to-speech/' + encodeURIComponent(c.voiceId), {
      method: 'POST', headers: { 'xi-api-key': c.key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify((function () {
        var ex = EXPR[c.expr || 'natural'] || EXPR.natural, b = { text: naturalize(text), model_id: c.model || 'eleven_multilingual_v2', voice_settings: { stability: ex.stability, similarity_boost: 0.8, style: ex.style, use_speaker_boost: true } };
        if (ctx && ctx.prev) b.previous_text = naturalize(ctx.prev); if (ctx && ctx.next) b.next_text = naturalize(ctx.next); return b;
      })())
    }).then(function (r) { if (!r.ok) { var e = new Error('HTTP ' + r.status); e.status = r.status; throw e; } return r.blob(); })
      .then(function (b) { cb(null, b, 200); })
      .catch(function (e) { cb(T('ElevenLabs nicht erreichbar: {e}', { e: e.message }), null, e.status || 0); });
  }
  function playBlob(blob, onend) {
    stop();
    try { curUrl = URL.createObjectURL(blob); cur = new Audio(curUrl); cur.volume = Math.min(1, Math.max(0.1, V.vol)); cur.onended = function () { stop(); onend && onend(); }; cur.onerror = function () { stop(); onend && onend(); }; var p = cur.play(); if (p && p.catch) p.catch(function () { onend && onend(); }); }
    catch (e) { onend && onend(); }
  }
  /* ---- Sprechtext: Züge und Zahlen als Wörter ---- */
  var PW = { de: { K: 'König', Q: 'Dame', R: 'Turm', B: 'Läufer', N: 'Springer' }, en: { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight' } };
  var SANRE = /(?<![A-Za-z0-9])(O-O-O|O-O|([KQRBN])?([a-h])?([1-8])?(x)?([a-h][1-8])(=[QRBN])?([+#])?)(?![A-Za-z0-9])/g;
  function speakable(text) {
    var lc = langTag(), P = PW[lc], de = lc === 'de';
    return String(text).replace(/(?<![A-Za-z0-9])\d{1,3}\s?\.{1,3}\s*(?=(?:O-O|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8]))/g, '').replace(SANRE, function (m, all, pc, fl, rk, x, sq, pr, ck) {
      var o = [];
      if (all === 'O-O' || all === 'O-O-O') o.push(de ? (all === 'O-O' ? 'kurze Rochade' : 'lange Rochade') : (all === 'O-O' ? 'castles kingside' : 'castles queenside'));
      else {
        if (pc) { o.push(P[pc]); if (fl || rk) o.push((fl || '') + (rk || '')); } else if (x && fl) o.push(fl);
        if (x) o.push(de ? 'schlägt' : 'takes');
        o.push(sq);
        if (pr) o.push(de ? 'wird zu ' + P[pr[1]] : 'promotes to ' + P[pr[1]]);
      }
      if (ck === '+') o.push(de ? 'Schach' : 'check'); else if (ck === '#') o.push(de ? 'Matt' : 'mate');
      return o.join(' ');
    });
  }
  /* ---- Einzelwörter (damit offline wirklich alles gesagt werden kann) ---- */
  function words(sentence) {
    return String(sentence).replace(/\{\w+\}/g, ' ').split(/\s+/).map(function (w) {
      var core = w.replace(/^[^A-Za-zÄÖÜäöüß0-9]+|[^A-Za-zÄÖÜäöüß0-9]+$/g, ''), tail = w.slice(w.lastIndexOf(core) + core.length);
      return { w: core, p: /[,;:–—]/.test(tail) ? 0.16 : -0.012 };
    }).filter(function (x) { return x.w; });
  }
  function wKey(w) { var c = V.cfg; return (c.voiceId || '') + '|' + (c.model || 'eleven_multilingual_v2') + '|w|' + w.toLowerCase(); }
  var ac = null, wbuf = {}, stitchSrc = [];
  function actx() { if (!ac) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { ac = new A(); } catch (e) { return null; } } if (ac.state === 'suspended') { try { ac.resume(); } catch (e) { } } return ac; }
  function stopStitch() { stitchSrc.forEach(function (n) { try { n.stop(); } catch (e) { } }); stitchSrc = []; }
  function trimmed(key, blob, cb) {
    if (wbuf[key]) return cb(wbuf[key]);
    var a = actx(); if (!a) return cb(null);
    blob.arrayBuffer().then(function (ab) { return new Promise(function (res, rej) { a.decodeAudioData(ab, res, rej); }); }).then(function (buf) {
      var d = buf.getChannelData(0), n = d.length, thr = 0.012, i = 0, e = n - 1; while (i < n && Math.abs(d[i]) < thr) i++; while (e > i && Math.abs(d[e]) < thr) e--;
      var pad = Math.round(buf.sampleRate * 0.02); i = Math.max(0, i - pad); e = Math.min(n - 1, e + pad);
      wbuf[key] = { buf: buf, s: i / buf.sampleRate, d: Math.max(0.06, (e - i) / buf.sampleRate) }; cb(wbuf[key]);
    }).catch(function () { cb(null); });
  }
  /* Satz aus gespeicherten Wörtern zusammensetzen; cb(true) wenn komplett abgespielt, cb(false) wenn Wörter fehlen */
  function stitch(sentence, tok, cb, partial) {
    var ws = words(sentence), miss = 0; if (!ws.length) return cb(false);
    var got = [], gws = [], i = 0;
    (function load() {
      if (tok !== speakTok) return;
      if (i >= ws.length) { if (!got.length) return cb(false); V.missed = miss; return play(); }
      var k = wKey(ws[i].w);
      ttsGet(k, function (blob) { if (!blob) { if (!partial) return cb(false); miss++; i++; return load(); } trimmed(k, blob, function (b) { if (!b) { if (!partial) return cb(false); miss++; i++; return load(); } got.push(b); gws.push(ws[i]); i++; load(); }); });
    })();
    function play() {
      if (tok !== speakTok) return;
      var a = actx(); if (!a) return cb(false);
      var g = a.createGain(); g.gain.value = Math.min(1, Math.max(0.1, V.vol)); g.connect(a.destination);
      var t = a.currentTime + 0.06; stopStitch();
      got.forEach(function (b, j) {
        var src = a.createBufferSource(), gg = a.createGain(), f = Math.min(0.012, b.d / 3); src.buffer = b.buf; src.connect(gg); gg.connect(g);
        gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(1, t + f); gg.gain.setValueAtTime(1, t + b.d - f); gg.gain.linearRampToValueAtTime(0, t + b.d);
        src.start(t, b.s, b.d); stitchSrc.push(src); t += b.d + gws[j].p;
      });
      setTimeout(function () { if (tok === speakTok) cb(true); }, Math.max(50, (t - a.currentTime) * 1000));
    }
  }
  function speak(text, force) {
    var c = V.cfg; if (!c || c.mode === 'off') return;
    if (!force && Date.now() - (V.clipAt || 0) < 2500) return; /* eigener Clip hat Vorrang */
    var parts = chunks(speakable(text)); if (!parts.length) return;
    var tok = ++speakTok; stop(); try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {}
    if (c.mode !== 'eleven') { sysSpeak(parts.join(' ')); return; }
    var i = 0;
    (function next() {
      if (tok !== speakTok || i >= parts.length) return;
      var ch = parts[i++], key = ttsKey(ch);
      var fallback = function (err) {
        V.err = err || V.err;
        var noSys = V.cfg.noSys !== false;
        stitch(ch, tok, function (ok) { if (tok !== speakTok) return; if (ok) { V.via = 'words'; next(); } else if (noSys) { V.via = 'none'; V.err = T('Offline: Dieser Satz fehlt im Wortpaket. Erzeuge das Wortpaket (Alles), dann sagt der Coach alles in deiner Stimme.'); next(); } else { V.via = 'system'; sysSpeak(ch, function () { if (tok === speakTok) next(); }); } }, noSys);
      };
      ttsGet(key, function (blob) {
        if (tok !== speakTok) return;
        if (blob) { V.via = 'sentence'; return playBlob(blob, next); }
        fetchTts(ch, function (err, b) {
          if (tok !== speakTok) return;
          if (b) { V.err = ''; V.via = 'online'; ttsPut(key, b); playBlob(b, next); }
          else fallback(err);
        }, { prev: parts[i - 2], next: parts[i] });
      });
    })();
  }
  /* Stimmpaket: alle festen Coach-Sätze einer Persönlichkeit und Sprache vorab erzeugen und speichern */
  var pack = { run: false, cancel: false };
  function packLines(persona, lc, name) {
    var all = (G.Coach && G.Coach.allLines) ? G.Coach.allLines(persona, lc, name) : [], seen = {}, out = [];
    all.forEach(function (l) { chunks(l).forEach(function (c) { if (!seen[c]) { seen[c] = 1; out.push(c); } }); });
    return out;
  }
  function buildPack(lines, onProg, done, asWords) {
    if (pack.run) return; pack.run = true; pack.cancel = false;
    var i = 0, made = 0, skipped = 0;
    (function nx() {
      if (pack.cancel) { pack.run = false; return done({ made: made, skipped: skipped, total: lines.length, stopped: true }); }
      if (i >= lines.length) { pack.run = false; return done({ made: made, skipped: skipped, total: lines.length }); }
      var ch = lines[i++], key = asWords ? wKey(ch) : ttsKey(ch); onProg(i, lines.length);
      ttsGet(key, function (blob) {
        if (blob) { skipped++; return nx(); }
        fetchTts(ch, function (err, b, st) {
          if (b) { made++; ttsPut(key, b, function () { setTimeout(nx, 80); }); }
          else { pack.run = false; done({ made: made, skipped: skipped, total: lines.length, error: err, status: st }); }
        });
      });
    })();
  }
  /* Wortliste für „alles sagen“: feste Bausteine für Züge, Zahlen, Meldungen (basic) bzw. zusätzlich Kommentare und Eröffnungsnamen (full) */
  var EXTRA = {
    de: ['Besser war', 'Damit hättest du in', 'Zug', 'Zügen', 'Matt gesetzt', 'Er gewinnt', 'Material', 'Er gibt Schach und behält die Initiative', 'Der Gegner kann mit', 'schlagen', 'antworten', 'Der Gegner antwortet mit und bekommt Initiative',
      'Bauer Springer Läufer Turm Dame König den Bauern den Springer den Läufer den Turm die Dame den König eine Dame einen Springer einen Läufer einen Turm', 'wird zu schlägt kurze Rochade lange Rochade Schach Matt', 'Gesucht oder', 'In dieser Linie folgt',
      'Zug für Zug', 'Nicht im Repertoire', 'Fehler Patzer Brillant Großartig Bester Zug Exzellent Gut Buch Ungenauigkeit Verpasst Gewonnen Verloren Remis Weiß Schwarz'],
    en: ['Better was', 'It would have mated in', 'move', 'moves', 'It wins', 'material', 'It gives check and keeps the initiative', 'The opponent can take', 'with', 'The opponent answers with and gets the initiative', 'The opponent can reply with',
      'pawn knight bishop rook queen king the pawn the knight the bishop the rook the queen the king a queen a knight a bishop a rook', 'takes promotes to castles kingside castles queenside check mate', 'Wanted', 'or', 'In this line follows',
      'Mistake Blunder Brilliant Great Best move Excellent Good Book Inaccuracy Missed Won Lost Draw White Black']
  };
  function wordList(persona, lc, scope) {
    var set = {}, order = [], C = G.Coach, D = G.DATA, I = G.I18N;
    function add(txt) { if (!txt) return; words(txt).forEach(function (x) { var k = x.w.toLowerCase(); if (!set[k]) { set[k] = 1; order.push(k); } }); }
    var old = C.langOverride; C.langOverride = lc;
    try {
      (EXTRA[lc] || []).forEach(add);
      'abcdefgh'.split('').forEach(function (f) { add(f); for (var r = 1; r <= 8; r++) add(f + r); });
      for (var n = 1; n <= 60; n++) add(String(n));
      /* Texte des Coaches: feste Sätze + zusammengesetzte Zugbeschreibungen */
      (C.allLines ? C.allLines(persona, lc, 'Coach') : []).forEach(add);
      if (scope === 'full' && C.PERSONA_ORDER) C.PERSONA_ORDER.forEach(function (pid) { try { C.allLines(pid, lc, 'Coach').forEach(add); } catch (e) { } });
      if (scope === 'full') for (var n2 = 61; n2 <= 150; n2++) add(String(n2));
      if (scope === 'full' && D && D.bots) D.bots.forEach(function (b) { add(lc === 'en' ? (b.name_en || b.name) : b.name); add(lc === 'en' ? (b.bio_en || b.bio) : b.bio); });
      var cases = [{ piece: 'p', from: 'e2', to: 'e4' }, { piece: 'n', from: 'g1', to: 'f3' }, { piece: 'b', from: 'f1', to: 'c4' }, { piece: 'r', from: 'a1', to: 'd1' }, { piece: 'q', from: 'd1', to: 'h5' }, { piece: 'k', from: 'e1', to: 'f1' },
        { piece: 'p', from: 'a3', to: 'a4' }, { piece: 'n', from: 'c3', to: 'd5', captured: 'p' }, { piece: 'q', from: 'd1', to: 'd8', captured: 'q', check: true }, { piece: 'k', castle: 'k', from: 'e1', to: 'g1' }, { piece: 'p', from: 'e7', to: 'e8', promo: 'q' }];
      cases.forEach(function (mo) { for (var i = 0; i < 25; i++) { add(C.describeMove(mo, i % 2 ? 20 : 4)); } });
      /* Oberflächentexte der App */
      var dict = I && I.dict ? I.dict() : {};
      Object.keys(dict).forEach(function (k) { add(lc === 'en' ? dict[k] : k); });
      if (scope === 'full' && D) {
        D.openings.forEach(function (o) {
          add(lc === 'en' ? o.name_en : o.name); add(lc === 'en' ? o.idea_en : o.idea);
          o.lines.forEach(function (l) { add(lc === 'en' ? l.n_en : l.n); (l.moves || []).forEach(function (m) { add(lc === 'en' ? (m.ce || m.c) : m.c); }); });
        });
      }
    } finally { C.langOverride = old; }
    return order;
  }
  function count(slot) { return (cache[slot] || []).length; }
  function total() { var n = 0; for (var k in cache) n += cache[k].length; return n; }

  var V = { cfg: { mode: 'off' }, err: '', on: true, vol: 0.8, SLOTS: SLOTS, load: load, add: add, del: del, play: play, speak: speak, chunks: chunks, packLines: packLines, buildPack: buildPack, pack: pack, ttsCount: ttsCount, ttsClear: ttsClear, playClip: playClip, stop: stop, speakable: speakable, wordList: wordList, words: words, ttsCountWords: ttsCountWords, count: count, total: total, list: function (s) { return cache[s] || []; } };

  /* ---------- Oberfläche (Einstellungen → Coach) ---------- */
  V.card = function (hh, S, save, toggle) {
    h = hh;
    var card = h('div', { class: 'card voice-card' });
    var rec = null, recSlot = null;
    function render() {
      card.innerHTML = '';
      var en = G.I18N.get() === 'en';
      card.appendChild(h('h3', { text: 'Coach-Stimme' }));
      card.appendChild(h('p', { class: 'hint', text: 'Hier stellst du ein, wie der Coach spricht. Die Sprachausgabe liest alle Coach-Texte vor. Zusätzlich kannst du weiter unten eigene Clips für Opfer und andere Momente aufnehmen.' }));
      if (!window.indexedDB) card.appendChild(h('p', { class: 'err', text: 'Speichern ist in diesem Browser nicht möglich.' }));
      /* --- Sprachausgabe --- */
      var tc = S.coach.tts;
      card.appendChild(h('div', { class: 'vg-t', text: T('Sprachausgabe (liest alle Coach-Texte vor)') }));
      var seg = h('div', { class: 'segs' });
      [['off', 'Aus'], ['system', 'Windows-Stimme (offline)'], ['eleven', 'ElevenLabs (online, deine Stimme)']].forEach(function (m) {
        seg.appendChild(h('button', { class: 'seg' + (tc.mode === m[0] ? ' on' : ''), type: 'button', onclick: function () { tc.mode = m[0]; save(); render(); } }, m[1]));
      });
      card.appendChild(seg);
      if (tc.mode === 'system') {
        var sel = h('select', { class: 'txt' }), fill = function () {
          sel.innerHTML = ''; sel.appendChild(h('option', { value: '' }, T('Automatisch passend zur Coach-Sprache')));
          (window.speechSynthesis ? speechSynthesis.getVoices() : []).forEach(function (v) { var o = h('option', { value: v.name }, v.name + ' (' + v.lang + ')'); if (v.name === tc.sysVoice) o.selected = true; sel.appendChild(o); });
        };
        fill(); if (window.speechSynthesis) speechSynthesis.onvoiceschanged = fill;
        sel.addEventListener('change', function () { tc.sysVoice = sel.value; save(); });
        var rate = h('input', { type: 'range', min: 0.7, max: 1.4, step: 0.05, value: tc.rate || 1, class: 'range' });
        rate.addEventListener('input', function () { tc.rate = +rate.value; save(); });
        card.appendChild(h('div', { class: 'tts-f' }, [h('label', { text: 'Stimme' }), sel, h('label', { text: 'Tempo' }), rate,
          h('p', { class: 'hint', text: 'Windows bringt meist nur wenige Stimmen mit. Weitere installierst du unter Windows-Einstellungen → Zeit und Sprache → Sprachausgabe.' })]));
      }
      if (tc.mode === 'eleven') {
        var key = h('input', { class: 'txt', type: 'password', placeholder: 'API-Key (xi-api-key)', value: tc.key || '', autocomplete: 'off' });
        var vid = h('input', { class: 'txt', type: 'text', placeholder: 'Voice-ID deiner geklonten Stimme', value: tc.voiceId || '' });
        var mdl = h('select', { class: 'txt' }); [['eleven_multilingual_v2', 'Multilingual v2 (beste Qualität)'], ['eleven_turbo_v2_5', 'Turbo v2.5 (schneller, günstiger)']].forEach(function (m) { var o = h('option', { value: m[0] }, m[1]); if ((tc.model || 'eleven_multilingual_v2') === m[0]) o.selected = true; mdl.appendChild(o); });
        key.addEventListener('change', function () { tc.key = key.value.trim(); save(); }); vid.addEventListener('change', function () { tc.voiceId = vid.value.trim(); save(); }); mdl.addEventListener('change', function () { tc.model = mdl.value; save(); });
        var exs = h('select', { class: 'txt' }); [['calm', 'Ruhig und gleichmäßig'], ['natural', 'Natürlich (empfohlen)'], ['lively', 'Lebhaft und ausdrucksstark']].forEach(function (m) { var o = h('option', { value: m[0] }, m[1]); if ((tc.expr || 'natural') === m[0]) o.selected = true; exs.appendChild(o); });
        exs.addEventListener('change', function () { tc.expr = exs.value; save(); });
        card.appendChild(h('div', { class: 'tts-f' }, [h('label', { text: 'API-Key' }), key, h('label', { text: 'Voice-ID' }), vid, h('label', { text: 'Modell' }), mdl, h('label', { text: 'Ausdruck' }), exs,
          h('p', { class: 'hint', text: 'Einmal online erzeugte Sätze werden dauerhaft auf deinem Computer gespeichert und danach offline in deiner Stimme abgespielt. Texte, die noch nicht als Satz gespeichert sind, setzt die App offline aus gespeicherten Wörtern zusammen (Wortpaket). Fehlt ein Wort, liest die Windows-Stimme den Satz vor.' })]));
        var lc = G.Coach && G.Coach.lang ? G.Coach.lang() : 'de', lines = packLines(S.coach.persona, lc, S.coach.name), chars = lines.reduce(function (a, l) { return a + l.length; }, 0);
        var pname = G.Coach && G.Coach.PERSONAS[S.coach.persona] ? G.L(G.Coach.PERSONAS[S.coach.persona], 'label') : S.coach.persona;
        var stat = h('div', { class: 'pk-s', text: '' }), bar = h('div', { class: 'pk-bar' }, h('i')), msgEl = h('div', { class: 'err', text: '' });
        var refresh = function () { ttsCount(function (n) { stat.textContent = T('Gespeicherte Sätze: {n}', { n: n }); }); };
        refresh();
        var runBtn = h('button', { class: 'btn sm primary', type: 'button', onclick: function () {
          if (pack.run) return; msgEl.textContent = '';
          if (!tc.key || !tc.voiceId) { msgEl.textContent = T('API-Key oder Voice-ID fehlt.'); return; }
          runBtn.disabled = true; cancelBtn.hidden = false;
          buildPack(lines, function (i, n) { bar.firstChild.style.width = Math.round(i / n * 100) + '%'; stat.textContent = T('Erzeuge Satz {i} von {n} …', { i: i, n: n }); }, function (r) {
            runBtn.disabled = false; cancelBtn.hidden = true; refresh();
            msgEl.textContent = r.error ? T('Abgebrochen: {e}. Bereits erzeugt: {m}.', { e: r.error + (r.status === 401 ? ' (API-Key ungültig)' : r.status === 429 ? ' (Limit erreicht)' : r.status === 402 ? ' (Kontingent aufgebraucht)' : ''), m: r.made }) : r.stopped ? T('Gestoppt. Neu erzeugt: {m}.', { m: r.made }) : T('Fertig! Neu erzeugt: {m}, schon vorhanden: {s}.', { m: r.made, s: r.skipped });
          });
        } }, '⬇ Stimmpaket erzeugen');
        var cancelBtn = h('button', { class: 'btn sm ghost', type: 'button', hidden: true, onclick: function () { pack.cancel = true; } }, 'Stoppen');
        card.appendChild(h('div', { class: 'pack' }, [h('b', { text: T('Offline-Stimmpaket') }),
          h('p', { class: 'hint', text: T('Erzeugt alle festen Sätze des Stils „{p}“ ({l}) auf einmal: {n} Sätze, etwa {c} Zeichen. Das verbraucht Zeichen deines ElevenLabs-Kontos. Bereits gespeicherte Sätze werden übersprungen. Sätze mit Zügen oder Zahlen sind hier nicht dabei: Dafür gibt es unten das Wortpaket.', { p: pname, l: lc === 'en' ? 'English' : 'Deutsch', n: lines.length, c: chars }) }),
          h('div', { class: 'tts-t' }, [runBtn, cancelBtn, h('button', { class: 'btn sm ghost', type: 'button', onclick: function () { if (confirm(T('Alle gespeicherten Sätze löschen?'))) ttsClear(refresh); } }, 'Gespeicherte Sätze löschen')]),
          bar, stat, msgEl]));
        /* Wortpaket: einzelne Wörter, damit offline auch Züge, Zahlen und Namen in deiner Stimme gesprochen werden */
        var wScope = 'basic', wStat = h('div', { class: 'pk-s', text: '' }), wBar = h('div', { class: 'pk-bar' }, h('i')), wMsg = h('div', { class: 'err', text: '' }), wInfo = h('p', { class: 'hint', text: '' });
        var wList = [], wRefresh = function () { ttsCountWords(function (n) { wStat.textContent = T('Gespeicherte Wörter: {n}', { n: n }); }); };
        var wCalc = function () { wList = wordList(S.coach.persona, lc, wScope); var ch = wList.reduce(function (a, w) { return a + w.length; }, 0); wInfo.textContent = T('{n} Wörter, etwa {c} Zeichen. Bereits gespeicherte Wörter werden übersprungen. Offline setzt die App Sätze aus diesen Wörtern zusammen; das klingt etwas abgehackter als ein ganzer Satz.', { n: wList.length, c: ch }); };
        var wSel = h('select', { class: 'txt' }); [['basic', 'Basis: Züge, Zahlen, Meldungen, Oberfläche'], ['full', 'Alles: zusätzlich Eröffnungsnamen, Zugkommentare, alle Coaches und Bots']].forEach(function (m) { wSel.appendChild(h('option', { value: m[0] }, m[1])); });
        wSel.addEventListener('change', function () { wScope = wSel.value; wCalc(); });
        var wCancel = h('button', { class: 'btn sm ghost', type: 'button', hidden: true, onclick: function () { pack.cancel = true; } }, 'Stoppen');
        var wRun = h('button', { class: 'btn sm primary', type: 'button', onclick: function () {
          if (pack.run) return; wMsg.textContent = '';
          if (!tc.key || !tc.voiceId) { wMsg.textContent = T('API-Key oder Voice-ID fehlt.'); return; }
          wRun.disabled = true; wCancel.hidden = false;
          buildPack(wList, function (i, n) { wBar.firstChild.style.width = Math.round(i / n * 100) + '%'; wStat.textContent = T('Erzeuge Wort {i} von {n} …', { i: i, n: n }); }, function (r) {
            wRun.disabled = false; wCancel.hidden = true; wRefresh();
            wMsg.textContent = r.error ? T('Abgebrochen: {e}. Bereits erzeugt: {m}.', { e: r.error + (r.status === 401 ? ' (API-Key ungültig)' : r.status === 429 ? ' (Limit erreicht)' : r.status === 402 ? ' (Kontingent aufgebraucht)' : ''), m: r.made }) : r.stopped ? T('Gestoppt. Neu erzeugt: {m}.', { m: r.made }) : T('Fertig! Neu erzeugt: {m}, schon vorhanden: {s}.', { m: r.made, s: r.skipped });
          }, true);
        } }, '⬇ Wortpaket erzeugen');
        wCalc(); wRefresh();
        card.appendChild(h('div', { class: 'pack' }, [h('b', { text: T('Wortpaket (damit er alles sagen kann)') }),
          h('p', { class: 'hint', text: T('Texte mit Zügen, Zahlen oder Namen (zum Beispiel „Springer schlägt Läufer auf f3“) lassen sich nicht vorab als ganze Sätze erzeugen. Deshalb speichert die App die einzelnen Wörter in deiner Stimme und setzt die Sätze offline daraus zusammen.') }),
          wSel, wInfo, h('div', { class: 'tts-t' }, [wRun, wCancel]), wBar, wStat, wMsg]));
      }
      if (tc.mode === 'eleven') card.appendChild(toggle('Nie die Windows-Stimme verwenden (nur deine Stimme)', tc.noSys !== false, function (v) { tc.noSys = v; save(); }));
      if (tc.mode !== 'off') {
        var errEl = h('div', { class: 'err', text: '' });
        card.appendChild(h('div', { class: 'tts-t' }, [h('button', { class: 'btn sm', type: 'button', onclick: function () {
          V.err = ''; V.speak(G.I18N.get() === 'en' || (G.Coach.lang && G.Coach.lang() === 'en') ? 'He sacrificed the queen! This is the coach voice test.' : 'Das ist ein Test der Coach-Stimme. Er opfert die Dame!', true);
          setTimeout(function () { errEl.textContent = V.err || ''; }, 2500);
        } }, '▶ Stimme testen'), errEl]));
      }
      card.appendChild(h('div', { class: 'vg-t', text: T('Eigene Clips (Extra, z. B. für Opfer-Sätze)') }));
      card.appendChild(toggle('Eigene Clips verwenden', S.coach.voice !== false, function (v) { S.coach.voice = v; V.on = v; save(); }));
      card.appendChild(h('p', { class: 'hint', text: 'Nimm eigene Clips auf oder lade Audiodateien hoch. Sie haben Vorrang vor der Sprachausgabe und werden automatisch zum passenden Moment abgespielt.' }));
      SLOTS.forEach(function (g) {
        card.appendChild(h('div', { class: 'vg-t', text: en ? g.g_en : g.g }));
        g.items.forEach(function (it) {
          var slot = it[0], n = count(slot);
          var fi = h('input', { type: 'file', accept: 'audio/*', multiple: true, style: { display: 'none' } });
          fi.addEventListener('change', function () {
            var fl = Array.prototype.slice.call(fi.files || []), left = fl.length; if (!left) return;
            fl.forEach(function (f) {
              if (f.size > 8 * 1024 * 1024) { left--; return; }
              add(slot, f, f.name, function () { if (--left <= 0) render(); });
            });
            fi.value = '';
          });
          var isRec = recSlot === slot;
          var row = h('div', { class: 'v-row' }, [
            h('div', { class: 'v-l' }, [h('b', { text: en ? it[2] : it[1] }), h('small', { text: '„' + it[3] + '“' })]),
            h('span', { class: 'v-n' + (n ? ' has' : ''), text: n ? String(n) : '–' }),
            h('button', { class: 'btn sm' + (isRec ? ' danger' : ''), type: 'button', title: T('Aufnehmen'), onclick: function () { isRec ? stopRec() : startRec(slot); } }, isRec ? '⏹' : '⏺'),
            h('button', { class: 'btn sm', type: 'button', title: T('Datei hochladen'), onclick: function () { fi.click(); } }, '⬆'),
            h('button', { class: 'btn sm', type: 'button', title: T('Abspielen'), disabled: !n, onclick: function () { play([slot]); } }, '▶'),
            h('button', { class: 'btn sm ghost', type: 'button', title: T('Alle Clips löschen'), disabled: !n, onclick: function () {
              var l = (cache[slot] || []).slice(), k = l.length; l.forEach(function (c) { del(slot, c.id, function () { if (--k <= 0) render(); }); });
            } }, '🗑'), fi]);
          card.appendChild(row);
        });
      });
      card.appendChild(h('p', { class: 'hint', text: 'Mehrere Clips pro Situation sind möglich, dann wird zufällig einer gewählt. Fehlt ein Clip für eine Figur, sagt der Coach nur den Text.' }));
    }
    function startRec(slot) {
      if (!navigator.mediaDevices || !window.MediaRecorder) { alert(T('Aufnehmen wird hier nicht unterstützt. Lade stattdessen eine Datei hoch.')); return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
        var chunks = []; rec = new MediaRecorder(st); recSlot = slot;
        rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = function () {
          st.getTracks().forEach(function (t) { t.stop(); });
          var blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }); rec = null; var s = recSlot; recSlot = null;
          add(s, blob, 'Aufnahme', function () { render(); });
        };
        rec.start(); render();
      }).catch(function () { alert(T('Kein Zugriff auf das Mikrofon. Erlaube es im Browser oder lade eine Datei hoch.')); });
    }
    function stopRec() { if (rec && rec.state !== 'inactive') rec.stop(); }
    if (ready) render(); else { render(); load(render); }
    return card;
  };
  G.Voice = V;
})(typeof globalThis !== 'undefined' ? globalThis : self);
