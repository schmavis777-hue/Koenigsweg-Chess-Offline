/* Königsweg – Hilfsfunktionen: Speicher, Sound, Engine-Worker, DOM */
(function (G) {
  'use strict';

  function h(tag, attrs, kids) {
    var e = document.createElement(tag), k;
    if (attrs) for (k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'text') e.textContent = G.T(v);
      else if (k === 'placeholder' || k === 'title' || k === 'aria-label') e.setAttribute(k, G.T(v));
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else if (k === 'style' && typeof v === 'object') for (var s in v) e.style[s] = v[s];
      else e.setAttribute(k, v === true ? '' : v);
    }
    if (kids != null) (Array.isArray(kids) ? kids : [kids]).forEach(function (c) {
      if (c == null || c === false) return;
      e.appendChild(typeof c === 'string' ? document.createTextNode(G.T(c)) : typeof c === 'number' ? document.createTextNode(c) : c);
    });
    return e;
  }

  /* Speicher mit Fallback */
  var mem = {};
  var Store = {
    get: function (k, d) {
      try { var v = localStorage.getItem('kw_' + k); if (v != null) return JSON.parse(v); } catch (e) { if (mem[k] != null) return mem[k]; }
      return mem[k] != null ? mem[k] : d;
    },
    set: function (k, v) {
      mem[k] = v;
      try { localStorage.setItem('kw_' + k, JSON.stringify(v)); } catch (e) { }
    }
  };

  /* Sound: synthetisiert, keine Dateien nötig */
  var ac = null;
  var Sound = {
    on: true, vol: 0.6,
    ctx: function () {
      if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = false; } }
      if (ac && ac.state === 'suspended') ac.resume();
      return ac;
    },
    tone: function (f0, f1, dur, type, gain, delay) {
      var c = this.ctx(); if (!c) return;
      var t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain * this.vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
    },
    noise: function (dur, gain, hp, delay) {
      var c = this.ctx(); if (!c) return;
      var t = c.currentTime + (delay || 0), n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      var s = c.createBufferSource(); s.buffer = b;
      var f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hp || 1800; f.Q.value = 0.8;
      var g = c.createGain(); g.gain.value = gain * this.vol;
      s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
    },
    play: function (k) {
      if (!this.on) return;
      switch (k) {
        case 'move': this.noise(0.07, 0.9, 900); this.tone(180, 90, 0.06, 'triangle', 0.5); break;
        case 'capture': this.noise(0.12, 1.3, 1400); this.tone(220, 70, 0.11, 'triangle', 0.7); break;
        case 'check': this.noise(0.08, 0.9, 1200); this.tone(660, 520, 0.18, 'sine', 0.35); break;
        case 'castle': this.noise(0.07, 0.8, 900); this.noise(0.07, 0.8, 900, 0.09); this.tone(180, 90, 0.06, 'triangle', 0.5); break;
        case 'start': this.tone(440, 440, 0.12, 'sine', 0.3); this.tone(660, 660, 0.18, 'sine', 0.3, 0.12); break;
        case 'end': this.tone(520, 520, 0.15, 'sine', 0.35); this.tone(390, 390, 0.15, 'sine', 0.35, 0.15); this.tone(260, 260, 0.3, 'sine', 0.35, 0.3); break;
        case 'win': this.tone(392, 392, 0.12, 'sine', 0.35); this.tone(523, 523, 0.12, 'sine', 0.35, 0.12); this.tone(659, 659, 0.3, 'sine', 0.35, 0.24); break;
        case 'low': this.tone(900, 900, 0.05, 'square', 0.12); break;
        case 'wrong': this.tone(200, 140, 0.25, 'sawtooth', 0.2); break;
        case 'right': this.tone(600, 800, 0.12, 'sine', 0.3); break;
      }
    }
  };

  /* Engine-Worker */
  var Eng = {
    ws: [], pend: [], seq: 1, src: null, n: 3,
    init: function () {
      var el = document.getElementById('worker-src');
      this.src = el ? el.textContent : null;
      this.url = null;
      if (this.src) { try { this.url = URL.createObjectURL(new Blob([this.src], { type: 'text/javascript' })); } catch (e) { } }
      var hc = (navigator.hardwareConcurrency || 4);
      this.n = Math.max(2, Math.min(4, hc - 1));
      for (var i = 0; i < this.n; i++) this.spawn(i);
    },
    spawn: function (i) {
      var self = this, w;
      try { w = new Worker(this.url); } catch (e) { w = null; }
      this.ws[i] = w; this.pend[i] = {};
      if (!w) return;
      w.onmessage = function (e) {
        var d = e.data, p = self.pend[i][d.id];
        if (!p) return;
        delete self.pend[i][d.id];
        if (d.type === 'error') p.reject(new Error(d.message)); else p.resolve(d);
      };
    },
    req: function (wi, payload) {
      var self = this, id = this.seq++;
      if (wi >= this.n) wi = this.n - 1;
      return new Promise(function (resolve, reject) {
        if (!self.ws[wi]) { reject(new Error('Kein Worker')); return; }
        self.pend[wi][id] = { resolve: resolve, reject: reject };
        payload.id = id;
        self.ws[wi].postMessage(payload);
      });
    },
    cancel: function (wi) {
      var p = this.pend[wi] || {}, k;
      if (this.ws[wi]) this.ws[wi].terminate();
      for (k in p) p[k].resolve(null);
      this.spawn(wi);
    },
    /* Analyse-Pool: verteilt Positionen auf Worker 1..n-1 */
    analyzeMany: function (jobs, onProgress, shouldStop) {
      var self = this, results = new Array(jobs.length), next = 0, done = 0;
      var workers = []; for (var i = 1; i < this.n; i++) workers.push(i);
      if (!workers.length) workers.push(0);
      return new Promise(function (resolve) {
        function pump(wi) {
          if (next >= jobs.length || (shouldStop && shouldStop())) { check(); return; }
          var idx = next++;
          self.req(wi, jobs[idx]).then(function (r) { results[idx] = r; }).catch(function () { results[idx] = null; }).then(function () {
            done++; if (onProgress) onProgress(done, jobs.length); pump(wi);
          });
        }
        var finished = 0;
        function check() { finished++; if (finished === workers.length) resolve(results); }
        workers.forEach(pump);
      });
    }
  };

  /* Zeit */
  function fmtClock(ms) {
    if (ms < 0) ms = 0;
    var t = Math.ceil(ms / 100) / 10;
    if (ms < 10000) return '0:' + (t < 10 ? '0' : '') + t.toFixed(1);
    var s = Math.floor(ms / 1000), m = Math.floor(s / 60);
    if (m >= 60) { var hh = Math.floor(m / 60); return hh + ':' + ('0' + (m % 60)).slice(-2) + ':' + ('0' + (s % 60)).slice(-2); }
    return m + ':' + ('0' + (s % 60)).slice(-2);
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  G.UI = { h: h, Store: Store, Sound: Sound, Eng: Eng, fmtClock: fmtClock, uid: uid };
})(window);
