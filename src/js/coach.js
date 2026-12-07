/* Königsweg – Coach-Logik: Zugbewertung, Genauigkeit, Persönlichkeiten */
(function (G) {
  'use strict';
  var C = G.Core, Chess = C.Chess, D = G.DATA;
  var MATE = 30000;

  var CLS = {
    brilliant: { key: 'brilliant', label: 'Brillant', label_en: 'Brilliant', sym: '!!', color: '#1cb7ab' },
    great: { key: 'great', label: 'Großartig', label_en: 'Great', sym: '!', color: '#5b8def' },
    best: { key: 'best', label: 'Bester Zug', label_en: 'Best move', sym: '★', color: '#7fb83f' },
    excellent: { key: 'excellent', label: 'Exzellent', label_en: 'Excellent', sym: '✓', color: '#8cc152' },
    good: { key: 'good', label: 'Gut', label_en: 'Good', sym: '✓', color: '#a7b88a' },
    book: { key: 'book', label: 'Buchzug', label_en: 'Book move', sym: '≡', color: '#b08d66' },
    inaccuracy: { key: 'inaccuracy', label: 'Ungenauigkeit', label_en: 'Inaccuracy', sym: '?!', color: '#f1b73a' },
    mistake: { key: 'mistake', label: 'Fehler', label_en: 'Mistake', sym: '?', color: '#ec8a3c' },
    miss: { key: 'miss', label: 'Verpasst', label_en: 'Miss', sym: '✕', color: '#e8695f' },
    blunder: { key: 'blunder', label: 'Patzer', label_en: 'Blunder', sym: '??', color: '#d63d3d' }
  };
  var ORDER = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'miss', 'blunder'];

  function winPct(cp) {
    if (cp > MATE - 300) return 100;
    if (cp < -MATE + 300) return 0;
    cp = Math.max(-1500, Math.min(1500, cp));
    return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
  }
  function moveAccuracy(loss) {
    var a = 103.1668 * Math.exp(-0.04354 * loss) - 3.1669;
    return Math.max(0, Math.min(100, a));
  }
  function fmtEval(cp, turnWhite) {
    /* cp aus Sicht des Zugrechts → Weiß-Sicht, als String */
    var w = turnWhite ? cp : -cp;
    if (Math.abs(w) > MATE - 300) { var n = Math.ceil((MATE - Math.abs(w)) / 2); return (w > 0 ? '+' : '-') + 'M' + n; }
    var v = (w / 100);
    return (v > 0 ? '+' : '') + v.toFixed(1);
  }
  function mateIn(cp) { return cp > MATE - 300 ? Math.max(1, Math.ceil((MATE - cp) / 2)) : cp < -MATE + 300 ? -Math.max(1, Math.ceil((MATE + cp) / 2)) : null; }

  /* Buch */
  var bookKeys = null;
  function key4(fen) { return fen.split(' ').slice(0, 4).join(' '); }
  function buildBook() {
    bookKeys = {};
    D.openings.forEach(function (o) {
      o.lines.forEach(function (l) {
        var p = new Chess();
        l.moves.forEach(function (mv) { var r = p.move(mv.san); if (r && !bookKeys[key4(r.fen)]) bookKeys[key4(r.fen)] = o; });
      });
    });
  }
  function bookName(fen) { if (!bookKeys) buildBook(); var o = bookKeys[key4(fen)]; return o ? (G.L ? G.L(o, 'name') : o.name) : null; }
  function resetBook() { bookKeys = null; }
  function bookMoves(sans) {
    /* Alle SANs, die laut Buch auf die gegebene Folge folgen */
    var out = {}, cnt = 0;
    D.openings.forEach(function (o) {
      o.lines.forEach(function (l) {
        if (l.moves.length <= sans.length) return;
        for (var i = 0; i < sans.length; i++) if (l.moves[i].san !== sans[i]) return;
        var nx = l.moves[sans.length].san; out[nx] = (out[nx] || 0) + 1; cnt++;
      });
    });
    return cnt ? out : null;
  }

  /* Namen / Sprache */
  var PNAME = {
    de: { p: 'Bauer', n: 'Springer', b: 'Läufer', r: 'Turm', q: 'Dame', k: 'König' },
    en: { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }
  };
  var PACC = {
    de: { p: 'den Bauern', n: 'den Springer', b: 'den Läufer', r: 'den Turm', q: 'die Dame', k: 'den König' },
    en: { p: 'the pawn', n: 'the knight', b: 'the bishop', r: 'the rook', q: 'the queen', k: 'the king' }
  };
  var PV = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  function lang() { return (G.Coach && G.Coach.langOverride) || (G.I18N ? G.I18N.get() : 'de'); }
  var PN = { get: function (k) { return PNAME[lang()][k]; } }, PA = { get: function (k) { return PACC[lang()][k]; } };
  function pn(k) { return PNAME[lang()][k]; }
  function pa(k) { return PACC[lang()][k]; }
  function cap1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  var lastVar = {};
  function vr(key, arr) { var i, n = 0; do { i = (Math.random() * arr.length) | 0; } while (arr.length > 1 && i === lastVar[key] && n++ < 8); lastVar[key] = i; return arr[i]; }
  function describeMove(mo, ply) {
    var en = lang() === 'en', s = [], P = pn(mo.piece), to = mo.to, early = (ply || 0) < 12;
    if (mo.castle) return en ? vr('cas', ['Castling: the king gets safe and the rook joins the game.', 'Castling tucks the king away and activates the rook.', 'The king castles to safety, and the rook comes into play.']) : vr('cas', ['Rochade: Der König ist in Sicherheit und der Turm kommt ins Spiel.', 'Mit der Rochade verschwindet der König hinter die Bauern und der Turm wird aktiv.', 'Der König rochiert in Sicherheit, der Turm kommt ins Spiel.']);
    if (mo.promo) s.push(en ? 'The pawn promotes to ' + (mo.promo === 'q' ? 'a queen' : 'a ' + pn(mo.promo)) : 'Der Bauer verwandelt sich in ' + (mo.promo === 'q' ? 'eine Dame' : 'einen ' + pn(mo.promo)));
    if (mo.captured) s.push(en ? vr('cap', [cap1(P) + ' takes ' + pa(mo.captured) + ' on ' + to, cap1(P) + ' captures ' + pa(mo.captured) + ' on ' + to, 'Capture: ' + P + ' takes on ' + to + ' and removes ' + pa(mo.captured)]) : vr('cap', [P + ' schlägt ' + pa(mo.captured) + ' auf ' + to, P + ' nimmt ' + pa(mo.captured) + ' auf ' + to, 'Es wird geschlagen: ' + P + ' holt sich ' + pa(mo.captured) + ' auf ' + to]));
    else if (mo.piece === 'p' && /^[de][45]$/.test(to) && early) s.push(en ? vr('cen', ['A central pawn: it claims space and opens lines for the pieces', 'The pawn grabs central space and frees the pieces', 'A pawn in the centre: space now, lines for the pieces next']) : vr('cen', ['Ein Zentrumsbauer: Er beansprucht Raum und öffnet Linien für die Figuren', 'Der Bauer nimmt Raum im Zentrum und befreit die Figuren', 'Ein Bauer ins Zentrum: erst Raum, dann Linien für die Figuren']));
    else if ((mo.piece === 'n' || mo.piece === 'b') && /[18]/.test(mo.from[1]) && (ply || 0) < 16) s.push(en ? vr('dev', ['The ' + P + ' develops to ' + to, 'Development: the ' + P + ' comes out to ' + to, 'The ' + P + ' joins the game on ' + to]) : vr('dev', [P + ' wird entwickelt und kommt nach ' + to, 'Entwicklung: ' + P + ' zieht nach ' + to, P + ' geht ins Spiel und steht nun auf ' + to]));
    else if (mo.piece === 'r') s.push(en ? vr('r', ['The rook moves to ' + to, 'The rook takes position on ' + to, 'The rook relocates to ' + to]) : vr('r', ['Der Turm zieht nach ' + to, 'Der Turm bezieht Stellung auf ' + to, 'Der Turm wechselt nach ' + to]));
    else if (mo.piece === 'q') s.push(en ? vr('q', ['The queen goes to ' + to, 'The queen relocates to ' + to, 'The queen steps out to ' + to]) : vr('q', ['Die Dame geht nach ' + to, 'Die Dame wechselt nach ' + to, 'Die Dame zieht nach ' + to]));
    else if (mo.piece === 'k') s.push(en ? vr('k', ['The king steps to ' + to, 'The king moves to ' + to]) : vr('k', ['Der König zieht nach ' + to, 'Der König geht nach ' + to]));
    else s.push(en ? vr('o', [cap1(P) + ' to ' + to, 'The ' + P + ' goes to ' + to, 'The ' + P + ' moves to ' + to]) : vr('o', [P + ' nach ' + to, P + ' zieht nach ' + to, P + ' geht nach ' + to]));
    var t = s.join('. ');
    if (mo.check) t += en ? ' – with check' : ' – mit Schach';
    return t + '.';
  }

  /* Persönlichkeiten --------------------------------------------- */
  var PERSONAS = {
    warm: { label: 'Ermutigend', label_en: 'Encouraging', desc: 'Freundlich, motivierend, betont Positives.', desc_en: 'Friendly and motivating, highlights the positive.' },
    streng: { label: 'Streng', label_en: 'Strict', desc: 'Direkt, fordernd, kein Schönreden.', desc_en: 'Direct and demanding, no sugar-coating.' },
    humor: { label: 'Humorvoll', label_en: 'Humorous', desc: 'Locker, mit Witz und Übertreibung.', desc_en: 'Relaxed, with jokes and exaggeration.' },
    sachlich: { label: 'Sachlich', label_en: 'Analytical', desc: 'Nüchtern und analytisch wie ein Lehrbuch.', desc_en: 'Sober and analytical like a textbook.' },
    speed: { label: 'Speed-Streamer', label_en: 'Speed Streamer', desc: 'Blitz-Streamer-Typ: selbstsicher, schnell, frech, aber fair.', desc_en: 'Blitz-streamer type: confident, fast, cheeky but fair.' },
    hype: { label: 'Hype-Kommentator', label_en: 'Hype Commentator', desc: 'Schach-YouTuber-Typ: laut, dramatisch, begeistert bei jedem Zug.', desc_en: 'Chess-YouTuber type: loud, dramatic, hyped about every move.' },
    dry: { label: 'Trockener Witzbold', label_en: 'Dry Wit', desc: 'Staubtrocken, ironisch, kluge Beobachtungen mit Understatement.', desc_en: 'Deadpan, ironic, clever observations with understatement.' }
  };
  var PERSONA_ORDER = ['warm', 'streng', 'humor', 'sachlich', 'speed', 'hype', 'dry'];

  /* Textbausteine je Persönlichkeit und Sprache.
     fb = Zugbewertung, übrige Schlüssel = Meldungen. {n} = Name, {k} = Anzahl */
  var TX = {
    warm: {
      de: {
        fb: {
          brilliant: ['Wow, das war brillant! Genau solche Ideen machen Schach schön.', 'Fantastisch! Du hast ein Opfer gefunden, das sich wirklich lohnt.'],
          great: ['Großartiger Zug! Das war hier der einzige gute.', 'Sehr stark gesehen, das hat die Stellung gerettet.'],
          best: ['Das ist der beste Zug. Weiter so!', 'Perfekt, genau das hätte auch die Engine gespielt.'],
          excellent: ['Exzellent! Fast so gut wie der beste Zug.', 'Sehr schön gespielt.'],
          good: ['Gut gespielt, solide Entscheidung.', 'Ein ordentlicher Zug, du bleibst im Spiel.'],
          book: ['Das ist ein bekannter Eröffnungszug. Du kennst deine Theorie!'],
          inaccuracy: ['Kleine Ungenauigkeit, aber nichts Schlimmes. Es gab etwas Besseres.', 'Fast! Hier war ein genauerer Zug möglich.'],
          mistake: ['Das war leider ein Fehler, aber das passiert. Lass uns sehen, was besser gewesen wäre.', 'Hmm, hier hast du etwas Wichtiges übersehen. Kein Problem, daraus lernst du.'],
          miss: ['Schade, hier lag eine Chance, die du liegen gelassen hast.', 'Da war mehr drin! Schau dir den besseren Zug an.'],
          blunder: ['Autsch, das war ein grober Patzer. Passiert den Besten! Möchtest du es nochmal versuchen?', 'Oh nein, hier ist etwas schiefgegangen. Atme durch, wir finden den besseren Zug.']
        },
        greet: 'Hallo! Ich bin {n}, dein Coach. Wir gehen das zusammen an.', start: 'Los geht’s! Ich bin gespannt auf deine Ideen.', win: 'Gewonnen! Das hast du toll gemacht.', lose: 'Verloren, aber das gehört dazu. Wir schauen uns die Partie an und werden stärker.', draw: 'Remis. Ein ordentliches Ergebnis!', hint: 'Hier ist mein Tipp:',
        ok: ['Richtig, genau das ist der Repertoirezug!', 'Sehr gut! Weiter so.', 'Perfekt gespielt.'], no: ['Das gehört leider nicht zu dieser Linie.', 'Fast, aber hier erwartet die Theorie etwas anderes.'],
        clean: 'Linie fehlerfrei gemeistert! Das war stark.', errs: 'Geschafft, aber mit {k} Fehlern. Beim nächsten Mal sitzt es.',
        s_hi: 'Hervorragende Partie!', s_mid: 'Solide Leistung mit ein paar Schwächen.', s_low: 'Hier steckt viel Lernpotenzial, und das ist gut so!'
      },
      en: {
        fb: {
          brilliant: ['Wow, that was brilliant! Ideas like this are what make chess beautiful.', 'Fantastic! You found a sacrifice that really pays off.'],
          great: ['Great move! That was the only good one here.', 'Very strong, that saved the position.'],
          best: ['That is the best move. Keep it up!', 'Perfect, the engine would have played exactly that.'],
          excellent: ['Excellent! Almost as good as the best move.', 'Beautifully played.'],
          good: ['Nicely played, a solid decision.', 'A decent move, you stay in the game.'],
          book: ['That is a well-known opening move. You know your theory!'],
          inaccuracy: ['A small inaccuracy, nothing serious. There was something better.', 'Close! A more precise move was available.'],
          mistake: ['That was a mistake, but it happens. Let us see what would have been better.', 'Hmm, you missed something important here. No problem, you learn from it.'],
          miss: ['Pity, there was a chance here that you let slip.', 'There was more in it! Take a look at the better move.'],
          blunder: ['Ouch, that was a big blunder. It happens to the best! Want to try again?', 'Oh no, something went wrong. Take a breath, we will find the better move.']
        },
        greet: 'Hi! I am {n}, your coach. We will tackle this together.', start: 'Here we go! I am curious about your ideas.', win: 'You won! You did great.', lose: 'Lost, but that is part of it. Let us look at the game and get stronger.', draw: 'A draw. A decent result!', hint: 'Here is my tip:',
        ok: ['Correct, that is exactly the repertoire move!', 'Very good! Keep going.', 'Perfectly played.'], no: ['That does not belong to this line, I am afraid.', 'Close, but the theory expects something else here.'],
        clean: 'Line mastered without a single error! That was strong.', errs: 'Done, but with {k} errors. Next time it will stick.',
        s_hi: 'An outstanding game!', s_mid: 'A solid performance with a few weak spots.', s_low: 'Lots of learning potential here, and that is a good thing!'
      }
    },
    streng: {
      de: {
        fb: {
          brilliant: ['Brillant. Daran gibt es nichts auszusetzen.', 'Das war überzeugend. Genau so wird gespielt.'],
          great: ['Richtig. Der einzige Zug, der hier funktioniert.', 'Gut erkannt. Das war nötig.'],
          best: ['Korrekt. Beste Wahl.', 'Das ist der Computerzug. Gut.'],
          excellent: ['Sehr gut, aber prüfe immer, ob es noch genauer geht.', 'Fast optimal.'],
          good: ['Akzeptabel. Mehr nicht.', 'In Ordnung, aber du kannst mehr.'],
          book: ['Theorie. Das erwarte ich von dir.'],
          inaccuracy: ['Ungenau. Du hast nicht genug gerechnet.', 'Das war nicht präzise genug.'],
          mistake: ['Ein Fehler. Rechne beim nächsten Mal jede Antwort des Gegners durch.', 'Nein. Das gibt deinem Gegner Chancen.'],
          miss: ['Verpasst. Du hast die Taktik nicht gesehen.', 'Das war deine Chance. Du hast sie vertan.'],
          blunder: ['Ein Patzer. Prüfe vor jedem Zug, ob deine Figuren gedeckt sind.', 'Unnötig. Das darf dir nicht passieren.']
        },
        greet: 'Ich bin {n}. Wir arbeiten konzentriert.', start: 'Konzentration. Es geht los.', win: 'Sieg. Aber analysiere trotzdem deine Ungenauigkeiten.', lose: 'Verloren. Analyse, dann Wiederholung.', draw: 'Remis. Du hättest mehr herausholen können.', hint: 'Ich sage es nur einmal:',
        ok: ['Korrekt.', 'Richtig. Weiter.', 'So ist es in der Theorie.'], no: ['Falsch. Das ist nicht die Theorie.', 'Nein. Wiederhole die Linie.'],
        clean: 'Fehlerfrei. Weiter zur nächsten Linie.', errs: '{k} Fehler. Wiederhole die Linie.',
        s_hi: 'Sehr sauber gespielt.', s_mid: 'Ordentlich, aber nicht fehlerfrei.', s_low: 'Zu viele Ungenauigkeiten.'
      },
      en: {
        fb: {
          brilliant: ['Brilliant. Nothing to criticise here.', 'That was convincing. That is how it is played.'],
          great: ['Correct. The only move that works here.', 'Well spotted. That was necessary.'],
          best: ['Correct. Best choice.', 'That is the engine move. Good.'],
          excellent: ['Very good, but always check whether it can be even more precise.', 'Almost optimal.'],
          good: ['Acceptable. Nothing more.', 'Fine, but you can do better.'],
          book: ['Theory. I expect that from you.'],
          inaccuracy: ['Inaccurate. You did not calculate enough.', 'That was not precise enough.'],
          mistake: ['A mistake. Next time calculate every reply of your opponent.', 'No. That gives your opponent chances.'],
          miss: ['Missed. You did not see the tactic.', 'That was your chance. You wasted it.'],
          blunder: ['A blunder. Before every move, check whether your pieces are protected.', 'Unnecessary. That must not happen to you.']
        },
        greet: 'I am {n}. We work with focus.', start: 'Focus. We begin.', win: 'Victory. Still, analyse your inaccuracies.', lose: 'Lost. Analysis first, then repetition.', draw: 'A draw. You could have squeezed out more.', hint: 'I will say it only once:',
        ok: ['Correct.', 'Right. Move on.', 'That is the theory.'], no: ['Wrong. That is not the theory.', 'No. Repeat the line.'],
        clean: 'Flawless. On to the next line.', errs: '{k} errors. Repeat the line.',
        s_hi: 'Very clean play.', s_mid: 'Decent, but not flawless.', s_low: 'Too many inaccuracies.'
      }
    },
    humor: {
      de: {
        fb: {
          brilliant: ['Brillant! Selbst mein Rechner hat kurz applaudiert.', 'Du hast ein Opfer gebracht, und es war genial. Respekt!'],
          great: ['Großartig! Da hat jemand heute Kaffee getrunken.', 'Einziger Zug, und du hast ihn gefunden. Zauberhaft.'],
          best: ['Der beste Zug! Hast du heimlich die Engine befragt?', 'Volltreffer, genau so!'],
          excellent: ['Exzellent! Fast ein Meisterzug.', 'Chef-Zug, fast perfekt.'],
          good: ['Netter Zug, nichts zu meckern.', 'Solide wie ein guter Sonntagsbraten.'],
          book: ['Buchzug! Du hast gelernt, ich bin stolz.'],
          inaccuracy: ['Kleine Delle im Lack. Kann passieren.', 'Naja, es geht besser. Der Läufer hätte sich gefreut.'],
          mistake: ['Hoppla, da ist dir ein Fehler reingerutscht.', 'Das war nicht dein bester Moment. Wir tun so, als wäre nichts.'],
          miss: ['Da lag Gold auf dem Boden und du bist drübergelaufen!', 'Die Chance hat gewunken und du hast höflich nicht zurückgewunken.'],
          blunder: ['Uff! Das war ein Geschenk an den Gegner. Mit Schleife.', 'Autsch! Das hat selbst meine Engine nicht kommen sehen.']
        },
        greet: '{n} hier! Ich beiße nicht, nur meine Bauern.', start: 'Auf die Bretter, fertig, los!', win: 'Du hast gewonnen! Ich verlange eine Revanche und Kekse.', lose: 'Verloren, aber hey, die Figuren waren schön.', draw: 'Remis! Wie ein unentschiedenes Pizza-Topping.', hint: 'Psst, hier ein Tipp:',
        ok: ['Treffer! Du kennst deinen Kram.', 'Jawoll, wie aus dem Lehrbuch!', 'Sitzt, wackelt und hat Luft.'], no: ['Hoppla, das steht in keinem Buch, das ich kenne.', 'Kreativ, aber leider nicht im Repertoire.'],
        clean: 'Fehlerfrei! Selbst die Bauern applaudieren.', errs: 'Geschafft, nach {k} Ausrutschern. Charakterstark!',
        s_hi: 'Das war fast Engine-Niveau!', s_mid: 'Ganz ordentlich, ein paar Bauern haben geweint.', s_low: 'Das war… eine Reise.'
      },
      en: {
        fb: {
          brilliant: ['Brilliant! Even my computer applauded for a second.', 'You sacrificed something and it was genius. Respect!'],
          great: ['Great! Somebody had coffee today.', 'The only move, and you found it. Magical.'],
          best: ['The best move! Did you secretly ask the engine?', 'Bullseye, exactly like that!'],
          excellent: ['Excellent! Almost a masterpiece.', 'Chef’s kiss, almost perfect.'],
          good: ['Nice move, nothing to complain about.', 'Solid like a good Sunday roast.'],
          book: ['Book move! You studied, I am proud.'],
          inaccuracy: ['A small dent in the paint. Happens.', 'Well, it can be better. The bishop would have been happier.'],
          mistake: ['Oops, a mistake slipped in there.', 'Not your finest moment. We will pretend nothing happened.'],
          miss: ['There was gold on the floor and you walked right over it!', 'The chance waved at you and you politely did not wave back.'],
          blunder: ['Yikes! That was a gift to your opponent. With a bow on top.', 'Ouch! Even my engine did not see that coming.']
        },
        greet: '{n} here! I do not bite, only my pawns do.', start: 'Boards ready, steady, go!', win: 'You won! I demand a rematch and cookies.', lose: 'Lost, but hey, the pieces looked lovely.', draw: 'A draw! Like an undecided pizza topping.', hint: 'Psst, here is a tip:',
        ok: ['Bullseye! You know your stuff.', 'Yes, straight out of the textbook!', 'Fits like a glove.'], no: ['Oops, that is in no book I know.', 'Creative, but sadly not in the repertoire.'],
        clean: 'Flawless! Even the pawns applaud.', errs: 'Done, after {k} slip-ups. Character-building!',
        s_hi: 'That was almost engine level!', s_mid: 'Pretty decent, a few pawns cried.', s_low: 'That was… a journey.'
      }
    },
    sachlich: {
      de: {
        fb: {
          brilliant: ['Brillanter Zug. Materialopfer mit nachhaltiger Kompensation.', 'Brillant: Das Opfer verbessert die Stellung objektiv.'],
          great: ['Großartiger Zug. Hier gab es nur eine gute Fortsetzung.', 'Kritischer Moment korrekt gelöst.'],
          best: ['Bester Zug laut Engine.', 'Optimale Fortsetzung.'],
          excellent: ['Exzellenter Zug. Der Bewertungsverlust ist minimal.', 'Nahezu optimal.'],
          good: ['Guter Zug. Die Bewertung bleibt stabil.', 'Spielbar, kleiner Verlust gegenüber dem besten Zug.'],
          book: ['Buchzug. Das ist bekannte Theorie.'],
          inaccuracy: ['Ungenauigkeit. Die Bewertung verschlechtert sich leicht.', 'Es gab eine genauere Fortsetzung.'],
          mistake: ['Fehler. Die Bewertung verschlechtert sich deutlich.', 'Fehler: Ein wichtiger Faktor wurde übersehen.'],
          miss: ['Verpasste Gelegenheit. Der beste Zug hätte den Vorteil gesichert.', 'Eine taktische Möglichkeit wurde nicht genutzt.'],
          blunder: ['Patzer. Die Stellung kippt spürbar.', 'Grober Fehler mit entscheidendem Bewertungsverlust.']
        },
        greet: 'Ich bin {n}. Ich bewerte jede Stellung objektiv.', start: 'Partie beginnt.', win: 'Partie gewonnen.', lose: 'Partie verloren. Die Analyse zeigt die entscheidenden Momente.', draw: 'Remis.', hint: 'Empfehlung:',
        ok: ['Korrekt. Das ist der Repertoirezug.', 'Zug bestätigt.', 'Entspricht der Theorie.'], no: ['Abweichung vom Repertoire.', 'Das ist nicht der gesuchte Zug.'],
        clean: 'Linie fehlerfrei absolviert.', errs: 'Linie beendet mit {k} Fehlern.',
        s_hi: 'Sehr hohe Genauigkeit.', s_mid: 'Solide Genauigkeit mit einzelnen Fehlern.', s_low: 'Niedrige Genauigkeit, mehrere Verluste.'
      },
      en: {
        fb: {
          brilliant: ['Brilliant move. A material sacrifice with lasting compensation.', 'Brilliant: the sacrifice objectively improves the position.'],
          great: ['Great move. There was only one good continuation here.', 'Critical moment solved correctly.'],
          best: ['Best move according to the engine.', 'Optimal continuation.'],
          excellent: ['Excellent move. The evaluation loss is minimal.', 'Nearly optimal.'],
          good: ['Good move. The evaluation stays stable.', 'Playable, a small loss compared to the best move.'],
          book: ['Book move. This is known theory.'],
          inaccuracy: ['Inaccuracy. The evaluation worsens slightly.', 'A more precise continuation existed.'],
          mistake: ['Mistake. The evaluation worsens clearly.', 'Mistake: an important factor was overlooked.'],
          miss: ['Missed opportunity. The best move would have secured the advantage.', 'A tactical possibility was not used.'],
          blunder: ['Blunder. The position tips noticeably.', 'Serious error with a decisive evaluation loss.']
        },
        greet: 'I am {n}. I evaluate every position objectively.', start: 'Game begins.', win: 'Game won.', lose: 'Game lost. The analysis shows the decisive moments.', draw: 'Draw.', hint: 'Recommendation:',
        ok: ['Correct. That is the repertoire move.', 'Move confirmed.', 'Matches the theory.'], no: ['Deviation from the repertoire.', 'That is not the move we are looking for.'],
        clean: 'Line completed without errors.', errs: 'Line finished with {k} errors.',
        s_hi: 'Very high accuracy.', s_mid: 'Solid accuracy with isolated errors.', s_low: 'Low accuracy, several losses.'
      }
    },
    speed: {
      de: {
        fb: {
          brilliant: ['BOOM! Das ist ein Highlight-Clip. Selbst im Bullet ein Traumzug!', 'Du hast gerade ein Stück verschenkt und gewonnen. Das ist Stil.'],
          great: ['Sauber! Einziger Zug und du hast ihn einfach gezockt.', 'Ja! Genau das, nur Nerven aus Stahl finden das.'],
          best: ['Easy. Genau der Zug.', 'Perfekt. Weiter im Tempo, nicht nachdenken!'],
          excellent: ['Fast perfekt. Nächster Zug, die Uhr tickt!', 'Sehr nah dran. Weiter!'],
          good: ['Passt. Nicht spektakulär, aber du lebst.', 'Okay-Zug. Im Blitz reicht das oft.'],
          book: ['Buch, zack, weiter. Eröffnung abgehakt.'],
          inaccuracy: ['Hmm, zu schnell gezogen? Da war was Besseres drin.', 'Leichte Delle. Nicht so tragisch, aber merk dir das.'],
          mistake: ['Au, das war Tempo ohne Kopf. Fehler.', 'Das war ein Fehler. Schau öfter nach Gegenzügen, bevor du klickst.'],
          miss: ['Da lag der Gewinn auf dem Brett und du bist vorbeigerauscht.', 'Verpasst! Genau da musste man zuschlagen.'],
          blunder: ['Das war ein Misclick-Level-Patzer. Passiert im Blitz, tut aber weh.', 'Ohne Witz, das war ein Geschenk. Check immer, was hängt!']
        },
        greet: 'Yo, {n} hier. Lass uns ein paar Partien zocken.', start: 'Uhr läuft, Brett steht. Los!', win: 'GG! Das war stark. Revanche?', lose: 'Verloren, aber GG. Nächste Partie, gleiches Tempo.', draw: 'Remis. Okay, nächste.', hint: 'Schneller Tipp:',
        ok: ['Sitzt!', 'Easy, genau der Zug.', 'Sauber, weiter!'], no: ['Nope, das war es nicht.', 'Falscher Zug. Nochmal, schneller!'],
        clean: 'Sauber durchgezockt. Null Fehler, so geht das!', errs: 'Durch, aber {k} Fehler. Nochmal, dann sitzt es.',
        s_hi: 'Das war quasi ein Highlight-Reel.', s_mid: 'Ordentlich gezockt, ein paar Ausrutscher.', s_low: 'Da war viel Chaos drin. Aber Chaos ist lernbar.'
      },
      en: {
        fb: {
          brilliant: ['BOOM! That is a highlight clip. A dream move even in bullet!', 'You just gave away a piece and won. That is style.'],
          great: ['Clean! The only move and you just played it.', 'Yes! Only nerves of steel find that.'],
          best: ['Easy. Exactly that move.', 'Perfect. Keep the tempo, do not overthink!'],
          excellent: ['Almost perfect. Next move, the clock is ticking!', 'Very close. Keep going!'],
          good: ['Fine. Not spectacular, but you are alive.', 'An okay move. In blitz that is often enough.'],
          book: ['Book, bam, next. Opening done.'],
          inaccuracy: ['Hmm, moved too fast? There was something better.', 'A small dent. Not tragic, but remember it.'],
          mistake: ['Ouch, that was speed without brain. Mistake.', 'That was a mistake. Check the replies more often before you click.'],
          miss: ['The win was on the board and you rushed right past it.', 'Missed! That was exactly where you had to strike.'],
          blunder: ['That was a misclick-level blunder. Happens in blitz, but it hurts.', 'No joke, that was a gift. Always check what is hanging!']
        },
        greet: 'Yo, {n} here. Let us play a few games.', start: 'Clock is running, board is set. Go!', win: 'GG! That was strong. Rematch?', lose: 'Lost, but GG. Next game, same tempo.', draw: 'A draw. Okay, next one.', hint: 'Quick tip:',
        ok: ['Nailed it!', 'Easy, exactly the move.', 'Clean, keep going!'], no: ['Nope, that was not it.', 'Wrong move. Again, faster!'],
        clean: 'Smooth run. Zero errors, that is how it is done!', errs: 'Through, but {k} errors. Again and it will stick.',
        s_hi: 'That was basically a highlight reel.', s_mid: 'Decent play, a few slips.', s_low: 'A lot of chaos in there. But chaos is learnable.'
      }
    },
    hype: {
      de: {
        fb: {
          brilliant: ['WAS?! Ein Brillanter! Das ist einfach absurd gut!', 'Moment, hast du das wirklich gespielt?! Das ist ein Meisterwerk!'],
          great: ['Oh, das ist stark! Der einzige Zug, und du findest ihn!', 'Das ist der Zug, den man finden muss, und du hast ihn gefunden!'],
          best: ['Ja! Genau das! So spielt man das!', 'Perfekt, perfekt! Das ist der beste Zug!'],
          excellent: ['Sehr schön, sehr schön! Fast das Beste.', 'Ooh, das ist richtig gut gespielt!'],
          good: ['Okay, okay, solider Zug. Wir bleiben im Spiel.', 'Das ist ein vernünftiger Zug, nichts Wildes.'],
          book: ['Theorie! Dieser Zug steht in jedem Buch. Weiter!'],
          inaccuracy: ['Hmm, nicht ganz. Das war nicht der präziseste Zug, Freunde.', 'Das ist ein bisschen ungenau. Es geht besser!'],
          mistake: ['Oh nein, oh nein. Das ist ein Fehler. Der Gegner freut sich!', 'Autsch! Das war nicht gut. Jetzt wird es kompliziert.'],
          miss: ['Wie hast du das übersehen?! Da war ein Gewinn!', 'Nein, nein, nein! Da gab es eine Taktik und du hast sie verpasst!'],
          blunder: ['WAS HAST DU GETAN?! Das ist ein Patzer! Meine Güte!', 'Das ist ein riesiger Patzer! Ich kann es kaum ansehen!']
        },
        greet: 'Hallo allerseits, ich bin {n}! Heute wird es spannend!', start: 'Und los geht es! Das wird eine Partie!', win: 'DU HAST GEWONNEN! Was für eine Partie! Ich bin begeistert!', lose: 'Oh, verloren. Aber was für ein Kampf! Das schauen wir uns an.', draw: 'Remis! Das war ein harter Kampf auf beiden Seiten!', hint: 'Okay, schau mal her:',
        ok: ['Ja! Genau das ist der Zug!', 'Perfekt, du kennst es!', 'Was für ein Zug, genau richtig!'], no: ['Oh nein, das ist nicht der Repertoirezug!', 'Hmm, nein, das ist nicht die Linie!'],
        clean: 'FEHLERFREI! Das war sauber, das war perfekt!', errs: 'Geschafft, aber {k} Fehler! Wir machen das nochmal!',
        s_hi: 'Das war eine unglaubliche Partie!', s_mid: 'Solide Partie mit ein paar dramatischen Momenten!', s_low: 'Das war wild! Viel Drama, viel zu lernen!'
      },
      en: {
        fb: {
          brilliant: ['WHAT?! A brilliant move! That is absurdly good!', 'Wait, did you really play that?! That is a masterpiece!'],
          great: ['Oh, that is strong! The only move, and you find it!', 'That is the move you have to find, and you found it!'],
          best: ['Yes! Exactly that! That is how you play it!', 'Perfect, perfect! That is the best move!'],
          excellent: ['Very nice, very nice! Almost the best.', 'Ooh, that is really well played!'],
          good: ['Okay, okay, solid move. We stay in the game.', 'That is a reasonable move, nothing wild.'],
          book: ['Theory! This move is in every book. Moving on!'],
          inaccuracy: ['Hmm, not quite. That was not the most precise move, folks.', 'That is a little inaccurate. It can be better!'],
          mistake: ['Oh no, oh no. That is a mistake. Your opponent is happy!', 'Ouch! That was not good. Now it gets complicated.'],
          miss: ['How did you miss that?! There was a win!', 'No, no, no! There was a tactic and you missed it!'],
          blunder: ['WHAT HAVE YOU DONE?! That is a blunder! My goodness!', 'That is a huge blunder! I can hardly look!']
        },
        greet: 'Hello everyone, I am {n}! Today is going to be exciting!', start: 'And here we go! This is going to be a game!', win: 'YOU WON! What a game! I am thrilled!', lose: 'Oh, lost. But what a fight! Let us review it.', draw: 'A draw! A hard fight on both sides!', hint: 'Okay, look at this:',
        ok: ['Yes! That is exactly the move!', 'Perfect, you know it!', 'What a move, spot on!'], no: ['Oh no, that is not the repertoire move!', 'Hmm, no, that is not the line!'],
        clean: 'FLAWLESS! That was clean, that was perfect!', errs: 'Done, but {k} errors! We are doing this again!',
        s_hi: 'That was an incredible game!', s_mid: 'A solid game with a few dramatic moments!', s_low: 'That was wild! A lot of drama, a lot to learn!'
      }
    },
    dry: {
      de: {
        fb: {
          brilliant: ['Brillant. Ich bin erstaunt, und ich bin schwer zu beeindrucken.', 'Ein Opfer, das funktioniert. Die Engine ist sprachlos, und die hat selten Gefühle.'],
          great: ['Gut gefunden. Ich nehme meine Skepsis zurück. Fürs Erste.', 'Einziger Zug. Gefunden. Beachtlich.'],
          best: ['Der beste Zug. Das wirkt fast geplant.', 'Korrekt. Ein seltener, schöner Moment.'],
          excellent: ['Exzellent. Fast zu gut, um wahr zu sein.', 'Sehr gut. Ich habe nichts zu meckern, und das ist selten.'],
          good: ['Ein Zug. Er ist gut. Mehr gibt es dazu nicht zu sagen.', 'Akzeptabel. Niemand wird ein Lied darüber schreiben.'],
          book: ['Buchzug. Jemand hat Hausaufgaben gemacht.'],
          inaccuracy: ['Ungenau. Nichts, was die Welt zum Einsturz bringt, aber die Bauern haben es bemerkt.', 'Es gab besser. Es gibt fast immer besser.'],
          mistake: ['Ein Fehler. Die Engine seufzt leise.', 'Das war mutig. Und damit meine ich: falsch.'],
          miss: ['Der Gewinn wartete höflich. Du bist an ihm vorbeigegangen.', 'Eine Taktik lag da. Sie fühlt sich jetzt etwas ignoriert.'],
          blunder: ['Ein Patzer. Ich würde sagen, das war ein Test, wenn ich lügen wollte.', 'Das war ein Geschenk. Der Gegner bedankt sich bestimmt.']
        },
        greet: '{n}. Ich kommentiere. Gelegentlich mit Verlusten an Zuversicht.', start: 'Die Partie beginnt. Was kann schon schiefgehen?', win: 'Gewonnen. Ich bin überrascht und gleichzeitig nicht.', lose: 'Verloren. Das Schöne: Es kann nur besser werden.', draw: 'Remis. Der Kompromiss unter den Ergebnissen.', hint: 'Falls es hilft:',
        ok: ['Korrekt. Wie erfreulich.', 'Richtig. Ich bin ein wenig beeindruckt.', 'Das ist der Zug. Die Theorie nickt.'], no: ['Nein. Aber ich bewundere den Versuch.', 'Falsch. Das Repertoire schaut dich enttäuscht an.'],
        clean: 'Fehlerfrei. Das passiert selten und verdient Respekt.', errs: 'Geschafft, mit {k} Fehlern. Man muss ja noch Luft nach oben haben.',
        s_hi: 'Eine saubere Partie. Fast verdächtig.', s_mid: 'Ordentlich, mit einem Hauch Chaos.', s_low: 'Eine… interessante Partie. Das Wort ist neutral gemeint.'
      },
      en: {
        fb: {
          brilliant: ['Brilliant. I am astonished, and I am hard to impress.', 'A sacrifice that works. The engine is speechless, and it rarely has feelings.'],
          great: ['Well found. I take back my scepticism. For now.', 'The only move. Found. Remarkable.'],
          best: ['The best move. It almost looks planned.', 'Correct. A rare, beautiful moment.'],
          excellent: ['Excellent. Almost too good to be true.', 'Very good. I have nothing to complain about, which is rare.'],
          good: ['A move. It is good. There is not much more to say.', 'Acceptable. Nobody will write a song about it.'],
          book: ['Book move. Somebody did their homework.'],
          inaccuracy: ['Inaccurate. Nothing that will collapse the world, but the pawns noticed.', 'There was better. There almost always is.'],
          mistake: ['A mistake. The engine sighs quietly.', 'That was bold. And by that I mean: wrong.'],
          miss: ['The win waited politely. You walked past it.', 'A tactic was lying there. It feels slightly ignored.'],
          blunder: ['A blunder. I would call it a test if I wanted to lie.', 'That was a gift. Your opponent will surely send a thank-you card.']
        },
        greet: '{n}. I comment. Occasionally at the cost of confidence.', start: 'The game begins. What could possibly go wrong?', win: 'Won. I am surprised and not surprised at the same time.', lose: 'Lost. The nice thing: it can only get better.', draw: 'A draw. The compromise among results.', hint: 'In case it helps:',
        ok: ['Correct. How pleasant.', 'Right. I am mildly impressed.', 'That is the move. Theory nods.'], no: ['No. But I admire the attempt.', 'Wrong. The repertoire looks at you, disappointed.'],
        clean: 'Flawless. That is rare and deserves respect.', errs: 'Done, with {k} errors. One needs room for improvement, after all.',
        s_hi: 'A clean game. Almost suspicious.', s_mid: 'Decent, with a hint of chaos.', s_low: 'An… interesting game. The word is meant neutrally.'
      }
    }
  };

  function pickRand(a) { return Array.isArray(a) ? a[(Math.random() * a.length) | 0] : a; }
  function tx(persona) { var p = TX[persona] || TX.warm; return p[lang()] || p.de; }
  function feedback(persona, cls) { var f = tx(persona).fb; return pickRand(f[cls] || f.good); }
  /* Meldung: greet, start, win, lose, draw, hint, ok, no, clean, errs */
  function msg(persona, key, name, k) {
    var t = pickRand(tx(persona)[key] || '');
    return t.replace('{n}', name || 'Coach').replace('{k}', k != null ? k : '');
  }
  function other(persona, key, name) { return msg(persona, key, name); }

  /* Welche Figur wurde geopfert? Verlustwert + ggf. geschlagene Figur -> Figurentyp */
  function sacPieceOf(sv, mo) {
    var lost = sv + (mo.captured ? PV[mo.captured] : 0), mv = PV[mo.piece] || 0;
    if (mo.piece !== 'p' && mo.piece !== 'k' && Math.abs(mv - lost) <= 2) return mo.piece;
    return lost >= 7.5 ? 'q' : lost >= 4.5 ? 'r' : lost >= 2.5 ? (mo.piece === 'b' ? 'b' : 'n') : 'p';
  }
  var EX = {
    hype: {
      de: { sac: ['ER OPFERT {P}!!! Er opfert tatsächlich {P}!', 'Moment… er hat {P} geopfert?! Das ist verrückt!', 'Ein {Pn}-Opfer! Damit rechnet niemand!'],
            hang: ['Er hat {P} eingestellt! Das war {P}, Leute!', 'Chat, er lässt {P} einfach stehen. Einfach so.'] },
      en: { sac: ['HE SACRIFICED {P}!!! He actually sacrificed {P}!', 'Wait… he gave up {P}?! That is unreal!', 'A {Pn} sacrifice! Nobody saw that coming!'],
            hang: ['He just hung {P}! That was {P}, folks!', 'Chat, he just left {P} hanging. Just like that.'] }
    },
    speed: {
      de: { sac: ['Du opferst {P}? Frech! Und es funktioniert!', '{Pn} weg, Angriff da. Das ist Blitz-Denken!'], hang: ['Autsch, {P} einfach hängen lassen. Das war zu schnell!'] },
      en: { sac: ['You sacrifice {P}? Cheeky! And it works!', '{Pn} gone, attack on. That is blitz thinking!'], hang: ['Ouch, {P} just hanging there. Too fast!'] }
    },
    humor: {
      de: { sac: ['Du hast {P} geopfert! Der Gegner kann sein Glück kaum fassen, aber es ist eine Falle!'], hang: ['{P} ist jetzt ein Geschenk. Verpackt war es leider nicht.'] },
      en: { sac: ['You sacrificed {P}! Your opponent cannot believe their luck, but it is a trap!'], hang: ['{P} is now a gift. Sadly, not gift-wrapped.'] }
    },
    dry: {
      de: { sac: ['Du hast {P} geopfert. Mutig. Und ausnahmsweise richtig.'], hang: ['{P} wurde eingestellt. Man kann es auch Großzügigkeit nennen.'] },
      en: { sac: ['You sacrificed {P}. Bold. And for once, correct.'], hang: ['{P} was left hanging. One might call it generosity.'] }
    }
  };
  var EXG = {
    de: { sac: ['Du hast {P} geopfert, und das Opfer funktioniert.'], hang: ['Achtung: {P} kann geschlagen werden.'] },
    en: { sac: ['You sacrificed {P}, and the sacrifice works.'], hang: ['Careful: {P} can be captured.'] }
  };
  /* Zusatzkommentar: Opfer bei Brillant, eingestellte Figur bei Patzer */
  function extra(persona, e) {
    var L2 = lang(), kind = null, pc = null;
    if (e.cls === 'brilliant' && e.sacP) { kind = 'sac'; pc = e.sacP; }
    else if ((e.cls === 'blunder' || e.cls === 'mistake') && e.replyMo && e.replyMo.captured && PV[e.replyMo.captured] >= 5) { kind = 'hang'; pc = e.replyMo.captured; }
    if (!kind) return '';
    var t = (EX[persona] || EXG)[L2] || EXG[L2];
    var arr = t[kind] || EXG[L2][kind];
    var r = pickRand(arr);
    var P = PACC[L2][pc]; if (L2 === 'en' || kind === 'hang') { /* gleiche Form */ }
    return r.replace(/\{P\}/g, P).replace(/\{Pn\}/g, PNAME[L2][pc]);
  }

  /* Kandidaten-Slots für die eigene Coach-Stimme */
  function voiceSlots(e) {
    if (e.cls === 'brilliant' && e.sacP) return ['sac_' + e.sacP, 'brilliant'];
    if ((e.cls === 'blunder' || e.cls === 'mistake') && e.replyMo && e.replyMo.captured && PV[e.replyMo.captured] >= 5) return ['hang_' + e.replyMo.captured, e.cls];
    return ['brilliant', 'great', 'mistake', 'blunder', 'miss'].indexOf(e.cls) >= 0 ? [e.cls] : [];
  }
  /* Alle festen Coach-Sätze einer Persönlichkeit (für das Offline-Stimmpaket) */
  function allLines(persona, lc, name) {
    var p = TX[persona] || TX.warm, t = p[lc] || p.de, out = [], nm = name || 'Coach';
    function add(x) { if (Array.isArray(x)) x.forEach(add); else if (typeof x === 'string' && x) out.push(x.replace('{n}', nm)); }
    Object.keys(t.fb).forEach(function (k) { add(t.fb[k]); });
    ['greet', 'start', 'win', 'lose', 'draw', 'hint', 'ok', 'no', 'clean', 's_hi', 's_mid', 's_low'].forEach(function (k) { add(t[k]); });
    for (var k = 1; k <= 5; k++) out.push(String(t.errs || '').replace('{k}', k));
    var ex = (EX[persona] || EXG)[lc] || EXG[lc];
    ['q', 'r', 'b', 'n', 'p'].forEach(function (pc) { (ex.sac || []).forEach(function (s) { out.push(s.replace(/\{P\}/g, PACC[lc][pc]).replace(/\{Pn\}/g, PNAME[lc][pc])); }); });
    ['q', 'r'].forEach(function (pc) { (ex.hang || []).forEach(function (s) { out.push(s.replace(/\{P\}/g, PACC[lc][pc]).replace(/\{Pn\}/g, PNAME[lc][pc])); }); });
    return out.filter(Boolean);
  }
  function summaryText(persona, acc, counts, name) {
    var en = lang() === 'en', t = [], x = tx(persona);
    t.push(acc >= 90 ? x.s_hi : acc >= 75 ? x.s_mid : x.s_low);
    if (counts.blunder) t.push(counts.blunder + (en ? 'x blunder' : 'x Patzer'));
    if (counts.mistake) t.push(counts.mistake + (en ? 'x mistake' : 'x Fehler'));
    if (counts.brilliant) t.push(counts.brilliant + (en ? 'x brilliant' : 'x Brillant'));
    return t.join(' ');
  }

  /* Beste-Zug-Erklärung */
  function explainBetter(bestSan, bestMo, bestScore, ply) {
    var en = lang() === 'en', m = mateIn(bestScore), s = en ? 'Better was ' + bestSan + '. ' : 'Besser war ' + bestSan + '. ';
    if (m && m > 0) s += en ? 'It would have mated in ' + m + (m === 1 ? ' move.' : ' moves.') : 'Damit hättest du in ' + m + (m === 1 ? ' Zug' : ' Zügen') + ' Matt gesetzt.';
    else if (bestMo) {
      if (bestMo.captured && PV[bestMo.captured] >= 3) s += en ? 'It wins ' + pa(bestMo.captured) + '.' : 'Er gewinnt ' + pa(bestMo.captured) + '.';
      else if (bestMo.captured) s += en ? 'It wins material.' : 'Er gewinnt Material.';
      else if (bestMo.check) s += en ? 'It gives check and keeps the initiative.' : 'Er gibt Schach und behält die Initiative.';
      else s += describeMove(bestMo, ply);
    }
    return s;
  }
  function punishText(replySan, replyMo) {
    var en = lang() === 'en';
    if (!replyMo) return '';
    if (replyMo.captured && PV[replyMo.captured] >= 1) return en ? 'The opponent can take ' + pa(replyMo.captured) + ' with ' + replySan + '.' : 'Der Gegner kann mit ' + replySan + ' ' + pa(replyMo.captured) + ' schlagen.';
    if (replyMo.check) return en ? 'The opponent answers with ' + replySan + ' and gets the initiative.' : 'Der Gegner antwortet mit ' + replySan + ' und bekommt Initiative.';
    return en ? 'The opponent can reply with ' + replySan + '.' : 'Der Gegner kann mit ' + replySan + ' antworten.';
  }

  /* Hauptfunktion: Partie klassifizieren.
     game = { startFen, moves:[uci] }, res[i] = Analyse der Stellung VOR Zug i (i=0..n) */
  function classifyGame(game, res, opt) {
    opt = opt || {};
    var strict = opt.strict == null ? 1 : opt.strict; /* 0.7 locker … 1.4 streng */
    var pos = new Chess(game.startFen || C.START), out = [], n = game.moves.length, inBook = true;
    var prevOppLoss = 0, i;
    var th = { exc: 2 * strict, good: 5 * strict, inacc: 10 * strict, mist: 20 * strict };
    for (i = 0; i < n; i++) {
      var r0 = res[i], r1 = res[i + 1], fenBefore = pos.fen();
      var mover = pos.turn, mo = pos.findMove({ from: game.moves[i].slice(0, 2), to: game.moves[i].slice(2, 4), promo: game.moves[i][4] });
      if (!mo) break;
      var legalMoves = pos.moves();
      var bestUci = r0.lines && r0.lines[0] ? r0.lines[0].move : null;
      var bestScore = r0.score;
      var after = r1.terminal ? (r1.score < -MATE + 300 ? MATE - 1 : 0) : -r1.score;
      var wBest = winPct(bestScore), wAfter = winPct(after);
      var loss = Math.max(0, wBest - wAfter);
      var isBest = bestUci === game.moves[i];
      var second = r0.lines && r0.lines[1] ? winPct(r0.lines[1].score) : null;
      var bestMo = bestUci ? pos.findMove({ from: bestUci.slice(0, 2), to: bestUci.slice(2, 4), promo: bestUci[4] }) : null;
      var cls;
      pos.move(mo);
      var fenAfter = pos.fen();
      var sacV = 0, sacP = null;
      if (inBook && bookName(fenAfter)) cls = 'book';
      else {
        inBook = false;
        if (isBest || loss <= 0.5) cls = 'best';
        else if (loss < th.exc) cls = 'excellent';
        else if (loss < th.good) cls = 'good';
        else if (loss < th.inacc) cls = 'inaccuracy';
        else if (loss < th.mist) cls = 'mistake';
        else cls = 'blunder';
        var onlyMove = second != null && wBest - second >= 14 && legalMoves.length > 1;
        if ((isBest || loss <= 1) && onlyMove && wBest < 92 && wAfter > 25 && !mo.promo && cls === 'best') cls = 'great';
        if ((isBest || loss <= 2) && (cls === 'best' || cls === 'great' || cls === 'excellent') && wAfter >= 42 && wBest < 90 && !mo.promo) {
          var sv = C.sacrificeValue(fenBefore, { from: mo.from, to: mo.to, promo: mo.promo });
          if (sv >= 2.5 && mo.piece !== 'p') cls = 'brilliant';
          else if (sv >= 3.5) cls = 'brilliant';
          if (cls === 'brilliant') { sacV = sv; sacP = sacPieceOf(sv, mo); }
        }
        if ((cls === 'mistake' || cls === 'blunder' || cls === 'inaccuracy') && prevOppLoss >= 10 && wBest >= 62 && loss >= 8) cls = 'miss';
        if (bestScore > MATE - 300 && !isBest && after < MATE - 300 && cls !== 'blunder') cls = 'miss';
      }
      var bestSan = bestMo ? bestMo.san : null;
      var reply = r1.lines && r1.lines[0] ? r1.lines[0].move : null, replyMo = null, replySan = null;
      if (reply && !r1.terminal) {
        var tmp = new Chess(fenAfter); replyMo = tmp.findMove({ from: reply.slice(0, 2), to: reply.slice(2, 4), promo: reply[4] }); replySan = replyMo ? replyMo.san : null;
      }
      out.push({
        i: i, mover: mover ? 'b' : 'w', san: mo.san, uci: game.moves[i], from: mo.from, to: mo.to, cls: cls, loss: loss,
        evalBefore: bestScore, evalAfter: after, wBest: wBest, wAfter: wAfter,
        bestUci: bestUci, bestSan: bestSan, bestMo: bestMo, isBest: isBest, fenBefore: fenBefore, fenAfter: fenAfter,
        sacP: sacP, sacV: sacV, reply: replySan, replyMo: replyMo, mo: mo, lines: r0.lines || [], book: cls === 'book' ? bookName(fenAfter) : null
      });
      prevOppLoss = loss;
    }
    /* Genauigkeit */
    var acc = { w: [], b: [] }, counts = { w: {}, b: {} };
    ORDER.forEach(function (k) { counts.w[k] = 0; counts.b[k] = 0; });
    out.forEach(function (m) {
      var a = moveAccuracy(m.cls === 'book' ? 0 : m.loss);
      acc[m.mover].push(a); counts[m.mover][m.cls]++;
    });
    function avg(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 100; }
    var evals = res.map(function (r, idx) {
      var turn = new Chess(game.startFen || C.START);
      return r;
    });
    return { moves: out, acc: { w: avg(acc.w), b: avg(acc.b) }, counts: counts };
  }

  /* Eval-Reihe (Weiß-Sicht, in Bauerneinheiten, abgeschnitten) */
  function evalSeries(game, res) {
    var pos = new Chess(game.startFen || C.START), out = [], i;
    for (i = 0; i < res.length; i++) {
      var r = res[i], cp = r.terminal ? (r.score < -MATE + 300 ? -MATE : 0) : r.score;
      var w = pos.turn === 0 ? cp : -cp;
      out.push(w);
      if (i < game.moves.length) {
        var m = pos.findMove({ from: game.moves[i].slice(0, 2), to: game.moves[i].slice(2, 4), promo: game.moves[i][4] });
        if (!m) break; pos.move(m);
      }
    }
    return out;
  }

  G.Coach = {
    CLS: CLS, ORDER: ORDER, PERSONAS: PERSONAS, PERSONA_ORDER: PERSONA_ORDER, msg: msg, winPct: winPct, moveAccuracy: moveAccuracy, fmtEval: fmtEval, mateIn: mateIn,
    bookName: bookName, bookMoves: bookMoves, describeMove: describeMove, feedback: feedback, other: other, summaryText: summaryText,
    resetBook: resetBook, extra: extra, allLines: allLines, lang: lang, voiceSlots: voiceSlots, explainBetter: explainBetter, punishText: punishText, classifyGame: classifyGame, evalSeries: evalSeries, pn: pn, pa: pa
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
