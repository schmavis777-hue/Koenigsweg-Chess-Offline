/* Königsweg – Sprachen (Deutsch / English) */
(function (G) {
  'use strict';
  var LANG = 'de', EN = {}, OUT = {}, misses = {};
  function T(s, p) {
    if (s == null) return s;
    var r = s;
    if (LANG === 'en') {
      if (EN[s] != null) r = EN[s];
      else if (!OUT[s] && /[A-Za-zÄÖÜäöüß]{3}/.test(s)) misses[s] = 1;
    }
    if (p) r = r.replace(/\{(\w+)\}/g, function (m, k) { return p[k] != null ? p[k] : m; });
    return r;
  }
  /* lokalisiertes Feld: name / name_en */
  function L(o, k) { if (!o) return ''; return LANG === 'en' && o[k + '_en'] != null ? o[k + '_en'] : o[k]; }
  function pick2(de, en) { return LANG === 'en' ? en : de; }
  G.I18N = {
    T: T, L: L, p: pick2, misses: misses,
    known: function (x) { if (typeof x === 'string') OUT[x] = 1; else if (x && x.forEach) x.forEach(function (y) { OUT[y] = 1; }); else if (x && typeof x === 'object') for (var k in x) { var v = x[k]; if (v && v.forEach) v.forEach(function (y) { OUT[y] = 1; }); } },
    add: function (d) { for (var k in d) { EN[k] = d[k]; OUT[d[k]] = 1; } },
    get: function () { return LANG; }, dict: function () { return EN; },
    set: function (l) { LANG = l === 'en' ? 'en' : 'de'; if (typeof document !== 'undefined') document.documentElement.lang = LANG; }
  };
  G.T = T; G.L = L;
})(typeof globalThis !== 'undefined' ? globalThis : self);
