/* Königsweg – Abwechslung für den Coach: Sätze werden aus Anfang + Kern + Schluss zusammengesetzt,
   und es wird gemerkt, was zuletzt gesagt wurde, damit sich nichts wiederholt. */
(function (G) {
  'use strict';
  var C = G.Coach;
  /* S = starkes Lob (brilliant, great), P = Lob (best, excellent, good, book), N = Kritik (inaccuracy, mistake, miss, blunder) */
  var V = {
    warm: {
      de: { S: { o: ['Wow!', 'Fantastisch!', 'Großartig!', 'Unglaublich gut!', 'Das ist stark!', 'Bravo!'], t: ['Darauf kannst du stolz sein.', 'So spielt man Schach.', 'Genau diese Ideen machen dich besser.', 'Das merkst du dir bestimmt.', 'Richtig schön anzusehen.', 'Weiter so, du bist auf einem tollen Weg.'] },
            P: { o: ['Gut.', 'Schön.', 'Prima.', 'Sauber.', 'Das passt.', 'Ja!'], t: ['Du bleibst auf Kurs.', 'Weiter so.', 'Das sieht solide aus.', 'Ruhig weiter.', 'Das fühlt sich richtig an.', 'Gut mitgedacht.'] },
            N: { o: ['Hm.', 'Oh.', 'Moment.', 'Na ja.', 'Schade.', 'Ups.'], t: ['Das kann passieren.', 'Daraus lernst du am meisten.', 'Kopf hoch, wir finden es zusammen.', 'Schau dir den besseren Zug in Ruhe an.', 'Beim nächsten Mal klappt es.', 'Du bist nah dran.'] } },
      en: { S: { o: ['Wow!', 'Fantastic!', 'Brilliant work!', 'Incredible!', 'That is strong!', 'Bravo!'], t: ['You can be proud of that.', 'That is how chess is played.', 'Ideas like this make you better.', 'You will remember this one.', 'Really beautiful to see.', 'Keep going, you are on a great path.'] },
            P: { o: ['Good.', 'Nice.', 'Well done.', 'Clean.', 'That fits.', 'Yes!'], t: ['You are staying on course.', 'Keep it up.', 'That looks solid.', 'Calmly onward.', 'That feels right.', 'Good thinking.'] },
            N: { o: ['Hm.', 'Oh.', 'Hold on.', 'Well.', 'Too bad.', 'Oops.'], t: ['That can happen.', 'You learn the most from this.', 'Chin up, we will find it together.', 'Take a calm look at the better move.', 'Next time it works.', 'You are close.'] } }
    },
    streng: {
      de: { S: { o: ['Endlich.', 'Das war nötig.', 'Korrekt.', 'Stark.', 'So muss das aussehen.', 'Gut gesehen.'], t: ['Das ist das Niveau, das ich sehen will.', 'Halte diese Disziplin.', 'Selten, aber verdient.', 'Mach das zur Gewohnheit.', 'Nicht nachlassen.', 'Daran messe ich dich künftig.'] },
            P: { o: ['Akzeptabel.', 'In Ordnung.', 'Korrekt.', 'Brauchbar.', 'Ordentlich.', 'Gut genug.'], t: ['Konzentration halten.', 'Weiter, ohne Schnörkel.', 'Nicht ausruhen.', 'Der nächste Zug zählt.', 'Bleib genau.', 'So bleibt es.'] },
            N: { o: ['Nein.', 'Das war nichts.', 'Unsauber.', 'Zu schnell.', 'Falsch.', 'Denk nach.'], t: ['Das darf nicht passieren.', 'Rechne genauer.', 'Such den besseren Zug.', 'Konzentration.', 'Analysiere, warum.', 'Wiederhole es nicht.'] } },
      en: { S: { o: ['Finally.', 'That was needed.', 'Correct.', 'Strong.', 'This is how it should look.', 'Well seen.'], t: ['That is the level I want to see.', 'Keep that discipline.', 'Rare, but earned.', 'Make it a habit.', 'Do not let up.', 'I will measure you by this from now on.'] },
            P: { o: ['Acceptable.', 'Fine.', 'Correct.', 'Usable.', 'Decent.', 'Good enough.'], t: ['Keep concentrating.', 'Onward, no frills.', 'Do not relax.', 'The next move counts.', 'Stay precise.', 'Keep it that way.'] },
            N: { o: ['No.', 'That was nothing.', 'Sloppy.', 'Too fast.', 'Wrong.', 'Think.'], t: ['That must not happen.', 'Calculate more carefully.', 'Find the better move.', 'Concentrate.', 'Analyze why.', 'Do not repeat it.'] } }
    },
    humor: {
      de: { S: { o: ['Hallo?!', 'Heiliger Springer!', 'Mein Gott!', 'Wahnsinn!', 'Boah!', 'Applaus!'], t: ['Ich brauche kurz einen Moment.', 'Das hat Stil, das muss man sagen.', 'Dein Gegner googelt gerade Ausreden.', 'Ich würde klatschen, habe aber keine Hände.', 'Schach kann so schön sein.', 'Das kommt ins Album.'] },
            P: { o: ['Nett.', 'Soso.', 'Aha!', 'Ordentlich.', 'Doch, doch.', 'Fein.'], t: ['Kein Drama, einfach gut.', 'Die Figuren sind zufrieden.', 'Das Brett nickt.', 'Man könnte fast stolz sein.', 'Langweilig, aber effektiv.', 'Mach ruhig so weiter.'] },
            N: { o: ['Autsch.', 'Oje.', 'Hoppla.', 'Uff.', 'Naja.', 'Ähm.'], t: ['Die Figuren schauen betreten weg.', 'Das Brett hat es auch gesehen.', 'Ich tue so, als wäre nichts gewesen.', 'Wir nennen es Kreativität.', 'Dein Gegner lacht höflich.', 'Atmen hilft.'] } },
      en: { S: { o: ['Hello?!', 'Holy knight!', 'Oh my!', 'Insane!', 'Whoa!', 'Applause!'], t: ['I need a moment.', 'That has style, you have to admit.', 'Your opponent is googling excuses.', 'I would clap, but I have no hands.', 'Chess can be so beautiful.', 'That goes in the album.'] },
            P: { o: ['Nice.', 'Well, well.', 'Aha!', 'Decent.', 'Yes, yes.', 'Fine.'], t: ['No drama, just good.', 'The pieces are content.', 'The board nods.', 'One could almost be proud.', 'Boring, but effective.', 'Feel free to keep this up.'] },
            N: { o: ['Ouch.', 'Oh dear.', 'Whoops.', 'Yikes.', 'Well.', 'Um.'], t: ['The pieces look away awkwardly.', 'The board saw that too.', 'I will pretend nothing happened.', 'Let us call it creativity.', 'Your opponent is laughing politely.', 'Breathing helps.'] } }
    },
    sachlich: {
      de: { S: { o: ['Bemerkenswert.', 'Sehr präzise.', 'Hervorragend.', 'Außergewöhnlich.', 'Analytisch betrachtet: stark.', 'Bestätigt.'], t: ['Die Bewertung der Stellung verbessert sich deutlich.', 'Dieser Zug entspricht der Engine.', 'Die Idee ist taktisch tragfähig.', 'Eine seltene Präzision.', 'Das Ergebnis ist objektiv gut.', 'Die Alternativen sind schwächer.'] },
            P: { o: ['Korrekt.', 'Solide.', 'Zweckmäßig.', 'Positionell sinnvoll.', 'Vertretbar.', 'Stimmig.'], t: ['Die Stellung bleibt ausgeglichen oder besser.', 'Kein Qualitätsverlust.', 'Die Struktur bleibt intakt.', 'Der Plan bleibt konsistent.', 'Die Bewertung ändert sich kaum.', 'Wenig Anlass zur Kritik.'] },
            N: { o: ['Ungenau.', 'Suboptimal.', 'Abweichung festgestellt.', 'Nicht ideal.', 'Fehlbewertung.', 'Kritisch.'], t: ['Die Stellungsbewertung verschlechtert sich.', 'Eine bessere Alternative existiert.', 'Prüfe die Kandidatenzüge erneut.', 'Der Gegner erhält konkrete Chancen.', 'Der Materialwert leidet.', 'Die Taktik wurde nicht vollständig berechnet.'] } },
      en: { S: { o: ['Remarkable.', 'Very precise.', 'Excellent.', 'Exceptional.', 'Analytically speaking: strong.', 'Confirmed.'], t: ['The evaluation improves clearly.', 'This move matches the engine.', 'The idea is tactically sound.', 'A rare precision.', 'The result is objectively good.', 'The alternatives are weaker.'] },
            P: { o: ['Correct.', 'Solid.', 'Appropriate.', 'Positionally sensible.', 'Acceptable.', 'Coherent.'], t: ['The position stays balanced or better.', 'No loss of quality.', 'The structure stays intact.', 'The plan remains consistent.', 'The evaluation barely changes.', 'Little reason for criticism.'] },
            N: { o: ['Inaccurate.', 'Suboptimal.', 'Deviation detected.', 'Not ideal.', 'Misjudgement.', 'Critical.'], t: ['The evaluation worsens.', 'A better alternative exists.', 'Check the candidate moves again.', 'The opponent gets concrete chances.', 'Material value suffers.', 'The tactics were not fully calculated.'] } }
    },
    speed: {
      de: { S: { o: ['Boom!', 'Zack!', 'Was war das?!', 'Sick!', 'Krass!', 'Ja, genau!'], t: ['Das ist Blitz-Niveau!', 'Chat flippt aus.', 'Cleaner Move, ehrlich.', 'Das sitzt!', 'So schnell, so gut.', 'Weiter, Tempo halten!'] },
            P: { o: ['Nice.', 'Okay.', 'Clean.', 'Passt.', 'Läuft.', 'Gut so.'], t: ['Tempo halten.', 'Weiter geht es.', 'Kein Stress, einfach spielen.', 'Zeit läuft, Zug sitzt.', 'Solide, ab zum nächsten.', 'Das reicht, weiter.'] },
            N: { o: ['Uff.', 'Aua.', 'Nope.', 'Ups.', 'Zu hektisch.', 'Mist.'], t: ['Zu schnell gespielt.', 'Atmen, dann weiter.', 'Blitz vergibt nichts.', 'Nächster Zug, nächste Chance.', 'Check den besseren Zug.', 'Passiert, weiter!'] } },
      en: { S: { o: ['Boom!', 'Zap!', 'What was that?!', 'Sick!', 'Crazy!', 'Yes, exactly!'], t: ['That is blitz level!', 'Chat is going wild.', 'Clean move, honestly.', 'That lands!', 'So fast, so good.', 'Keep the tempo up!'] },
            P: { o: ['Nice.', 'Okay.', 'Clean.', 'Fits.', 'Running.', 'Good.'], t: ['Keep the tempo.', 'Onward.', 'No stress, just play.', 'Clock ticks, move lands.', 'Solid, on to the next.', 'Enough, move on.'] },
            N: { o: ['Oof.', 'Ouch.', 'Nope.', 'Oops.', 'Too hectic.', 'Damn.'], t: ['Played too fast.', 'Breathe, then continue.', 'Blitz forgives nothing.', 'Next move, next chance.', 'Check the better move.', 'Happens, keep going!'] } }
    },
    hype: {
      de: { S: { o: ['WAS?!', 'UNGLAUBLICH!', 'Oh mein Gott!', 'Chat, schaut euch das an!', 'WAHNSINN!', 'Das ist verrückt!'], t: ['Das ist Kino!', 'Ich kann nicht mehr!', 'Das wird in jedem Highlight laufen!', 'Das ist pure Schönheit!', 'Standing Ovation!', 'Das hat niemand kommen sehen!'] },
            P: { o: ['Ja!', 'Stark!', 'Sehr gut!', 'Nice!', 'Läuft!', 'Okay, okay, okay!'], t: ['Das sieht richtig gut aus!', 'Der Chat nickt zustimmend.', 'Saubere Arbeit!', 'Weiter so, Champion!', 'Das macht Spaß!', 'Genau so!'] },
            N: { o: ['Oh nein.', 'Neeein!', 'Oh Mann.', 'Was ist passiert?', 'Autsch!', 'Aua, aua, aua.'], t: ['Der Chat hält die Luft an.', 'Das tat weh!', 'Das konnte jeder sehen!', 'Aber wir kämpfen weiter!', 'Das spielen wir nie wieder.', 'Schnell vergessen, weiter!'] } },
      en: { S: { o: ['WHAT?!', 'UNBELIEVABLE!', 'Oh my God!', 'Chat, look at this!', 'INSANE!', 'That is crazy!'], t: ['That is cinema!', 'I cannot take it!', 'That will be in every highlight reel!', 'That is pure beauty!', 'Standing ovation!', 'Nobody saw that coming!'] },
            P: { o: ['Yes!', 'Strong!', 'Very good!', 'Nice!', 'Rolling!', 'Okay, okay, okay!'], t: ['That looks really good!', 'Chat nods in approval.', 'Clean work!', 'Keep going, champ!', 'This is fun!', 'Exactly like that!'] },
            N: { o: ['Oh no.', 'Noooo!', 'Oh man.', 'What happened?', 'Ouch!', 'Ouch, ouch, ouch.'], t: ['Chat is holding its breath.', 'That hurt!', 'Everyone could see that!', 'But we keep fighting!', 'We never play that again.', 'Forget it quickly, keep going!'] } }
    },
    dry: {
      de: { S: { o: ['Tatsächlich.', 'Bemerkenswert.', 'Na sieh an.', 'Das war gut.', 'Überraschend.', 'Doch.'], t: ['Ich widerspreche nicht.', 'Man kann nicht alles falsch machen.', 'Ich bin fast beeindruckt.', 'Das notiere ich mir.', 'Wer hätte das gedacht.', 'Mein Skeptizismus ist erschüttert.'] },
            P: { o: ['Gut.', 'In Ordnung.', 'Solide.', 'Annehmbar.', 'Ja.', 'Das geht.'], t: ['Kein Grund zur Beschwerde.', 'Unauffällig, und das ist ein Kompliment.', 'Das Brett bleibt ruhig.', 'Man macht weiter.', 'Nichts Aufregendes, nichts Falsches.', 'So geht Routine.'] },
            N: { o: ['Interessant.', 'Mutig.', 'Nun.', 'Soso.', 'Hm.', 'Ach.'], t: ['Ich sage nichts. Mein Gesicht sagt alles.', 'Das Brett hat es gesehen.', 'Man lernt aus Erfahrung.', 'Das war eine Entscheidung.', 'Die Engine seufzt leise.', 'Es hätte schlimmer kommen können. Kaum.'] } },
      en: { S: { o: ['Indeed.', 'Remarkable.', 'Well, well.', 'That was good.', 'Surprising.', 'Indeed so.'], t: ['I do not object.', 'One cannot get everything wrong.', 'I am almost impressed.', 'I will make a note of that.', 'Who would have thought.', 'My skepticism is shaken.'] },
            P: { o: ['Good.', 'Fine.', 'Solid.', 'Acceptable.', 'Yes.', 'That works.'], t: ['No cause for complaint.', 'Unremarkable, and that is a compliment.', 'The board stays calm.', 'One carries on.', 'Nothing exciting, nothing wrong.', 'This is what routine looks like.'] },
            N: { o: ['Interesting.', 'Bold.', 'Well.', 'I see.', 'Hm.', 'Ah.'], t: ['I say nothing. My face says everything.', 'The board saw that.', 'One learns from experience.', 'That was a decision.', 'The engine sighs quietly.', 'It could have been worse. Barely.'] } }
    }
  };
  var GRP = { brilliant: 'S', great: 'S', best: 'P', excellent: 'P', good: 'P', book: 'P', inaccuracy: 'N', mistake: 'N', miss: 'N', blunder: 'N' };
  var KEYG = { ok: ['P', 1, 1], no: ['N', 1, 1], draw: ['P', 1, 0], greet: ['P', 1, 0], start: ['P', 1, 0], win: ['S', 1, 1], clean: ['S', 1, 1], lose: ['N', 1, 1] };   /* [Gruppe, Anfang, Schluss] */

  /* Gedächtnis: zuletzt gesagte Sätze und Bausteine (bleibt auch nach Neustart erhalten) */
  var KEY = 'kw_coach_recent', mem = { s: [], p: [], b: {}, st: [] };
  try { var raw = localStorage.getItem(KEY); if (raw) { var o = JSON.parse(raw); if (o && o.s) { mem = o; mem.b = mem.b || {}; mem.st = mem.st || []; } } } catch (e) { }
  function hash(s) { var x = 5381, i; for (i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return x; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { } }
  function seenS(t) { return mem.s.indexOf(hash(t)) >= 0; }
  function remember(t, parts) { mem.s.push(hash(t)); if (mem.s.length > 1500) mem.s.shift(); (parts || []).forEach(function (p) { mem.p.push(hash(p)); }); if (mem.p.length > 40) mem.p.splice(0, mem.p.length - 40); save(); }
  function rnd(a) { return a[(Math.random() * a.length) | 0]; }
  function fresh(a) {   /* Baustein, der nicht zu den letzten gehört */
    var f = a.filter(function (x) { return mem.p.indexOf(hash(x)) < 0; }); return rnd(f.length ? f : a);
  }
  function lc() { return C.lang(); }
  /* Beutel-Ziehung (Humor-Coach): jeder Baustein kommt erst wieder, wenn alle anderen einmal dran waren; bleibt nach Neustart erhalten */
  function draw(id, arr) {
    var used = mem.b[id] || (mem.b[id] = []), un = arr.filter(function (x) { return used.indexOf(hash(x)) < 0; });
    if (!un.length) { var last = used.length ? used[used.length - 1] : null; used = mem.b[id] = last == null ? [] : [last]; un = arr.filter(function (x) { return used.indexOf(hash(x)) < 0; }); if (!un.length) un = arr; }
    var x = rnd(un); used.push(hash(x)); return x;
  }
  function startKey(t) { return hash(String(t).split(/\s+/).slice(0, 2).join(' ').toLowerCase().replace(/[^a-zäöüß ]/g, '')); }
  function humorPools(g) { var X = G.HUMOR_X && G.HUMOR_X[lc()]; return X; }
  function humorCompose(g, kind, key, name, k) {
    var X = humorPools(g), L = lc(), base = pools('humor', g), best = null, t, n = 0;
    var oAll = base.o.concat(X.o[g]), tAll = base.t.concat(X.t[g]), cAll = kind === 'fb' ? X.fb[key] : X.msg[key];
    while (n++ < 30) {
      var o = draw('o:' + L + g, oAll), c = draw('c:' + L + kind + key, cAll).replace('{n}', name || 'Coach').replace('{k}', k != null ? k : ''), useT = Math.random() < 0.7, tl = useT ? draw('t:' + L + g, tAll) : '';
      t = [o, c, tl].filter(Boolean).join(' ');
      if (mem.st.indexOf(startKey(t)) < 0 && !seenS(t)) { best = t; break; }
      if (!best) best = t;
    }
    mem.st.push(startKey(best)); if (mem.st.length > 60) mem.st.shift();
    mem.s.push(hash(best)); if (mem.s.length > 1500) mem.s.shift(); save(); return best;
  }
  function pools(persona, g) { var p = V[persona] || V.warm; return (p[lc()] || p.de)[g]; }

  /* Satz zusammensetzen: [Anfang] Kern [Schluss] – bis ein noch nicht gesagter Satz entsteht */
  function compose(persona, g, core, useO, useT, name) {
    var P = pools(persona, g), best = null, tries = 0, t, parts;
    while (tries++ < 40) {
      parts = [];
      var o = useO && Math.random() < 0.75 ? fresh(P.o) : '', tl = useT && Math.random() < 0.65 ? fresh(P.t) : '';
      var c = core(); 
      t = [o, c, tl].filter(Boolean).join(' ');
      if (!seenS(t)) { best = { t: t, parts: [o, c, tl].filter(Boolean) }; break; }
      if (!best) best = { t: t, parts: [o, c, tl].filter(Boolean) };
    }
    remember(best.t, best.parts); return best.t;
  }

  var feedback0 = C.feedback, msg0 = C.msg, allLines0 = C.allLines;
  C.feedback = function (persona, cls) {
    var g = GRP[cls]; if (!g) return feedback0(persona, cls);
    if (persona === 'humor' && G.HUMOR_X) return humorCompose(g, 'fb', cls);
    return compose(persona, g, function () { return feedback0(persona, cls); }, true, true);
  };
  C.msg = function (persona, key, name, k) {
    var kg = KEYG[key]; if (!kg) return msg0(persona, key, name, k);
    if (persona === 'humor' && G.HUMOR_X && G.HUMOR_X[lc()].msg[key]) return humorCompose(kg[0], 'msg', key, name, k);
    return compose(persona, kg[0], function () { return msg0(persona, key, name, k); }, !!kg[1], !!kg[2]);
  };
  /* Alle festen Bausteine für das Offline-Stimmpaket */
  C.allLines = function (persona, lcode, name) {
    var out = allLines0(persona, lcode, name), p = (V[persona] || V.warm), t = p[lcode] || p.de;
    ['S', 'P', 'N'].forEach(function (g) { out = out.concat(t[g].o, t[g].t); });
    var X = persona === 'humor' && G.HUMOR_X && G.HUMOR_X[lcode];
    if (X) ['S', 'P', 'N'].forEach(function (g) { out = out.concat(X.o[g], X.t[g]); }), Object.keys(X.fb).forEach(function (c) { out = out.concat(X.fb[c]); }), Object.keys(X.msg).forEach(function (c) { out = out.concat(X.msg[c].map(function (x) { return x.replace('{n}', name || 'Coach').replace('{k}', '3'); })); });
    return out;
  };
  C.recentReset = function () { mem = { s: [], p: [], b: {}, st: [] }; save(); };
})(typeof globalThis !== 'undefined' ? globalThis : self);
