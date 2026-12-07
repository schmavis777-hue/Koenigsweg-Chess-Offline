/* Erzeugt src/js/data_lichess.js aus der Lichess-Eröffnungsliste (CC0, github.com/lichess-org/chess-openings).
   Aufruf: node tools/gen_lichess.js <ordner-mit-a.tsv..e.tsv> */
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
let rows = [];
for (const f of 'abcde') fs.readFileSync(path.join(dir, f + '.tsv'), 'utf8').split('\n').slice(1).forEach(l => { const p = l.split('\t'); if (p.length >= 3) rows.push({ eco: p[0], name: p[1].trim(), pgn: p[2].trim() }); });
rows.forEach(r => { r.san = r.pgn.replace(/\d+\.(\.\.)?/g, ' ').trim().split(/\s+/); });
rows = rows.filter(r => r.san.length >= 3);

/* ---- Deutsch ---- */
const PH = [['Queen\'s Gambit Declined', 'Damengambit abgelehnt'], ['Queen\'s Gambit Accepted', 'Damengambit angenommen'], ['King\'s Gambit Accepted', 'Königsgambit angenommen'], ['King\'s Gambit Declined', 'Königsgambit abgelehnt'],
  ['Queen\'s Gambit', 'Damengambit'], ['King\'s Gambit', 'Königsgambit'], ['King\'s Indian Defense', 'Königsindische Verteidigung'], ['King\'s Indian Attack', 'Königsindischer Angriff'], ['Queen\'s Indian', 'Damenindisch'], ['King\'s Indian', 'Königsindisch'],
  ['Queen\'s Pawn Game', 'Damenbauernspiel'], ['King\'s Pawn Game', 'Königsbauernspiel'], ['Queen\'s Pawn', 'Damenbauern'], ['King\'s Pawn', 'Königsbauern'], ['Sicilian', 'Sizilianisch'], ['French', 'Französisch'], ['Spanish', 'Spanisch'], ['Italian Game', 'Italienische Partie'],
  ['Italian', 'Italienisch'], ['English', 'Englisch'], ['Dutch', 'Holländisch'], ['Scotch', 'Schottisch'], ['Russian', 'Russisch'], ['Vienna', 'Wiener'], ['Danish', 'Dänisch'], ['Scandinavian', 'Skandinavisch'], ['Slav Defense', 'Slawische Verteidigung'], ['Semi-Slav', 'Halbslawisch'],
  ['Nimzo-Indian', 'Nimzo-Indisch'], ['Indian Defense', 'Indische Verteidigung'], ['Indian', 'Indisch'], ['Four Knights Game', 'Vierspringerspiel'], ['Three Knights Game', 'Dreispringerspiel'], ['Two Knights Defense', 'Zweispringerspiel'], ['Four Knights', 'Vier Springer'], ['Three Knights', 'Drei Springer'], ['Two Knights', 'Zwei Springer'],
  ['Defense', 'Verteidigung'], ['Defence', 'Verteidigung'], ['Opening', 'Eröffnung'], ['Variation', 'Variante'], ['Attack', 'Angriff'], ['Game', 'Partie'], ['Accepted', 'angenommen'], ['Declined', 'abgelehnt'], ['Counter-Gambit', 'Gegengambit'], ['Countergambit', 'Gegengambit'], ['Counter', 'Gegen'],
  ['Main Line', 'Hauptvariante'], ['Exchange', 'Abtausch'], ['Advance', 'Vorstoß'], ['Fianchetto', 'Fianchetto'], ['Gambit', 'Gambit'], ['Knight', 'Springer'], ['Bishop\'s', 'Läufer-'], ['Bishop', 'Läufer'], ['Queen', 'Dame'], ['King', 'König'], ['Rook', 'Turm'], ['Pawn', 'Bauern'],
  ['Line', 'Linie'], ['Classical', 'Klassisch'], ['Modern', 'Modern'], ['Closed', 'Geschlossen'], ['Open', 'Offen'], ['Double', 'Doppel'], ['Improved', 'Verbesserte'], ['Normal', 'Normale'], ['Delayed', 'Verzögerte'], ['Symmetrical', 'Symmetrisch'], ['Reversed', 'Umgekehrt'],
  ['Accelerated', 'Beschleunigt'], ['Hyper-', 'Hyper-'], ['Sidelines', 'Nebenvarianten'], ['Other', 'Andere'], ['with', 'mit'], ['without', 'ohne'], ['and', 'und'], ['vs', 'gegen'], ['Pawn', 'Bauern'], ['Trap', 'Falle'], ['Sacrifice', 'Opfer'], ['Refused', 'abgelehnt']];
function de(s) {
  let o = s;
  PH.forEach(([a, b]) => { o = o.replace(new RegExp('(?<![A-Za-zÄÖÜäöüß])' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-zÄÖÜäöüß])', 'g'), b); });
  return o.replace(/(\S)\s+Verteidigung\b/g, '$1-Verteidigung').replace(/-Verteidigung-Verteidigung/g, '-Verteidigung').replace(/([A-Za-zÄÖÜäöüß]) Variante\b/g, '$1-Variante').replace(/([A-Za-zÄÖÜäöüß]) Angriff\b/g, '$1-Angriff');
}

/* ---- Familien bilden ---- */
const fam = {};
rows.forEach(r => { const p = r.name.split(':'); const f = p[0]; (fam[f] = fam[f] || []).push({ r, rest: p.slice(1).join(':').trim() }); });
const groups = []; // {key, items:[{r, label}], sub}
Object.keys(fam).forEach(f => {
  const items = fam[f];
  groups.push({ key: f, items: items.map(it => ({ r: it.r, label: it.rest })), sub: false });
  if (items.length > 40) {
    const sub = {}; items.forEach(it => { const k = it.rest ? it.rest.split(',')[0].trim() : ''; (sub[k] = sub[k] || []).push(it); });
    Object.keys(sub).filter(k => k && sub[k].length >= 6).forEach(k => groups.push({ key: f + ': ' + k, items: sub[k].map(it => ({ r: it.r, label: it.rest.split(',').slice(1).join(',').trim() })), sub: true }));
  }
});

/* ---- Seite ---- */
const BLACK = /(Defen[cs]e|Sicilian|French|Caro-Kann|Pirc|Modern|Scandinavian|Alekhine|Indian|Grünfeld|Benoni|Benko|Dutch|Slav|Budapest|Albin|Chigorin|Tarrasch|Philidor|Petrov|Owen|Nimzowitsch|St\. George|Czech|Hippopotamus|Elephant|Latvian|Englund|Pterodactyl|Rat|Portuguese|Declined|Accepted$|Hippo|Lemming|Kangaroo)/;
const WHITE_FORCE = /(Attack|Gambit Accepted|Gambit Declined|Gambit$|Game$|Opening$|System|London|Colle|Bird|Zukertort|Réti|Catalan|Trompowsky|Torre|Polish|Grob|Van Geet|Ware|Mieses|Saragossa|Hungarian|Anderssen|Durkin|Sodium)/;
function side(key) {
  if (/Queen's Gambit Accepted|Queen's Gambit Declined|King's Gambit|Blackmar|Danish Gambit|Bishop's Opening|Vienna Game|Scotch|Ruy Lopez|Italian Game|Four Knights|Three Knights|English Opening|Center Game|Evans|Smith|Wing Gambit|Alapin/.test(key)) return /Declined|Slav/.test(key) && /Queen's Gambit Declined/.test(key) ? 'b' : 'w';
  if (BLACK.test(key)) return 'b';
  return 'w';
}
/* Zuordnung zu den handgeschriebenen Eröffnungen (mit Kommentaren): Linien werden dort angehängt */
const MAP = { 'Italian Game': 'italienisch', 'Ruy Lopez': 'spanisch', 'Scotch Game': 'schottisch', 'Italian Game: Evans Gambit': 'evans', "King's Gambit Accepted": 'koenigsgambit', 'Vienna Game': 'wiener', 'London System': 'london', "Queen's Gambit Accepted": 'damengambit',
  'Catalan Opening': 'katalanisch', 'English Opening': 'englisch', "King's Indian Attack": 'kia', 'Sicilian Defense: Najdorf Variation': 'najdorf', 'Sicilian Defense: Dragon Variation': 'drache', 'French Defense': 'franzoesisch', 'Caro-Kann Defense': 'carokann',
  'Scandinavian Defense': 'skandinavisch', 'Pirc Defense': 'pirc', 'Alekhine Defense': 'alekhine', "King's Indian Defense": 'koenigsindisch', 'Nimzo-Indian Defense': 'nimzo', 'Slav Defense': 'slawisch', "Queen's Gambit Declined": 'dga', 'Dutch Defense': 'hollaendisch',
  'Philidor Defense': 'philidor', "Petrov's Defense": 'petrow', 'Modern Defense': 'modern', 'Bird Opening': 'bird', 'Réti Opening': 'reti', "Queen's Indian Defense": 'damenindisch', 'Bogo-Indian Defense': 'bogo', 'Four Knights Game': 'vierspringer_w', 'Ponziani Opening': 'ponziani',
  'Sicilian Defense: Scheveningen Variation': 'scheveningen', 'Sicilian Defense: Taimanov Variation': 'taimanov', 'Sicilian Defense: Kan Variation': 'kan', 'Sicilian Defense: Sveshnikov Variation': 'sweschnikow_b', 'Sicilian Defense: Alapin Variation': 'alapin_b',
  'Benoni Defense': 'benoni_b', 'Grünfeld Defense': 'gruenfeld_b', 'Semi-Slav Defense': 'meran_b', 'Trompowsky Attack': 'trompowsky', 'Veresov Opening': 'veresov', 'Colle System': 'colle', 'Blackmar-Diemer Gambit Accepted': 'blackmar', 'Larsen Opening': 'larsen', 'Benko Gambit': 'benko' };

function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); }
function mv(i) { return (i % 2 === 0 ? (i / 2 + 1) + '.' : (Math.floor(i / 2) + 1) + '…'); }
const out = [];
groups.forEach(g => {
  const names = {}; const lines = [];
  g.items.sort((a, b) => a.r.san.length - b.r.san.length);
  g.items.forEach(it => {
    let n = it.label || 'Hauptlinie'; const isMain = !it.label;
    const nameKey = n; names[nameKey] = (names[nameKey] || 0) + 1;
    if (names[nameKey] > 1 || false) n = n + ' – ' + mv(it.r.san.length - 1) + it.r.san[it.r.san.length - 1];
    lines.push([isMain ? 'Main line' : n, isMain ? 'Hauptvariante' : de(n), it.r.san.join(' '), it.r.eco]);
  });
  const ecos = g.items.map(i => i.r.eco).sort();
  const avg = g.items.reduce((a, i) => a + i.r.san.length, 0) / g.items.length;
  const key = g.key, cur = MAP[key];
  out.push({ id: 'lx_' + slug(key), en: key, de: de(key), eco: ecos[0], side: side(key), level: avg <= 7 ? 1 : avg <= 11 ? 2 : 3, cur: cur || null, sub: g.sub, lines, range: ecos[0] === ecos[ecos.length - 1] ? ecos[0] : ecos[0] + '–' + ecos[ecos.length - 1] });
});
const data = out.map(o => [o.id, o.en, o.de === o.en ? 0 : o.de, o.eco, o.side, o.level, o.cur, o.range, o.sub ? 1 : 0, o.lines.map(l => [l[0], l[1] === l[0] ? 0 : l[1], l[2]])]);
const js = `/* Königsweg – Eröffnungsdatenbank (automatisch erzeugt mit tools/gen_lichess.js).
   Quelle der Zugfolgen und Namen: lichess-org/chess-openings (CC0, gemeinfrei). Deutsche Namen automatisch übersetzt. */
(function (G) {
  'use strict';
  var D = G.DATA;
  var DB = ${JSON.stringify(data)};
  var byId = {}; D.openings.forEach(function (o) { byId[o.id] = o; });
  function pre(a, b) { if (a.length > b.length) return false; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
  DB.forEach(function (r) {
    var id = r[0], en = r[1], dn = r[2] || en, eco = r[3], sd = r[4], lv = r[5], cur = r[6], range = r[7], sub = r[8], L = r[9];
    var target = cur && byId[cur];
    if (target) {
      var have = target.lines.map(function (l) { return (l.m || '').replace(/\\{[^}]*\\}/g, '').trim().split(/\\s+/); });
      L.forEach(function (l) {
        var mm = l[2].split(' ');
        if (have.some(function (h) { return pre(mm, h); })) return;
        target.lines.push({ n: l[1] || l[0], n_en: l[0], m: l[2], db: 1 });
      });
      target.dbCount = (target.dbCount || 0) + L.length; return;
    }
    var o = { id: id, name: dn, name_en: en, eco: eco, side: sd, level: lv, db: true, sub: !!sub, more: true, plans: [],
      idea: 'Alle benannten Varianten dieser Eröffnung aus der offenen Datenbank (ECO ' + range + '). Spiele sie durch und erkenne die typischen Strukturen.',
      idea_en: 'All named variations of this opening from the open database (ECO ' + range + '). Play through them and learn the typical structures.',
      lines: L.map(function (l) { return { n: l[1] || l[0], n_en: l[0], m: l[2], db: 1 }; }) };
    D.openings.push(o); byId[id] = o;
  });
  D.openings.forEach(function (o) {
    o.lines.forEach(function (l) { if (!l.moves) l.moves = D.parseLine(l.m); });
    if (!o.eloHint) { o.eloHint = ['Anfänger', 'Fortgeschritten', 'Experte'][o.level - 1]; o.eloHint_en = ['Beginner', 'Intermediate', 'Expert'][o.level - 1]; }
  });
})(typeof globalThis !== 'undefined' ? globalThis : self);
`;
fs.writeFileSync(path.join(__dirname, '../src/js/data_lichess.js'), js);
console.log('Familien', out.length, 'davon an Kuratiertes angehängt', out.filter(o => o.cur).length, 'Linien', rows.length, 'Größe', (js.length / 1024) | 0, 'KB');
