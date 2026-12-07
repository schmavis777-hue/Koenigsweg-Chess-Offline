/* Königsweg – Eröffnungs-Erweiterung: viele weitere Eröffnungen und Linien (zweisprachig).
   Format: X(id, name_de, name_en, eco, seite, niveau, idee_de, idee_en, [[linie_de, linie_en, 'Züge in SAN'], ...])
   seite: 'w' = du spielst Weiß, 'b' = du spielst Schwarz, 'wb' = beide Seiten (es entstehen zwei Karten). */
(function (G) {
  'use strict';
  var D = G.DATA, N = [];
  function X(id, nd, ne, eco, side, lvl, idd, ide, lines) {
    var sides = side === 'wb' ? ['w', 'b'] : [side];
    sides.forEach(function (sd) {
      N.push({
        id: sides.length > 1 ? id + '_' + sd : id, name: nd, name_en: ne, eco: eco, side: sd, level: lvl, idea: idd, idea_en: ide, plans: [], more: true,
        lines: lines.map(function (l) { return { n: l[0], n_en: l[1], m: l[2] }; })
      });
    });
  }

  /* ---------- Offene Spiele (1.e4 e5) ---------- */
  X('vierspringer', 'Vierspringerspiel', 'Four Knights Game', 'C47', 'wb', 1, 'Symmetrische, solide Entwicklung beider Seiten. Sicher und lehrreich.', 'Symmetrical, solid development for both sides. Safe and instructive.', [
    ['Schottischer Vierspringer', 'Scotch Four Knights', 'e4 e5 Nf3 Nc6 Nc3 Nf6 d4 exd4 Nxd4 Bb4 Nxc6 bxc6 Bd3 d5 exd5 cxd5 O-O O-O Bg5 c6'],
    ['Spanischer Vierspringer', 'Spanish Four Knights', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 d6 Bg5 Bxc3 bxc3 Qe7 Re1 Nd8 d4 Ne6'],
    ['Dreispringer mit …g6', 'Three Knights with …g6', 'e4 e5 Nf3 Nc6 Nc3 g6 d4 exd4 Nd5 Bg7 Bg5 Nge7 Bc4 O-O']]);
  X('ponziani', 'Ponziani-Eröffnung', 'Ponziani Opening', 'C44', 'w', 2, 'Mit c3 bereitest du d4 vor und baust ein starkes Zentrum auf.', 'With c3 you prepare d4 and build a strong centre.', [
    ['Hauptlinie mit …Nf6', 'Main line with …Nf6', 'e4 e5 Nf3 Nc6 c3 Nf6 d4 Nxe4 d5 Ne7 Nxe5 d6 Nd3 Ng6'],
    ['…d5 mit Qa4', '…d5 with Qa4', 'e4 e5 Nf3 Nc6 c3 d5 Qa4 f6 exd5 Qxd5 d4 Bd7']]);
  X('maxlange', 'Max-Lange-Angriff', 'Max Lange Attack', 'C55', 'w', 3, 'Ein scharfer Angriff gegen den schwarzen König, voller Taktik.', 'A sharp attack on the black king, full of tactics.', [
    ['Hauptlinie', 'Main line', 'e4 e5 Nf3 Nc6 Bc4 Nf6 d4 exd4 O-O Bc5 e5 d5 exf6 dxc4 Re1+ Be6 Ng5 Qd5']]);
  X('friedleber', 'Fegatello-Angriff', 'Fried Liver Attack', 'C57', 'w', 2, 'Gegen das Zweispringerspiel: Opfere auf f7 und jage den König.', 'Against the Two Knights: sacrifice on f7 and hunt the king.', [
    ['Hauptlinie', 'Main line', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Nb4 Qe4 c6 a3 Na6']]);
  X('philidor', 'Philidor-Verteidigung', 'Philidor Defence', 'C41', 'b', 1, 'Solide Verteidigung des e5-Bauern mit d6. Kompakt und flexibel.', 'A solid defence of e5 with d6. Compact and flexible.', [
    ['Hanham-Variante', 'Hanham Variation', 'e4 e5 Nf3 d6 d4 Nf6 Nc3 Nbd7 Bc4 Be7 O-O O-O Qe2 c6 a4 Qc7'],
    ['Tausch auf d4', 'Exchange on d4', 'e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Be2 O-O O-O c5 Nb3 Nc6']]);
  X('petrow', 'Russische Verteidigung (Petrow)', 'Petrov’s Defence', 'C42', 'b', 2, 'Spiegelt Weiß und schlägt zurück. Sehr solide, schwer zu knacken.', 'Mirrors White and strikes back. Very solid, hard to crack.', [
    ['Hauptlinie', 'Main line', 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7 c4 Nb4 Be2 O-O Nc3 Bf5'],
    ['Steinitz-Variante', 'Steinitz Variation', 'e4 e5 Nf3 Nf6 d4 Nxe4 Bd3 d5 Nxe5 Nd7 Nxd7 Bxd7 O-O Bd6 c4 c6']]);
  X('wienergambit2', 'Wiener Partie: Nf6-Variante', 'Vienna: …Nf6 Variation', 'C26', 'w', 2, 'Scharfer Läuferangriff gegen f7 nach 2…Nf6.', 'A sharp bishop attack against f7 after 2…Nf6.', [
    ['Läufer auf c4 mit Qh5', 'Bc4 with Qh5', 'e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nd6 Bb3 Nc6 Nb5 g6 Qf3 f5 Qd5 Qe7 Nxc7+ Kd8 Nxa8 b6']]);
  X('zentrumsgambit', 'Smith-Morra-Gambit', 'Smith-Morra Gambit', 'B21', 'w', 2, 'Gegen Sizilianisch: Opfere einen Bauern für Entwicklung und Linien.', 'Against the Sicilian: sacrifice a pawn for development and open lines.', [
    ['Hauptlinie', 'Main line', 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6 O-O Nf6 Qe2 Be7 Rd1 e5']]);
  X('blackmar', 'Blackmar-Diemer-Gambit', 'Blackmar-Diemer Gambit', 'D00', 'w', 2, 'Ein Bauernopfer im Damenbauernspiel für schnellen Angriff.', 'A pawn sacrifice in the queen’s pawn game for a quick attack.', [
    ['Hauptlinie', 'Main line', 'd4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 e6 Bd3 Bb4 O-O O-O Qe2 c5']]);

  /* ---------- Sizilianisch ---------- */
  X('alapin', 'Sizilianisch: Alapin-Variante', 'Sicilian: Alapin Variation', 'B22', 'wb', 2, 'Mit c3 und d4 baust du ein Zentrum und vermeidest die Theorie des offenen Sizilianers.', 'With c3 and d4 you build a centre and avoid the heavy theory of the Open Sicilian.', [
    ['2…Nf6 3.e5', '2…Nf6 3.e5', 'e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 Bc4 Nb6 Bb5 dxe5 Nxe5 Bd7 Nxd7 Qxd7'],
    ['2…d5 3.exd5', '2…d5 3.exd5', 'e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 e6 Be2 Nc6 O-O cxd4 cxd4 Be7']]);
  X('sizgeschl', 'Sizilianisch: Geschlossen', 'Sicilian: Closed', 'B25', 'w', 2, 'Ruhiger Aufbau mit g3 und Bg2, ohne die Hauptlinien-Theorie.', 'A calm set-up with g3 and Bg2, avoiding mainline theory.', [
    ['Hauptlinie', 'Main line', 'e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 Be3 e6 Qd2 Nge7 Nge2 O-O']]);
  X('moskau', 'Sizilianisch: Moskauer Variante', 'Sicilian: Moscow Variation', 'B51', 'w', 2, 'Früher Schachtausch auf d7: ein solider Weg gegen Sizilianisch.', 'An early check and trade on d7: a solid path against the Sicilian.', [
    ['Hauptlinie', 'Main line', 'e4 c5 Nf3 d6 Bb5+ Bd7 Bxd7+ Qxd7 c4 Nc6 Nc3 Nf6 O-O g6 d4 cxd4 Nxd4 Bg7']]);
  X('rossolimo', 'Rossolimo-Variante', 'Rossolimo Variation', 'B31', 'w', 2, 'Der Läufer geht nach b5 und stört Schwarz früh, ohne schwere Theorie.', 'The bishop goes to b5 and disturbs Black early, without heavy theory.', [
    ['Hauptlinie mit …g6', 'Main line with …g6', 'e4 c5 Nf3 Nc6 Bb5 g6 Bxc6 dxc6 d3 Bg7 h3 Nf6 Nc3 Qc7']]);
  X('englangriff', 'Englischer Angriff gegen Najdorf', 'English Attack vs Najdorf', 'B90', 'w', 3, 'Be3, f3, Qd2 und lange Rochade: ein direkter Königsangriff.', 'Be3, f3, Qd2 and long castling: a direct attack on the king.', [
    ['Hauptlinie', 'Main line', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O O-O-O Nbd7 g4 b5 g5 b4 Ne2 Ne4']]);
  X('keres', 'Keres-Angriff', 'Keres Attack', 'B81', 'w', 3, 'Gegen Scheveningen: g4 stoppt …d5 und startet den Königsflügelangriff.', 'Against the Scheveningen: g4 stops …d5 and starts a kingside attack.', [
    ['Hauptlinie', 'Main line', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 d6 g4 h6 h4 Nc6 Rg1 h5 gxh5 Nxh5']]);
  X('scheveningen', 'Sizilianisch: Scheveningen', 'Sicilian: Scheveningen', 'B80', 'b', 2, 'Kleines Zentrum mit e6 und d6: flexibel, solide und voller Gegenspiel.', 'A small centre with e6 and d6: flexible, solid and full of counterplay.', [
    ['Klassisch mit Be2', 'Classical with Be2', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 d6 Be2 Be7 O-O O-O f4 Nc6 Be3 Bd7 Kh1 Qc7']]);
  X('taimanov', 'Sizilianisch: Taimanov', 'Sicilian: Taimanov', 'B46', 'b', 2, 'Springer auf c6 und Dame auf c7: elastisch und schwer zu fassen.', 'Knight on c6 and queen on c7: elastic and hard to pin down.', [
    ['Hauptlinie', 'Main line', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be3 a6 Qd2 Nf6 O-O-O Bb4 f3 Ne5']]);
  X('kan', 'Sizilianisch: Kan-Variante', 'Sicilian: Kan Variation', 'B42', 'b', 2, 'Mit …a6 hältst du alle Optionen offen.', 'With …a6 you keep all your options open.', [
    ['Mit Bd3', 'With Bd3', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Bd3 Nc6 Nxc6 bxc6 O-O d5 c4 Nf6 cxd5 cxd5 exd5 exd5']]);
  X('sweschnikow', 'Sizilianisch: Sweschnikow', 'Sicilian: Sveshnikov', 'B33', 'wb', 3, 'Schwarz akzeptiert die d5-Schwäche für aktive Figuren.', 'Black accepts the weak d5 square for active pieces.', [
    ['Hauptlinie', 'Main line', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5 Nd5 Be7 Bxf6 Bxf6 c3 O-O Nc2 Bg5 a4 bxa4 Rxa4 Bd7']]);
  X('drache2', 'Sizilianisch: Drache (beide Seiten)', 'Sicilian: Dragon (both sides)', 'B76', 'w', 3, 'Der Jugoslawische Angriff: Be3, f3, Qd2 und lange Rochade gegen den Drachen.', 'The Yugoslav Attack: Be3, f3, Qd2 and long castling against the Dragon.', [
    ['Jugoslawischer Angriff', 'Yugoslav Attack', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 Bb3 Ne5 h4 h5 Bg5 Rc5']]);

  /* ---------- Französisch / Caro-Kann / Skandinavisch / Pirc ---------- */
  X('fr_vorstoss', 'Französisch: Vorstoßvariante', 'French: Advance Variation', 'C02', 'w', 1, 'Mit e5 gewinnst du Raum. Schwarz greift die Bauernkette an.', 'With e5 you gain space. Black attacks the pawn chain.', [
    ['Hauptlinie', 'Main line', 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2 Na5 Be2 Bd7 O-O Ne7']]);
  X('fr_tarrasch', 'Französisch: Tarrasch-Variante', 'French: Tarrasch Variation', 'C03', 'wb', 2, 'Nd2 vermeidet die Fesselung und hält die Struktur flexibel.', 'Nd2 avoids the pin and keeps the structure flexible.', [
    ['3…Nf6', '3…Nf6', 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4 f6 exf6 Nxf6 Nf3 Bd6 O-O O-O'],
    ['3…c5', '3…c5', 'e4 e6 d4 d5 Nd2 c5 exd5 exd5 Ngf3 Nc6 Bb5 Bd6 dxc5 Bxc5 O-O Nge7']]);
  X('fr_tausch', 'Französisch: Tauschvariante', 'French: Exchange Variation', 'C01', 'w', 1, 'Symmetrische Struktur, wenig Theorie. Ideal gegen Französisch.', 'Symmetrical structure, little theory. Ideal against the French.', [
    ['Hauptlinie', 'Main line', 'e4 e6 d4 d5 exd5 exd5 Nf3 Bd6 Bd3 Nf6 O-O O-O Bg5 Bg4 Nbd2 Nbd7 c3 c6 Qc2 Qc7']]);
  X('fr_winawer', 'Französisch: Winawer (Hauptlinie)', 'French: Winawer (main line)', 'C18', 'wb', 3, 'Scharf und strategisch: doppelte Bauern gegen das Läuferpaar.', 'Sharp and strategic: doubled pawns against the bishop pair.', [
    ['Hauptlinie 7.Qg4', 'Main line 7.Qg4', 'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 Qc7 Qxg7 Rg8 Qxh7 cxd4 Ne2 Nbc6 f4 Bd7']]);
  X('fr_rubinstein', 'Französisch: Rubinstein', 'French: Rubinstein', 'C10', 'b', 2, 'Schwarz tauscht auf e4 und erreicht eine solide Stellung.', 'Black trades on e4 and reaches a solid position.', [
    ['Hauptlinie', 'Main line', 'e4 e6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Nf3 Ngf6 Nxf6+ Nxf6 Bd3 c5 dxc5 Bxc5 Qe2 Qc7 O-O O-O Bg5 Bd7']]);
  X('fr_tarr_s', 'Französisch: Tarrasch (Schwarz-Aufbau)', 'French: Tarrasch (Black set-up)', 'C07', 'b', 2, 'Freies Spiel mit …c5 und …Nc6: Schwarz greift das Zentrum sofort an.', 'Free play with …c5 and …Nc6: Black attacks the centre at once.', [
    ['Mit …Nc6', 'With …Nc6', 'e4 e6 d4 d5 Nd2 c5 exd5 exd5 Ngf3 Nc6 Bb5 Bd6 dxc5 Bxc5 O-O Nge7 Nb3 Bd6 Bg5 f6 Bh4 O-O']]);
  X('ck_vorstoss', 'Caro-Kann: Vorstoßvariante (Weiß)', 'Caro-Kann: Advance (White)', 'B12', 'w', 1, 'Raumgewinn mit e5 und ein klares Spiel gegen die Läuferentwicklung.', 'Gain space with e5 and clear play against the bishop development.', [
    ['Hauptlinie', 'Main line', 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 Ne7 O-O h6 Nbd2 Nd7 Nb3 Ng6 Bd3 Bxd3 Qxd3']]);
  X('ck_panov', 'Caro-Kann: Panov-Angriff', 'Caro-Kann: Panov Attack', 'B13', 'wb', 2, 'Isolierter Damenbauer gegen aktive Figuren. Lehrreich und scharf.', 'An isolated queen’s pawn against active pieces. Instructive and sharp.', [
    ['Hauptlinie', 'Main line', 'e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Bb4 Bd3 dxc4 Bxc4 O-O O-O Nc6 Bg5 h6']]);
  X('ck_klassisch', 'Caro-Kann: Klassisch (Weiß)', 'Caro-Kann: Classical (White)', 'B18', 'w', 2, 'Schwarz entwickelt den Läufer früh. Du spielst auf Raum und Königsangriff.', 'Black develops the bishop early. You play for space and a kingside attack.', [
    ['Hauptlinie', 'Main line', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6']]);
  X('sk_weiss', 'Skandinavisch (Weiß)', 'Scandinavian (White)', 'B01', 'w', 1, 'Nimm den Bauern zurück und entwickle mit Tempo auf Dame.', 'Take back the pawn and develop with tempo against the queen.', [
    ['3.Nc3 Qa5', '3.Nc3 Qa5', 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6 Qe2 Bb4 O-O Bxc3 Bxc3 Qc7']]);
  X('sk_qd6', 'Skandinavisch: …Qd6', 'Scandinavian: …Qd6', 'B01', 'b', 1, 'Die Dame geht nach d6, wo sie sicher steht und das Zentrum kontrolliert.', 'The queen goes to d6, where she is safe and controls the centre.', [
    ['Hauptlinie', 'Main line', 'e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 Nf3 a6 Be2 Bg4 O-O c6']]);
  X('sk_nf6', 'Skandinavisch: Moderne Variante', 'Scandinavian: Modern Variation', 'B01', 'b', 2, 'Schwarz nimmt mit dem Springer zurück, Dame bleibt zu Hause.', 'Black recaptures with the knight, the queen stays home.', [
    ['Hauptlinie', 'Main line', 'e4 d5 exd5 Nf6 d4 Nxd5 Nf3 g6 Be2 Bg7 O-O O-O c4 Nb6 Nc3 Nc6 Be3 Bg4']]);
  X('pirc_oest', 'Pirc: Österreichischer Angriff', 'Pirc: Austrian Attack', 'B09', 'w', 3, 'Mit f4 baust du ein riesiges Zentrum und greifst am Königsflügel an.', 'With f4 you build a huge centre and attack on the kingside.', [
    ['Hauptlinie', 'Main line', 'e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O Bd3 Na6 O-O c5']]);
  X('pirc_150', 'Pirc: 150-Angriff', 'Pirc: 150 Attack', 'B07', 'w', 2, 'Be3, Qd2 und lange Rochade: ein bewährtes Angriffssystem.', 'Be3, Qd2 and long castling: a proven attacking system.', [
    ['Hauptlinie', 'Main line', 'e4 d6 d4 Nf6 Nc3 g6 Be3 Bg7 Qd2 O-O O-O-O c6 f3 b5']]);
  X('alekhine_v', 'Aljechin: Vierbauernangriff', 'Alekhine: Four Pawns Attack', 'B03', 'wb', 3, 'Weiß baut ein gewaltiges Bauernzentrum, Schwarz greift es an.', 'White builds a huge pawn centre, Black attacks it.', [
    ['Hauptlinie', 'Main line', 'e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 f4 dxe5 fxe5 Nc6 Be3 Bf5 Nc3 e6 Nf3 Be7 Be2 O-O O-O f6']]);
  X('modern', 'Moderne Verteidigung', 'Modern Defence', 'B06', 'b', 2, 'Der Läufer geht nach g7, das Zentrum wird später angegriffen.', 'The bishop goes to g7, the centre is attacked later.', [
    ['Gegen Weiß mit Qd2', 'Against White with Qd2', 'e4 g6 d4 Bg7 Nc3 d6 Be3 a6 Qd2 b5 f3 Nd7 Bd3 Bb7 Nge2 Ngf6 O-O-O']]);

  /* ---------- Damenbauernspiele ---------- */
  X('colle', 'Colle-System', 'Colle System', 'D05', 'w', 1, 'Ein ruhiger, planbarer Aufbau mit e3, Ld3 und späterem e4-Durchbruch.', 'A calm, plannable set-up with e3, Bd3 and a later e4 break.', [
    ['Colle-Zukertort', 'Colle-Zukertort', 'd4 d5 Nf3 Nf6 e3 e6 Bd3 c5 b3 Nc6 O-O Bd6 Bb2 O-O Nbd2 Qe7'],
    ['Colle mit c3', 'Colle with c3', 'd4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 Nbd2 Bd6 O-O O-O dxc5 Bxc5 e4 dxe4 Nxe4 Be7']]);
  X('veresov', 'Veresov-Eröffnung', 'Veresov Opening', 'D01', 'w', 2, 'Früher Läuferausfall nach g5 und Angriff über die Dame.', 'An early bishop sortie to g5 and an attack via the queen.', [
    ['Hauptlinie', 'Main line', 'd4 d5 Nc3 Nf6 Bg5 Nbd7 f3 c6 Qd2 e6 O-O-O Be7 Nh3']]);
  X('jobava', 'Jobava-London', 'Jobava London', 'D00', 'w', 2, 'Die aggressive Form des Londoner Systems mit Nc3 und Läufer auf f4.', 'The aggressive form of the London System with Nc3 and the bishop on f4.', [
    ['Gegen …c6 und …Bf5', 'Against …c6 and …Bf5', 'd4 d5 Nc3 Nf6 Bf4 c6 Nf3 Bf5 Nh4 Bg4 h3 Bh5 g4 Bg6 Nxg6 hxg6']]);
  X('dg_abgelehnt', 'Damengambit abgelehnt', 'Queen’s Gambit Declined', 'D37', 'w', 2, 'Der Klassiker auf dem Weg zu einem kleinen, stabilen Vorteil.', 'The classic route to a small, stable advantage.', [
    ['Hauptlinie mit Bg5', 'Main line with Bg5', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6 cxd5 Nxd5 Bxe7 Qxe7 Nxd5 exd5 Rc1 Be6'],
    ['Tauschvariante', 'Exchange Variation', 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Qc2 O-O Nge2 Re8 O-O Nf8']]);
  X('slaw_w', 'Slawisch (Weiß)', 'Slav Defence (White)', 'D15', 'w', 2, 'Gegen die Slawische Verteidigung: Entwickle aktiv und nutze c4.', 'Against the Slav: develop actively and use the c4 pawn.', [
    ['Hauptlinie mit a4', 'Main line with a4', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O Nbd7 Qe2 Bg6 e4 O-O']]);
  X('meran', 'Semi-Slawisch: Meran-System', 'Semi-Slav: Meran', 'D45', 'wb', 3, 'Schwarz schafft sich Gegenspiel mit …b5 und …c5.', 'Black creates counterplay with …b5 and …c5.', [
    ['Hauptlinie', 'Main line', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5 Bd3 Bb7 O-O a6 e4 c5']]);
  X('kat_geschl', 'Katalanisch: Geschlossen', 'Catalan: Closed', 'E06', 'w', 2, 'Der Fianchetto-Läufer drückt auf die lange Diagonale.', 'The fianchetto bishop presses on the long diagonal.', [
    ['Hauptlinie', 'Main line', 'd4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2 a6 a4 Bd7 Qxc4 Bc6 Bg5 Bd5']]);
  X('nimzo_saem', 'Nimzo-Indisch: Sämisch', 'Nimzo-Indian: Sämisch', 'E24', 'w', 3, 'Weiß nimmt das Läuferpaar und bekommt ein großes Zentrum.', 'White takes the bishop pair and gets a big centre.', [
    ['Hauptlinie', 'Main line', 'd4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 c5 e3 Nc6 Bd3 O-O Ne2 b6 e4 Ne8 O-O Ba6']]);
  X('nimzo_klass', 'Nimzo-Indisch: Klassisch (Qc2)', 'Nimzo-Indian: Classical (Qc2)', 'E32', 'wb', 3, 'Die Dame deckt c3, damit keine Doppelbauern entstehen.', 'The queen covers c3 so no doubled pawns arise.', [
    ['Hauptlinie', 'Main line', 'd4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 b6 Bg5 Bb7 e3 d6 f3 Nbd7 Ne2 Rc8']]);
  X('ki_klass', 'Königsindisch: Klassisch', 'King’s Indian: Classical', 'E92', 'wb', 3, 'Weiß am Damenflügel, Schwarz am Königsflügel: ein Wettrennen.', 'White on the queenside, Black on the kingside: a race.', [
    ['Hauptlinie', 'Main line', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Ne1 Nd7 Be3 f5 f3 f4 Bf2 g5']]);
  X('ki_saem', 'Königsindisch: Sämisch', 'King’s Indian: Sämisch', 'E80', 'wb', 3, 'Mit f3 stützt Weiß e4 und baut ein breites Zentrum.', 'With f3 White supports e4 and builds a broad centre.', [
    ['Hauptlinie', 'Main line', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5 Nge2 c6 Qd2 Nbd7']]);
  X('ki_fianc', 'Königsindisch: Fianchetto', 'King’s Indian: Fianchetto', 'E62', 'wb', 2, 'Beide Läufer auf der langen Diagonale: ruhiges, strategisches Spiel.', 'Both bishops on the long diagonal: calm, strategic play.', [
    ['Hauptlinie', 'Main line', 'd4 Nf6 c4 g6 g3 Bg7 Bg2 O-O Nc3 d6 Nf3 Nbd7 O-O e5 e4 c6 h3 Qb6']]);
  X('gruenfeld', 'Grünfeld-Indisch: Tauschvariante', 'Grünfeld: Exchange Variation', 'D85', 'wb', 3, 'Schwarz greift das große weiße Zentrum von der Seite an.', 'Black attacks White’s big centre from the side.', [
    ['Hauptlinie', 'Main line', 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Rb1 O-O Be2 cxd4 cxd4 Qa5+ Bd2 Qxa2 O-O']]);
  X('benoni', 'Modernes Benoni', 'Modern Benoni', 'A70', 'wb', 3, 'Asymmetrisch und scharf: Schwarz spielt auf Gegenspiel am Damenflügel.', 'Asymmetrical and sharp: Black plays for queenside counterplay.', [
    ['Hauptlinie', 'Main line', 'd4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 Bg7 Be2 O-O O-O Re8 Nd2 Na6 f3 Nc7 a4 b6 Nc4 Ba6']]);
  X('benko', 'Benkö-Gambit', 'Benko Gambit', 'A57', 'b', 3, 'Ein Bauernopfer für Druck auf der a- und b-Linie.', 'A pawn sacrifice for pressure on the a- and b-files.', [
    ['Angenommen', 'Accepted', 'd4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 Bxa6 Nc3 d6 e4 Bxf1 Kxf1 g6 g3 Bg7 Kg2 O-O Nf3 Nbd7']]);
  X('damenindisch', 'Damenindische Verteidigung', 'Queen’s Indian Defence', 'E15', 'b', 2, 'Der Läufer geht nach b7 und kontrolliert e4. Sehr solide.', 'The bishop goes to b7 and controls e4. Very solid.', [
    ['Mit Fianchetto', 'With the fianchetto', 'd4 Nf6 c4 e6 Nf3 b6 g3 Ba6 b3 Bb4+ Bd2 Be7 Bg2 c6 Bc3 d5 Ne5 Nfd7']]);
  X('bogo', 'Bogo-Indische Verteidigung', 'Bogo-Indian Defence', 'E11', 'b', 2, 'Früher Schach auf b4 mit flexiblem Aufbau.', 'An early check on b4 with a flexible set-up.', [
    ['Hauptlinie', 'Main line', 'd4 Nf6 c4 e6 Nf3 Bb4+ Bd2 Qe7 g3 Nc6 Nc3 Bxc3 Bxc3 Ne4 Rc1 O-O Bg2 d6']]);
  X('albin', 'Albin-Gegengambit', 'Albin Counter-Gambit', 'D08', 'b', 3, 'Ein Bauernopfer gegen das Damengambit für schnelle Aktivität.', 'A pawn sacrifice against the Queen’s Gambit for quick activity.', [
    ['Hauptlinie', 'Main line', 'd4 d5 c4 e5 dxe5 d4 Nf3 Nc6 g3 Be6 Nbd2 Qd7']]);
  X('holl_sw', 'Holländisch: Leningrader Variante', 'Dutch: Leningrad Variation', 'A87', 'b', 3, 'Der Läufer auf g7 zielt auf die lange Diagonale. Kampfbetont.', 'The bishop on g7 aims along the long diagonal. Combative.', [
    ['Hauptlinie', 'Main line', 'd4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6 Nc3 Qe8 d5 Na6']]);
  X('holl_w', 'Holländisch (Weiß): Stonewall-Gegner', 'Dutch (White): vs Stonewall', 'A90', 'w', 2, 'Gegen den Stonewall: Fianchetto und ruhiger Druck.', 'Against the Stonewall: fianchetto and quiet pressure.', [
    ['Hauptlinie', 'Main line', 'd4 f5 g3 Nf6 Bg2 e6 Nf3 d5 O-O Bd6 c4 c6 Nc3 O-O Qc2 Qe8 Bg5 Nbd7']]);

  /* ---------- Flankeneröffnungen ---------- */
  X('eng_vier', 'Englisch: Vierspringer', 'English: Four Knights', 'A28', 'w', 2, 'Symmetrisch, aber Weiß hat den Zug. Flexibel und strategisch.', 'Symmetrical, but White has the move. Flexible and strategic.', [
    ['Hauptlinie', 'Main line', 'c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6 O-O Be7 d3 O-O a3 Be6 b4 f6 Bb2 Qd7']]);
  X('eng_sym', 'Englisch: Symmetrisch', 'English: Symmetrical', 'A30', 'w', 2, 'Beide Seiten spiegeln sich. Es kommt auf präzise Pläne an.', 'Both sides mirror each other. Precise plans decide.', [
    ['Hauptlinie', 'Main line', 'c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 Nf3 e6 O-O Nge7 d3 O-O a3 d5 cxd5 Nxd5 Nxd5 exd5']]);
  X('reti', 'Réti-Eröffnung', 'Réti Opening', 'A09', 'w', 2, 'Hypermodern: Du kontrollierst das Zentrum mit Figuren statt Bauern.', 'Hypermodern: you control the centre with pieces rather than pawns.', [
    ['Réti-Gambit', 'Réti Gambit', 'Nf3 d5 c4 d4 e3 Nc6 exd4 Nxd4 Nxd4 Qxd4 Nc3 e5'],
    ['Mit Fianchetto', 'With fianchetto', 'Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3 O-O Nbd2 c5 e4 Nc6 Re1 b5']]);
  X('bird', 'Bird-Eröffnung', 'Bird’s Opening', 'A02', 'w', 2, 'Mit f4 kontrollierst du e5 und baust einen Königsangriff auf.', 'With f4 you control e5 and build a kingside attack.', [
    ['Hauptlinie', 'Main line', 'f4 d5 Nf3 Nf6 e3 g6 Be2 Bg7 O-O O-O d3 c5 Qe1 Nc6 Nc3 Qb6'],
    ['From-Gambit', 'From’s Gambit', 'f4 e5 fxe5 d6 exd6 Bxd6 Nf3 g5 d4 g4 Ne5 Bxe5']]);
  X('larsen', 'Larsen-Eröffnung (1.b3)', 'Larsen’s Opening (1.b3)', 'A01', 'w', 2, 'Der Läufer auf b2 kontrolliert die lange Diagonale.', 'The bishop on b2 controls the long diagonal.', [
    ['Hauptlinie', 'Main line', 'b3 e5 Bb2 Nc6 e3 d5 Bb5 Bd6 f4 Qh4+ g3 Qh3 Bf1 Qh6 Nf3 Nf6']]);

  /* ---------- Fallen ---------- */
  X('falle_w', 'Eröffnungsfallen (mit Weiß)', 'Opening Traps (as White)', 'T01', 'w', 1, 'Klassische Fallen, in die Gegner immer wieder tappen.', 'Classic traps opponents keep falling into.', [
    ['Légals Matt', 'Légal’s Mate', 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#'],
    ['Schäfermatt', 'Scholar’s Mate', 'e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#']]);
  X('falle_b', 'Eröffnungsfallen (mit Schwarz)', 'Opening Traps (as Black)', 'T02', 'b', 1, 'Lerne, wie du Gegner überlistest und selbst nicht hineinfällst.', 'Learn how to outwit opponents and not fall in yourself.', [
    ['Blackburne-Shilling-Falle', 'Blackburne Shilling Gambit', 'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#'],
    ['Elefantenfalle', 'Elephant Trap', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8'],
    ['Narrenmatt', 'Fool’s Mate', 'f3 e5 g4 Qh4#']]);

  /* ---------- Zusätzliche Linien für bestehende Eröffnungen ---------- */
  var ADD = {
    spanisch: [
      ['Marshall-Gambit', 'Marshall Attack', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6 d4 Bd6 Re1 Qh4 g3 Qh3 Be3 Bg4 Qd3 Rae8 Nd2 Re6'],
      ['Offene Variante', 'Open Variation', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 b5 Bb3 d5 dxe5 Be6 c3 Be7 Nbd2 O-O Bc2 Bf5 Nxe4 dxe4 Nd4 Bg6'],
      ['Breyer-Variante', 'Breyer Variation', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7 Nbd2 Bb7 Bc2 Re8 Nf1 Bf8 Ng3 g6 a4 c5 d5 c4'],
      ['Tschigorin-Variante', 'Chigorin Variation', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5 Bc2 c5 d4 Qc7 Nbd2 cxd4 cxd4 Nc6 Nb3 a5 Be3 a4 Nbd2 Bd7'],
      ['Anti-Marshall', 'Anti-Marshall', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O h3 Bb7 d3 d6 c3 Na5 Bc2 c5 Nbd2 Qc7']
    ],
    italienisch: [
      ['Giuoco Pianissimo mit Nbd2', 'Giuoco Pianissimo with Nbd2', 'e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 c3 d6 O-O O-O Re1 a6 Nbd2 Ba7 Nf1 Be6 Bb3 Bxb3 Qxb3'],
      ['Moderne Variante mit a4', 'Modern line with a4', 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 a6 O-O d6 a4 h6 h3 O-O']
    ],
    schottisch: [
      ['Mieses-Variante', 'Mieses Variation', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Ba6']
    ],
    koenigsgambit: [
      ['Kieseritzky-Gambit', 'Kieseritzky Gambit', 'e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6 Bc4 d5 exd5 Bd6 d4 Nh5']
    ],
    london: [
      ['Gegen …Bf5 und …e6', 'Against …Bf5 and …e6', 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3 O-O Bd3 b6 Ne5 Bb7'],
      ['Gegen …c5 und …Qb6', 'Against …c5 and …Qb6', 'd4 d5 Bf4 c5 e3 Nc6 c3 Qb6 Qb3 c4 Qxb6 axb6 Nd2 Nf6 Ngf3 Bf5']
    ],
    katalanisch: [
      ['Geschlossene Variante', 'Closed variation', 'd4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2 a6 Qxc4 b5 Qc2 Bb7']
    ],
    najdorf: [
      ['Hauptvariante mit 6.Be2', 'Main line with 6.Be2', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O Be3 Be6 f4 exf4 Rxf4 Nc6'],
      ['6.Lg5 e6 7.f4', '6.Bg5 e6 7.f4', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Be7 Qf3 Qc7 O-O-O Nbd7 g4 b5 Bxf6 Nxf6 g5 Nd7 f5 Qc5']
    ],
    englisch: [
      ['Mit …Nf6 und g3', 'With …Nf6 and g3', 'c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6 Nf3 Nc6 O-O Be7 d3 O-O']
    ]
  };

  /* ---------- Zusammenführen ---------- */
  var byId = {}; D.openings.forEach(function (o) { byId[o.id] = o; });
  Object.keys(ADD).forEach(function (id) {
    var o = byId[id]; if (!o) return;
    ADD[id].forEach(function (l) { o.lines.push({ n: l[0], n_en: l[1], m: l[2] }); });
  });
  N.forEach(function (o) { if (!byId[o.id]) { D.openings.push(o); byId[o.id] = o; } });
  D.openings.forEach(function (o) {
    o.lines.forEach(function (l) { if (!l.moves) l.moves = D.parseLine(l.m); });
    if (!o.eloHint) { o.eloHint = ['Anfänger', 'Fortgeschritten', 'Experte'][o.level - 1]; o.eloHint_en = ['Beginner', 'Intermediate', 'Expert'][o.level - 1]; }
  });
})(typeof globalThis !== 'undefined' ? globalThis : self);
