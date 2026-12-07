/* Königsweg – Eröffnungen, Bots, Zeitmodi */
(function (G) {
  'use strict';

  /* Notation: Züge in SAN, Kommentar optional in {geschweiften Klammern} direkt hinter dem Zug. */
  var O = [
    /* ================= WEISS ================= */
    {
      id: 'italienisch', name: 'Italienische Partie', eco: 'C50', side: 'w', level: 1,
      idea: 'Schnelle Entwicklung, Druck auf f7 und ein flexibles Zentrum mit c3 und d4.',
      plans: ['Läufer auf c4 zielt auf f7 – den schwächsten Punkt im schwarzen Lager.', 'Mit c3 und d4 baust du ein starkes Bauernzentrum auf.', 'Früh rochieren und die Türme ins Zentrum bringen.'],
      lines: [
        { n: 'Giuoco Pianissimo', m: 'e4{Du beanspruchst das Zentrum und öffnest Linien für Läufer und Dame.} e5{Schwarz antwortet symmetrisch.} Nf3{Entwicklung mit Tempo: Der Springer greift e5 an.} Nc6{Schwarz verteidigt den Bauern und entwickelt.} Bc4{Der Läufer zielt auf f7. Das ist die Idee der Italienischen Partie.} Bc5{Schwarz spiegelt und zielt auf f2.} c3{Bereitet d4 vor. Jetzt soll das Zentrum fallen.} Nf6{Schwarz greift e4 an.} d3{Die ruhige Hauptlinie: Du stützt e4 und hältst alles zusammen.} d6 O-O{Rochade bringt den König in Sicherheit.} O-O Re1{Der Turm deckt e4 und unterstützt später einen Vorstoß im Zentrum.} a6 a4{Verhindert b5 und hält den Läufer auf der Diagonale.}' },
        { n: 'Angriffsvariante mit d4', m: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4{Der sofortige Zentrumsdurchbruch. Scharf, aber riskant für beide.} exd4 cxd4{Du hast jetzt ein volles Bauernzentrum.} Bb4+{Schach! Schwarz zwingt dich zu einer Entscheidung.} Bd2{Der ruhige Block. Du opferst nichts, solltest aber auf Nxe4 achten.} Bxd2+ Nbxd2{Wichtig: Mit dem Springer, nicht der Dame. Die Entwicklung bleibt harmonisch.} d5{Schwarz bricht im Zentrum durch.} exd5 Nxd5 Qb3{Doppelangriff auf d5 und f7. Taktik pur.} Nce7{Schwarz verteidigt, aber lässt dir die Initiative.} O-O O-O' }
      ]
    },
    {
      id: 'spanisch', name: 'Spanische Partie', eco: 'C60', side: 'w', level: 2,
      idea: 'Die Königin der Eröffnungen: Du setzt den Springer unter Druck, der e5 verteidigt.',
      plans: ['Du erzeugst dauerhaften Druck auf das Zentrum von Schwarz.', 'Nach c3 und d4 bist du bereit für ein langes Positionsspiel mit Bauernhebeln.', 'Viele Varianten ergeben Stellungen mit kleinem, aber stabilem Vorteil.'],
      lines: [
        { n: 'Geschlossene Hauptvariante', m: 'e4 e5 Nf3 Nc6 Bb5{Der Läufer greift den Springer an, der e5 deckt. Indirekter Druck auf e5.} a6{Schwarz fragt den Läufer sofort.} Ba4{Du hältst die Spannung und behältst die Diagonale.} Nf6 O-O{Du lässt e4 bewusst stehen: Nxe4 wird mit Re1 beantwortet.} Be7 Re1{Der Turm deckt e4 und bereitet d4 vor.} b5{Schwarz vertreibt den Läufer.} Bb3 d6 c3{Platz für den Läufer und die Basis für d4.} O-O h3{Verhindert Lg4, ein wichtiges Warte- und Vorbeugezug.} Na5{Schwarz will den Läufer b3 abtauschen.} Bc2 c5 d4{Jetzt greifst du im Zentrum an.} Qc7' },
        { n: 'Abtauschvariante', m: 'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6{Du gibst den Läufer, um die Bauernstruktur von Schwarz zu zerstören.} dxc6 O-O{Rochade, bevor sich etwas ändert.} f6 d4{Du öffnest das Zentrum. Mit der besseren Bauernstruktur gehst du in ein günstiges Endspiel.} exd4 Nxd4 c5 Nb3 Qxd1 Rxd1 Bg4{Schwarz entwickelt aktiv.} f3 Be6 Nc3 Ne7' }
      ]
    },
    {
      id: 'schottisch', name: 'Schottische Partie', eco: 'C45', side: 'w', level: 1,
      idea: 'Du öffnest sofort das Zentrum und gewinnst Raum durch Tempo.',
      plans: ['Der d-Bauer wird getauscht, damit deine Figuren offene Linien bekommen.', 'Du steuerst auf frühe Aktivität statt auf lange Manöver.', 'Gut für Spieler, die Klarheit lieben.'],
      lines: [
        { n: 'Hauptvariante', m: 'e4 e5 Nf3 Nc6 d4{Du öffnest das Zentrum. Nach exd4 hast du Tempo.} exd4 Nxd4{Der Springer steht prächtig im Zentrum.} Nf6 Nxc6{Du zerstörst die schwarze Bauernstruktur.} bxc6 e5{Tempogewinn! Die Dame von Schwarz muss reagieren.} Qe7 Qe2{Du hältst e5 und greifst den Springer an.} Nd5 c4{Der Springer wird vertrieben.} Ba6{Schwarz zielt auf deine Dame.} b3 g6 f4{Du stützt e5 und baust Raum auf.} Bg7' },
        { n: 'Läufervariante', m: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4{Statt zu schlagen, entwickelst du mit Angriffsgeist. Das ist ein Gambit mit viel Spiel.} Nf6 e5{Du greifst den Springer an.} d5 Bb5 Ne4 Nxd4 Bd7 Bxc6 bxc6 O-O Be7 f3' }
      ]
    },
    {
      id: 'evans', name: 'Evans-Gambit', eco: 'C51', side: 'w', level: 3,
      idea: 'Ein Bauernopfer für Tempo und ein riesiges Zentrum. Taktisch, mutig, unterhaltsam.',
      plans: ['Mit b4 lenkst du den Läufer ab, damit du c3 und d4 mit Tempo spielen kannst.', 'Die Entwicklungsvorsprung ist dein Kapital.', 'Behalte deine Figuren aktiv und lass Schwarz nicht zur Ruhe kommen.'],
      lines: [
        { n: 'Hauptvariante', m: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4{Das Gambit. Du opferst einen Bauern für Tempo.} Bxb4 c3{Du greifst den Läufer an und baust das Zentrum auf.} Ba5{Der Läufer behält die Diagonale.} d4{Das Zentrum steht, du bist klar voraus in der Entwicklung.} exd4 O-O{Du rochierst und lässt Schwarz den Bauern. Es geht um den Angriff.} Nge7{Schwarz bleibt solide.} Ng5{Drohung Lxf7 und Dh5.} O-O Qh5 d5' }
      ]
    },
    {
      id: 'koenigsgambit', name: 'Königsgambit', eco: 'C30', side: 'w', level: 3,
      idea: 'Das klassische romantische Gambit: Bauernopfer für Linien am Königsflügel und schnellen Angriff.',
      plans: ['f4 öffnet die f-Linie für deinen Turm.', 'Du willst das Zentrum mit d4 erobern.', 'Der König ist exponiert, also brauchst du Tempo.'],
      lines: [
        { n: 'Königsläufer-Gambit', m: 'e4 e5 f4{Das Königsgambit: ein Bauernopfer für Aktivität und Zentrum.} exf4 Nf3{Du verhinderst Dh4+ und entwickelst.} g5{Schwarz hält den Bauern fest.} h4{Du greifst die Bauernkette an.} g4 Ne5{Der Springer stürmt vor. Sehr scharf.} Nf6 Bc4 d5 exd5 Bd6 d4 Nh5 O-O' },
        { n: 'Falsches Annehmen', m: 'e4 e5 f4 Bc5{Schwarz lehnt ab und greift f2 an.} Nf3 d6 c3{Du bereitest d4 vor.} Nf6 fxe5 dxe5 Nxe5 Nxe4{Pass auf auf Dh5.} Qe2 Bd4 Qxe4 Bxe5' }
      ]
    },
    {
      id: 'wiener', name: 'Wiener Partie', eco: 'C25', side: 'w', level: 2,
      idea: 'Flexibel und kämpferisch: f4 kommt später, du entwickelst erst und behältst Optionen.',
      plans: ['Nc3 bereitet f4 vor, ohne sofort zu viel zu verraten.', 'Du hast die Wahl zwischen ruhigem Aufbau und Angriff.', 'Schwarz muss genau spielen.'],
      lines: [
        { n: 'Wiener Gambit', m: 'e4 e5 Nc3{Entwicklung und Kontrolle über e4, d5.} Nf6 f4{Jetzt kommt der Vorstoß.} d5{Schwarz schlägt zurück im Zentrum.} fxe5 Nxe4 Nf3{Du entwickelst und hältst die Initiative.} Be7 d4 O-O Bd3 f5 exf6 Bxf6 O-O' },
        { n: 'Ruhige Linie', m: 'e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Na5 Nge2 Nxc4 dxc4 Bc5 O-O d6' }
      ]
    },
    {
      id: 'london', name: 'Londoner System', eco: 'D02', side: 'w', level: 1,
      idea: 'Ein solides, leicht lernbares System: Du spielst fast immer die gleichen Züge, egal was Schwarz tut.',
      plans: ['Läufer nach f4, Bauern nach e3 und c3, Springer nach d2 und f3.', 'Der Aufbau ist sicher und flexibel.', 'Später greifst du mit e4 oder dem Königsangriff an.'],
      lines: [
        { n: 'Standardaufbau', m: 'd4{Zentrumsbauer. Du bereitest den Aufbau vor.} d5 Bf4{Der Läufer kommt vor die Bauernkette. Das ist die Idee des Systems.} Nf6 e3{Du öffnest den Weg für den Läufer und deckst d4.} e6 Nf3 Bd6{Schwarz will den Läufer abtauschen.} Bg3{Du behältst den Läufer. Er wird nach h4 gehen, falls nötig.} O-O Nbd2{Der Springer deckt c4 und steht flexibel.} c5 c3{Du stützt d4.} Nc6 Bd3{Der Läufer zielt auf den Königsflügel.} Qe7 Qe2' },
        { n: 'Gegen Königsindisch-Aufbau', m: 'd4 Nf6 Nf3 g6 Bf4 Bg7 e3 O-O h3{Der Läufer braucht ein Rückzugsfeld.} d6 Be2 Nbd7 O-O' }
      ]
    },
    {
      id: 'damengambit', name: 'Damengambit (angenommen)', eco: 'D20', side: 'w', level: 2,
      idea: 'Du opferst scheinbar einen Bauern, bekommst ihn aber zurück und hast das bessere Zentrum.',
      plans: ['Nach dxc4 bekommst du ein breites Zentrum mit e3 und Lxc4.', 'Spiele schnell und rochiere früh.', 'Nutze die offene Dame-Linie.'],
      lines: [
        { n: 'Hauptvariante', m: 'd4 d5 c4{Das Damengambit. Du bietest einen Bauern an, den Schwarz nicht halten kann.} dxc4 Nf3 Nf6 e3{Du öffnest den Läufer und holst c4 zurück.} e6 Bxc4{Der Bauer ist zurück, und du hast das bessere Zentrum.} c5 O-O a6 Qe2 b5 Bb3 Nc6 Rd1 Qc7' }
      ]
    },
    {
      id: 'katalanisch', name: 'Katalanische Eröffnung', eco: 'E00', side: 'w', level: 3,
      idea: 'Ein langer Läufer auf g2 übt Druck auf Schwarz aus und macht Bauernzugewinn möglich.',
      plans: ['Der Fianchetto-Läufer wirkt auf der langen Diagonale.', 'Du gewinnst das Bauernopfer meist zurück.', 'Strategisch, geduldig, ideal für Positionsspieler.'],
      lines: [
        { n: 'Offene Katalanische', m: 'd4 Nf6 c4 e6 g3{Der Fianchetto. Läufer g2 wird zum Monster.} d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2{Die Dame holt c4 zurück.} a6 Qxc4 b5 Qc2 Bb7 Bd2' }
      ]
    },
    {
      id: 'trompowsky', name: 'Trompowsky', eco: 'A45', side: 'w', level: 2,
      idea: 'Überraschungswaffe: Der Läufer greift früh den Springer an und bringt Schwarz aus der Theorie.',
      plans: ['Lg5 zielt auf Sf6 und stört die Entwicklung.', 'Du bekommst häufig das Läuferpaar.', 'Schwarz muss sofort Entscheidungen treffen.'],
      lines: [
        { n: 'Hauptlinie', m: 'd4 Nf6 Bg5{Du greifst den Springer an. Die Trompowsky-Idee.} Ne4 Bf4{Du ziehst dich zurück und attackierst nichts, aber du kontrollierst das Zentrum.} c5 f3 Qa5+ c3 Nf6 d5 Qb6 Qc2 e6 e4' }
      ]
    },
    {
      id: 'englisch', name: 'Englische Eröffnung', eco: 'A20', side: 'w', level: 2,
      idea: 'Flankenstart mit c4: Du kontrollierst d5 und kannst flexibel in viele Systeme einlenken.',
      plans: ['Spiele g3, Lg2 und Springer nach c3 und f3.', 'Greife später mit d4 im Zentrum an.', 'Wirkt wie eine Sizilianische mit vertauschten Farben.'],
      lines: [
        { n: 'Umgekehrt Sizilianisch', m: 'c4{Ein Flankenbauer, der d5 kontrolliert.} e5 Nc3 Nf6 Nf3 Nc6 g3{Fianchetto, bekannt aus dem Katalanischen.} d5 cxd5 Nxd5 Bg2 Nb6 O-O Be7 d3 O-O' }
      ]
    },
    {
      id: 'kia', name: 'Königsindischer Angriff', eco: 'A07', side: 'w', level: 1,
      idea: 'Ein flexibles System mit g3, Lg2 und d3, das gegen fast alles funktioniert.',
      plans: ['Du entwickelst immer gleich: g3, Lg2, O-O, d3, Sbd2, e4.', 'Der Plan ist der Vorstoß mit e4 und danach ein Angriff am Königsflügel.', 'Leicht zu lernen, schwer zu knacken.'],
      lines: [
        { n: 'Standard', m: 'Nf3{Flexibel, schützt e5-Felder.} d5 g3 Nf6 Bg2 e6 O-O Be7 d3{Der Aufbau steht: Du bereitest e4 vor.} O-O Nbd2 c5 e4 Nc6 Re1' }
      ]
    },

    /* ================= SCHWARZ ================= */
    {
      id: 'najdorf', name: 'Sizilianisch: Najdorf', eco: 'B90', side: 'b', level: 3,
      idea: 'Die schärfste Waffe gegen 1.e4: Du kämpfst um Gewinn, nicht um Remis.',
      plans: ['Mit a6 nimmst du Weiß b5 weg und bereitest b5 vor.', 'Du spielst auf Gegenangriff am Damenflügel.', 'Vorsicht, die Theorie ist riesig.'],
      lines: [
        { n: 'Englischer Angriff', m: 'e4 c5{Die Sizilianische: Du kämpfst sofort um das Zentrum.} Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6{Das Najdorf: a6 verhindert Sb5 und Lb5 und bereitet b5 vor.} Be3 e5{Du vertreibst den Springer.} Nb3 Be6 f3 Be7 Qd2 O-O O-O-O Nbd7 g4 b5 g5 b4 Ne2 Ne8' },
        { n: 'Gegen Lg5', m: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5{Weiß pinnt den Springer.} e6 f4 Be7 Qf3 Qc7 O-O-O Nbd7 g4 b5 Bxf6 Nxf6 g5 Nd7' }
      ]
    },
    {
      id: 'drache', name: 'Sizilianisch: Drache', eco: 'B70', side: 'b', level: 3,
      idea: 'Der Läufer auf g7 ist wie ein Drachen auf der langen Diagonale. Gefährlich für beide Seiten.',
      plans: ['Du baust die Fianchetto-Stellung auf und rochierst.', 'Dein Gegenspiel kommt am Damenflügel mit der c-Linie.', 'Das Spiel wird schnell sehr taktisch.'],
      lines: [
        { n: 'Jugoslawischer Angriff', m: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6{Der Drache beginnt: Läufer geht nach g7.} Be3 Bg7 f3 O-O Qd2 Nc6 Bc4{Weiß zielt auf die Königsstellung.} Bd7 O-O-O Rc8 Bb3 Ne5 h4 h5' }
      ]
    },
    {
      id: 'franzoesisch', name: 'Französische Verteidigung', eco: 'C00', side: 'b', level: 2,
      idea: 'Solide Struktur und Konter: e6 und d5 bilden eine Bauernkette, du greifst später mit c5 an.',
      plans: ['Der Läufer auf c8 ist deine Sorgenfigur. Befreie ihn früh.', 'Greife die Kette d4 mit c5 an.', 'Typisch sind Hebel mit f6 am Königsflügel.'],
      lines: [
        { n: 'Klassische Variante', m: 'e4 e6{Die Französische: solide Basis.} d4 d5{Du forderst das Zentrum heraus.} Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7 f4 O-O Nf3 c5 Qd2 Nc6{Du greifst d4 an.}' },
        { n: 'Winawer', m: 'e4 e6 d4 d5 Nc3 Bb4{Der Läufer pinnt den Springer. Das Winawer.} e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 Qc7 Qxg7 Rg8 Qxh7 cxd4 Ne2 Nbc6 f4 Bd7' }
      ]
    },
    {
      id: 'carokann', name: 'Caro-Kann', eco: 'B10', side: 'b', level: 1,
      idea: 'Sehr solide: Du baust Zentrum auf, befreist deinen Läufer vor e6 und hast kaum Schwächen.',
      plans: ['Mit c6 stützt du d5, ohne den Läufer einzusperren.', 'Spiele früh Lf5 oder Lg4 und entwickle dich ruhig.', 'Gut für Spieler, die Fehler vermeiden wollen.'],
      lines: [
        { n: 'Klassische Variante', m: 'e4 c6{Die Basis der Caro-Kann.} d4 d5 Nc3 dxe4 Nxe4 Bf5{Der Läufer kommt vor die Kette. Das ist die große Idee.} Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6 Bf4 Qa5+ Bd2 Qc7 O-O-O Ngf6 Ne4 O-O-O' },
        { n: 'Vorstoßvariante', m: 'e4 c6 d4 d5 e5{Weiß gewinnt Raum.} Bf5 Nf3 e6 Be2 c5 Be3 cxd4 Nxd4 Ne7' }
      ]
    },
    {
      id: 'skandinavisch', name: 'Skandinavische Verteidigung', eco: 'B01', side: 'b', level: 1,
      idea: 'Sofortiger Zentrumskonter: Du schlägst auf d5 und bekommst klare Spielpläne.',
      plans: ['Die Dame kommt früh raus, aber nach a5 oder d6 ist sie stabil.', 'Entwickle schnell und rochiere kurz.', 'Wenig Theorie, viel Struktur.'],
      lines: [
        { n: 'Qa5-Variante', m: 'e4 d5{Du forderst sofort das Zentrum heraus.} exd5 Qxd5 Nc3 Qa5{Die Dame steht sicher.} d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6 Qe2 Bb4' }
      ]
    },
    {
      id: 'pirc', name: 'Pirc-Verteidigung', eco: 'B07', side: 'b', level: 2,
      idea: 'Du lässt Weiß ein großes Zentrum aufbauen und greifst es später an. Hypermodern.',
      plans: ['Der Läufer auf g7 zielt auf das Zentrum.', 'Greife mit c5 oder e5 an.', 'Wirkt passiv, ist aber voller Gegenspiel.'],
      lines: [
        { n: 'Klassisch', m: 'e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O c6 a4 Nbd7' }
      ]
    },
    {
      id: 'alekhine', name: 'Aljechin-Verteidigung', eco: 'B02', side: 'b', level: 2,
      idea: 'Du provozierst Weiß zu Bauernvorstößen und greifst die überdehnte Kette später an.',
      plans: ['Locke die Bauern nach vorn, um sie später anzugreifen.', 'Halte deine Figuren hinter der Kette flexibel.', 'Gut gegen aggressive Spieler.'],
      lines: [
        { n: 'Moderne Variante', m: 'e4 Nf6 e5{Weiß greift den Springer an.} Nd5 d4 d6 Nf3 Bg4 Be2 e6 O-O Be7 c4 Nb6 Nc3 O-O' }
      ]
    },
    {
      id: 'koenigsindisch', name: 'Königsindische Verteidigung', eco: 'E60', side: 'b', level: 3,
      idea: 'Du lässt Weiß das Zentrum, baust eine kompakte Stellung auf und gehst später zum Gegenangriff über.',
      plans: ['Lg7 zielt auf die lange Diagonale.', 'Mit e5 und später f5 stößt du am Königsflügel vor.', 'Weiß spielt am Damenflügel, du am Königsflügel.'],
      lines: [
        { n: 'Klassisch', m: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Ne1 Nd7 Be3 f5' }
      ]
    },
    {
      id: 'nimzo', name: 'Nimzo-Indische Verteidigung', eco: 'E20', side: 'b', level: 3,
      idea: 'Du pinnst den Springer auf c3 und kontrollierst e4, ohne selbst das Zentrum zu besetzen.',
      plans: ['Lb4 pinnt Sc3 und kontrolliert e4.', 'Du kannst Doppelbauern erzwingen.', 'Hohe Strategie, Lieblingswaffe vieler Großmeister.'],
      lines: [
        { n: 'Rubinstein-System', m: 'd4 Nf6 c4 e6 Nc3 Bb4{Das Nimzo: Der Läufer pinnt Sc3.} e3 O-O Bd3 d5 Nf3 c5 O-O Nc6 a3 Bxc3 bxc3 dxc4 Bxc4 Qc7' }
      ]
    },
    {
      id: 'slawisch', name: 'Slawische Verteidigung', eco: 'D10', side: 'b', level: 2,
      idea: 'Du stützt d5 mit c6 und lässt den Läufer c8 draußen aktiv werden.',
      plans: ['Hält das Zentrum und befreit den Läufer.', 'Der Gambitbauer wird oft gehalten.', 'Sehr solide und praktisch zu spielen.'],
      lines: [
        { n: 'Hauptvariante', m: 'd4 d5 c4 c6{Die Slawische Verteidigung.} Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O Nbd7 Qe2 Bg6' }
      ]
    },
    {
      id: 'dga', name: 'Damengambit abgelehnt', eco: 'D30', side: 'b', level: 1,
      idea: 'Du lehnst das Gambit ab und baust eine stabile Bauernkette mit e6 und d5 auf.',
      plans: ['Entwickle Lg7 nicht, sondern Le7 und Sf6.', 'Rochiere früh.', 'Befreie später mit c5 oder e5.'],
      lines: [
        { n: 'Hauptlinie', m: 'd4 d5 c4 e6{Du lehnst das Gambit ab.} Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6' }
      ]
    },
    {
      id: 'hollaendisch', name: 'Holländische Verteidigung', eco: 'A80', side: 'b', level: 3,
      idea: 'Du kontrollierst e4 mit f5 und spielst auf Angriff am Königsflügel.',
      plans: ['f5 nimmt e4 und gibt dir Raum.', 'Spiele Le7, O-O und Sf6.', 'Achte auf die schwache Diagonale a2–g8.'],
      lines: [
        { n: 'Stonewall-nah', m: 'd4 f5 g3 Nf6 Bg2 e6 Nf3 Be7 O-O O-O c4 d6 Nc3 Qe8' }
      ]
    },
    {
      id: 'zweispringer', name: 'Zweispringerspiel', eco: 'C55', side: 'b', level: 3,
      idea: 'Aktive Antwort auf die Italienische: Du gehst mit Nf6 direkt zum Gegenangriff über.',
      plans: ['Nach Sg5 d5 bist du im Vorteil der Entwicklung.', 'Spiele aktiv, aber bleib bei Taktik wachsam.', 'Scharf und unterhaltsam.'],
      lines: [
        { n: 'Hauptvariante', m: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5{Weiß droht Sxf7.} d5 exd5 Na5{Der Klassiker. Du holst dir den Läufer.} Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5 Bd6 d4 exd3 Nxd3 Qc7' }
      ]
    },
    {
      id: 'berliner', name: 'Berliner Verteidigung', eco: 'C65', side: 'b', level: 2,
      idea: 'Die Mauer: Du tauschst früh die Damen und gehst in ein solides Endspiel.',
      plans: ['Nach Dxd8+ ist der Weiße Vorteil minimal.', 'Der schwarze König steht im Zentrum, aber sicher.', 'Perfekt gegen Spanische Partie.'],
      lines: [
        { n: 'Endspielvariante', m: 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8 Nc3 Ke8 h3 h5' }
      ]
    }
  ];

  /* Parser ---------------------------------------------------------- */
  function parseLine(str) {
    var out = [], re = /([^\s{]+)(?:\{([^}]*)\})?/g, mt;
    while ((mt = re.exec(str))) {
      var mv = mt[1].replace(/['"]/g, '');
      if (!mv) continue;
      var cc = mt[2] ? mt[2].trim() : '', ce = null;
      if (cc.indexOf('||') >= 0) { var ps = cc.split('||'); cc = ps[0].trim(); ce = ps[1].trim(); }
      out.push({ san: mv, c: cc, ce: ce });
    }
    return out;
  }
  O.forEach(function (o) {
    o.lines.forEach(function (l) { l.moves = parseLine(l.m); });
    o.eloHint = ['Anfänger', 'Fortgeschritten', 'Experte'][o.level - 1];
  });

  /* ================= Bots ================= */
  var BOTS = [
    { id: 'e250', name: 'Neuling Nils', elo: 250, emoji: '🐣', hue: 48, kind: 'elo', bio: 'Lernt gerade, wie sich die Figuren bewegen.', say: { start: ['Hallo! Ich glaube, der Springer geht so L-förmig?'] } },
    { id: 'e400', name: 'Anfängerin Anna', elo: 400, emoji: '🌱', hue: 120, kind: 'elo', bio: 'Spielt gern, hat aber noch viel Spaß am Hängenlassen.', say: { start: ['Viel Glück!'] } },
    { id: 'e600', name: 'Vereinsspieler Viktor', elo: 600, emoji: '♟️', hue: 200, kind: 'elo', bio: 'Kennt die Grundregeln und ein paar Fallen.', say: { start: ['Auf ein faires Spiel.'] } },
    { id: 'e800', name: 'Freizeit-Fiona', elo: 800, emoji: '☕', hue: 25, kind: 'elo', bio: 'Spielt nach der Arbeit online. Taktisch wach, strategisch lose.', say: { start: ['Mal sehen, was geht!'] } },
    { id: 'e1000', name: 'Blitz-Ben', elo: 1000, emoji: '⚡', hue: 55, kind: 'elo', bio: 'Zieht schnell und taktisch, rechnet aber selten tief.', say: { start: ['Los geht’s!'] } },
    { id: 'e1200', name: 'Klubspielerin Klara', elo: 1200, emoji: '🏅', hue: 170, kind: 'elo', bio: 'Solide, kennt Eröffnungsgrundsätze.', say: { start: ['Gutes Spiel!'] } },
    { id: 'e1400', name: 'Taktik-Tobias', elo: 1400, emoji: '🎯', hue: 345, kind: 'elo', bio: 'Findet Gabeln und Spieße, wenn du schlampst.', say: { start: ['Pass auf deine Figuren auf.'] } },
    { id: 'e1600', name: 'Turnierspieler Theo', elo: 1600, emoji: '🏆', hue: 260, kind: 'elo', bio: 'Spielt ordentlich und macht wenige grobe Fehler.', say: { start: ['Konzentration, bitte.'] } },
    { id: 'e1800', name: 'Kandidat Kai', elo: 1800, emoji: '🔥', hue: 12, kind: 'elo', bio: 'Starke Taktik und gute Endspieltechnik.', say: { start: ['Zeig, was du kannst.'] } },
    { id: 'e2000', name: 'Experte Elena', elo: 2000, emoji: '🧠', hue: 280, kind: 'elo', bio: 'Rechnet präzise und bestraft Ungenauigkeiten.', say: { start: ['Lass uns spielen.'] } },
    { id: 'e2200', name: 'Meister Magnus', elo: 2200, emoji: '👑', hue: 40, kind: 'elo', bio: 'Verwandelt kleine Vorteile gnadenlos.', say: { start: ['Ich bin bereit.'] } },
    { id: 'e2400', name: 'Großmeisterin Greta', elo: 2400, emoji: '♛', hue: 300, kind: 'elo', bio: 'Tiefe Berechnung und sichere Eröffnungskenntnis.', say: { start: ['Möge der Bessere gewinnen.'] } },
    { id: 'e2700', name: 'Supergroßmeister Sasha', elo: 2700, emoji: '🧊', hue: 190, kind: 'elo', bio: 'Fast fehlerfrei. Hier hilft nur ein perfekter Tag.', say: { start: ['Viel Erfolg. Du wirst ihn brauchen.'] } },
    { id: 'e3000', name: 'Maschine Max', elo: 3000, emoji: '🤖', hue: 215, kind: 'elo', bio: 'Die volle Stärke der eingebauten Engine.', say: { start: ['Berechne… fertig.'] } },

    /* Charakter-Bots */
    { id: 'hannah', name: 'Hängende Hannah', elo: 700, emoji: '🙈', hue: 340, kind: 'char', pBl: 0.34, bio: 'Gibt gern mal die Dame her, ohne es zu merken. Nimm das Geschenk an!',
      say: { start: ['Oh, es geht los? Ich hab noch nicht ganz alles aufgebaut.'], capture: ['Hoppla, hast du das gesehen?'], lose: ['Das war doch bestimmt Absicht von mir…'], win: ['Echt jetzt? Ich hab gewonnen?!'] } },
    { id: 'dieter', name: 'Damen-Dieter', elo: 1100, emoji: '👸', hue: 320, kind: 'char', style: { queen: 70, chk: 20 }, bio: 'Die Dame muss früh raus. Immer. Egal, was passiert.',
      book: { w: ['e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6', 'e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#'], b: ['e4 e5 Qh5 Nc6', 'd4 d5 Qd3 Nf6'] },
      say: { start: ['Die Dame ist das Beste, was es gibt.'], capture: ['Die Dame schlägt zu!'], lose: ['Meine arme Dame…'], win: ['Die Dame regiert!'] } },
    { id: 'rudi', name: 'Randbauer Rudi', elo: 1000, emoji: '🧱', hue: 30, kind: 'char', style: { rim: 60, pawnAdv: 40, hg: 40 }, bio: 'Schiebt die Randbauern, als gäbe es kein Morgen. Ob das gut geht?',
      book: { w: ['h4 h5 g4 hxg4 h5', 'a4 a5 h4 h5'], b: ['e4 a5 d4 h5', 'd4 h5 e4 a5'] },
      say: { start: ['H4. Immer h4.'], capture: ['Ha! Das hast du nicht kommen sehen.'], lose: ['Das war ein Plan, ehrlich…'] } },
    { id: 'oskar', name: 'Opfer-Oskar', elo: 1500, emoji: '💥', hue: 8, kind: 'char', style: { sac: 70, chk: 40, aggr: 8, queen: 20 }, pBl: 0.04, bio: 'Opfert alles, was nicht niet- und nagelfest ist. Entweder Matt oder Reinfall.',
      book: { w: ['e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3'], b: ['e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5'] },
      say: { start: ['Material wird überschätzt!'], capture: ['Zack!'], lose: ['Mein Opfer war zu schön.'], win: ['Und so spielt man Schach!'] } },
    { id: 'tina', name: 'Tauschmaschine Tina', elo: 1300, emoji: '🔁', hue: 175, kind: 'char', style: { cap: 70, queen: -20 }, bio: 'Tauscht alles ab, bis nur noch die Könige übrig sind.',
      say: { start: ['Ich tausche gern.'], capture: ['Danke! Und jetzt du.'], lose: ['Mir ist langweilig. Wieso ist noch was drauf?'], win: ['Alles abgetauscht, Sieg gesichert.'] } },
    { id: 'bruno', name: 'Burgenbauer Bruno', elo: 1500, emoji: '🏰', hue: 215, kind: 'char', style: { castle: 80, king: -30, pawn: -15 }, pBl: 0.02, bio: 'Rochiert in Zug fünf und verbarrikadiert sich. Du musst die Mauer knacken.',
      book: { w: ['e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6 Nc3 O-O'], b: ['e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6'] },
      say: { start: ['Erst mal alles abdichten.'], lose: ['Die Mauer hat Risse…'], win: ['Unbezwingbar.'] } },
    { id: 'sven', name: 'Springer-Sven', elo: 1400, emoji: '🐴', hue: 28, kind: 'char', style: { knight: 70, bishop: -20 }, bio: 'Liebt Springer über alles und hüpft durch deine Stellung.',
      say: { start: ['Wiehern!'], capture: ['Hüpf, hüpf!'], lose: ['Mein Stall ist leer…'], win: ['Der Springer siegt!'] } },
    { id: 'lena', name: 'Läufer-Lena', elo: 1500, emoji: '📐', hue: 145, kind: 'char', style: { bishop: 60, knight: -15 }, bio: 'Diagonalen sind ihr Revier. Das Läuferpaar ist heilig.',
      book: { w: ['g3 d5 Bg2 Nf6 d3', 'e4 e5 Bc4 Nf6 d3 Bc5'], b: ['d4 d5 Bf4', 'e4 e5 Bc4'] },
      say: { start: ['Schräg ist besser.'], win: ['Diagonale Dominanz.'] } },
    { id: 'gerda', name: 'Gambit-Gerda', elo: 1700, emoji: '🎲', hue: 100, kind: 'char', style: { sac: 40, pawn: 25, pawnAdv: 20 }, pBl: 0.02, bio: 'Bietet in der Eröffnung Bauern an. Wer annimmt, muss genau spielen.',
      book: { w: ['e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5', 'd4 d5 c4 e6 Nc3 c6 e4', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4'], b: ['e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5', 'd4 d5 c4 e5 dxe5 d4'] },
      say: { start: ['Ein Bauer weniger, ein Angriff mehr.'], capture: ['Und jetzt schlage ich zu.'], lose: ['Gambit gescheitert.'], win: ['Gambit gelungen!'] } },
    { id: 'sam', name: 'Schnellzieher Sam', elo: 1250, emoji: '💨', hue: 60, kind: 'char', pBl: 0.12, fast: true, bio: 'Zieht sofort, denkt später. Ideal zum Premove-Üben.',
      say: { start: ['Los los los!'], capture: ['Zack!'], win: ['Zu schnell für dich.'] } },
    { id: 'rolf', name: 'Remis-Rolf', elo: 1900, emoji: '🤝', hue: 200, kind: 'char', style: { cap: 35, queen: -25, castle: 25 }, pBl: 0.01, bio: 'Spielt auf Sicherheit. Er nimmt den halben Punkt immer gern.',
      say: { start: ['Remis wäre doch auch okay, oder?'], lose: ['Gut, dann nächstes Mal.'] } },
    { id: 'ede', name: 'Endspiel-Ede', elo: 2100, emoji: '🧓', hue: 38, kind: 'char', style: { queen: -45, cap: 30 }, pBl: 0, bio: 'Tauscht die Damen sofort und gewinnt dann alles im Endspiel.',
      say: { start: ['Die Damen kommen runter, dann reden wir.'], win: ['Endspiel ist Handwerk.'] } },
    { id: 'attila', name: 'Angriffs-Attila', elo: 2300, emoji: '🗡️', hue: 355, kind: 'char', style: { aggr: 10, chk: 30, sac: 25, pawn: 10 }, bio: 'Greift immer den König an, notfalls mit Gewalt.',
      say: { start: ['Dein König hat Angst, ich spür das.'], win: ['Er hat es nicht überlebt.'] } },
    { id: 'greta2', name: 'Positions-Petra', elo: 2500, emoji: '🧩', hue: 250, kind: 'char', style: { castle: 15, pawn: 5 }, bio: 'Lässt sich Zeit, verbessert jede Figur und gewinnt langsam.',
      say: { start: ['Ich habe alle Zeit der Welt.'], win: ['Stück für Stück.'] } },

    /* weitere Bots */
    { id: 'e150', name: 'Zufalls-Zoe', elo: 150, emoji: '🎰', hue: 90, kind: 'elo', bio: 'Zieht fast nach Würfel. Ideal zum ersten Kennenlernen.', say: { start: ['Mal sehen, wohin die Figuren wollen!'] } },
    { id: 'e300', name: 'Neugier-Nora', elo: 300, emoji: '🦋', hue: 100, kind: 'elo', bio: 'Probiert alles aus, was geht, und fragt sich dann, was passiert ist.', say: { start: ['Oh, das sieht spannend aus!'] } },
    { id: 'e500', name: 'Pausenhof-Pia', elo: 500, emoji: '🧸', hue: 330, kind: 'elo', bio: 'Spielt in der Pause, schnell und fröhlich, mit vielen Fallen für Anfänger.', say: { start: ['Wer zuerst matt setzt, hat gewonnen!'] } },
    { id: 'e700', name: 'Gelegenheits-Gero', elo: 700, emoji: '🎲', hue: 70, kind: 'elo', bio: 'Kennt die Regeln, rechnet aber höchstens einen Zug voraus.', say: { start: ['Ein Spielchen in Ehren.'] } },
    { id: 'e900', name: 'Café-Carla', elo: 900, emoji: '🥐', hue: 30, kind: 'elo', bio: 'Spielt beim Kaffee, sieht einfache Taktiken, übersieht aber Tiefes.', say: { start: ['Ich nehme noch einen Kaffee, du ziehst.'] } },
    { id: 'e1100', name: 'Schulschach-Simon', elo: 1100, emoji: '🎒', hue: 210, kind: 'elo', bio: 'Gewinnt gern Schulturniere und kennt die wichtigsten Eröffnungsfallen.', say: { start: ['Brett und Uhr stehen bereit.'] } },
    { id: 'e1300', name: 'Vereinskamerad Ralf', elo: 1300, emoji: '🍺', hue: 20, kind: 'elo', bio: 'Solides Vereinsniveau, wenig Fehler, aber auch wenig Ideen.', say: { start: ['Dann wollen wir mal.'] } },
    { id: 'e1500', name: 'Ligaspielerin Lotte', elo: 1500, emoji: '📋', hue: 150, kind: 'elo', bio: 'Bereitet sich vor, rechnet sauber und lässt kaum etwas hängen.', say: { start: ['Gutes Spiel, wie immer.'] } },
    { id: 'e1700', name: 'Bezirksmeister Bastian', elo: 1700, emoji: '🥉', hue: 35, kind: 'elo', bio: 'Kennt Taktikmotive in- und auswendig und spielt Endspiele ordentlich.', say: { start: ['Zeig mir deine Stärken.'] } },
    { id: 'e1900', name: 'Kandidatin Katja', elo: 1900, emoji: '🥈', hue: 200, kind: 'elo', bio: 'Tief gerechnet, selten überrascht, bestraft jede Ungenauigkeit.', say: { start: ['Konzentriert bleiben.'] } },
    { id: 'e2100', name: 'FIDE-Meister Fabian', elo: 2100, emoji: '🎖️', hue: 270, kind: 'elo', bio: 'Sichere Eröffnungskenntnis und präzise Technik.', say: { start: ['Beginnen wir.'] } },
    { id: 'e2300', name: 'Internationaler Meister Ilja', elo: 2300, emoji: '🥇', hue: 45, kind: 'elo', bio: 'Fast ein Großmeister. Findet Pläne, wo andere nur Züge sehen.', say: { start: ['Viel Erfolg.'] } },
    { id: 'e2500', name: 'Großmeister Gregor', elo: 2500, emoji: '🏅', hue: 310, kind: 'elo', bio: 'Tiefes Positionsverständnis und kaum Schwächen.', say: { start: ['Möge das bessere Schach gewinnen.'] } },
    { id: 'e2850', name: 'Weltklasse-Wanja', elo: 2850, emoji: '🌟', hue: 185, kind: 'elo', bio: 'Spielt wie ein Weltklasse-Spieler. Jeder Fehler wird bestraft.', say: { start: ['Es wird ernst.'] } },
    { id: 'tilo', name: 'Turm-Tilo', elo: 1450, emoji: '🏰', hue: 220, kind: 'char', style: { rook: 45, castle: 25 }, bio: 'Schiebt die Türme früh auf offene Linien und liebt Turmendspiele.',
      say: { start: ['Türme gehören auf offene Linien.'], win: ['Der Turm hat es entschieden.'] } },
    { id: 'konrad', name: 'König-Konrad', elo: 1050, emoji: '🤴', hue: 45, kind: 'char', style: { king: 40, castle: -30 }, bio: 'Spaziert mit dem König durchs Mittelspiel. Mutig oder leichtsinnig?',
      say: { start: ['Der König führt von vorn!'], lose: ['Ein König wird nicht matt gesetzt… oh.'] } },
    { id: 'bernd', name: 'Bauernsturm-Bernd', elo: 1350, emoji: '🌾', hue: 95, kind: 'char', style: { pawn: 35, pawnAdv: 45, hg: 25 }, bio: 'Rollt mit allen Bauern nach vorn. Wer standhält, gewinnt.',
      say: { start: ['Bauern, vorwärts!'], win: ['Die Bauern haben gesiegt.'] } },
    { id: 'schorsch', name: 'Schach-Schorsch', elo: 1200, emoji: '🔔', hue: 60, kind: 'char', style: { chk: 80 }, bio: 'Gibt Schach, wann immer es geht. Auch wenn es nichts bringt.',
      say: { start: ['Schach! Ach, noch nicht? Gleich.'], capture: ['Und Schach!'] } },
    { id: 'rita', name: 'Rochade-Rita', elo: 1600, emoji: '🏯', hue: 160, kind: 'char', style: { castle: 90, king: -20 }, bio: 'Rochiert so früh wie möglich und baut dann in Ruhe auf.',
      say: { start: ['Erst die Rochade, dann alles andere.'] } },
    { id: 'nina', name: 'Nervöse Nina', elo: 900, emoji: '😰', hue: 280, kind: 'char', style: { chk: 15 }, pBl: 0.22, bio: 'Spielt gut, bis es spannend wird. Dann passieren Fehler.',
      say: { start: ['Ich bin ein bisschen nervös…'], lose: ['Ich wusste, dass ich es vermassle.'], win: ['Wirklich? Ich habe gewonnen?!'] } },
    { id: 'lars', name: 'London-Lars', elo: 1550, emoji: '🌉', hue: 215, kind: 'char', style: { bishop: 20 },
      book: { w: ['d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Nbd2 c5 c3 Nc6 Bd3'], b: ['d4 d5 Nf3 Nf6 Bf4 e6 e3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3 b6'] }, bio: 'Spielt das London-System mit beiden Farben, jedes Mal.',
      say: { start: ['Bf4. Immer Bf4.'], win: ['Das London-System funktioniert.'] } },
    { id: 'sofia', name: 'Sizilianerin Sofia', elo: 1750, emoji: '🌋', hue: 10, kind: 'char', style: { aggr: 4 },
      book: { w: ['e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 Be3'], b: ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O'] }, bio: 'Antwortet auf e4 immer mit c5 und kämpft um Gewinn.',
      say: { start: ['1.e4 c5. Das ist meine Art.'] } },
    { id: 'gustav', name: 'Gambit-Gustav', elo: 1300, emoji: '🎁', hue: 350, kind: 'char', style: { sac: 30, pawnAdv: 20 },
      book: { w: ['e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6 Bc4 d5 exd5 Bd6'], b: ['e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6 Bc4 d5 exd5 Bd6'] }, bio: 'Liebt das Königsgambit und opfert Bauern für den Angriff.',
      say: { start: ['Ein Bauer weniger, ein Angriff mehr.'], win: ['Das Gambit hat gewirkt!'] } },
    { id: 'paul', name: 'Professor Paul', elo: 1900, emoji: '🎓', hue: 255, kind: 'char', book: { w: ['e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3'], b: ['e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7'] }, bio: 'Spielt lehrbuchmäßig: Spanisch, solide Struktur, saubere Technik.',
      say: { start: ['Wir folgen den Lehrbuch-Grundsätzen.'] } },
    { id: 'bella', name: 'Bluffer-Bella', elo: 1650, emoji: '🃏', hue: 325, kind: 'char', style: { sac: 45, chk: 25, queen: 15 }, pBl: 0.03, bio: 'Täuscht Angriffe an, opfert gern und hofft, dass du falsch rechnest.',
      say: { start: ['Ich habe ein starkes Blatt.'], win: ['Bluff erfolgreich.'] } },
    { id: 'zack', name: 'Zeitnot-Zacharias', elo: 1500, emoji: '⏱️', hue: 5, kind: 'char', fast: true, style: { cap: 10 }, bio: 'Zieht ständig blitzschnell, als wäre die Uhr schon am Ablaufen.',
      say: { start: ['Keine Zeit, keine Zeit!'] } },
    { id: 'sebastian', name: 'Schläfer-Sebastian', elo: 1150, emoji: '😴', hue: 230, kind: 'char', style: { pawn: -20, queen: -40, knight: 10 }, bio: 'Spielt abwartend und passiv. Wer angreift, hat die Initiative.',
      say: { start: ['Hmm… ach so, ich bin dran.'] } },
    { id: 'fleur', name: 'Französin-Fleur', elo: 1800, emoji: '🥖', hue: 215, kind: 'char', style: { pawn: 10 },
      book: { w: ['e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4'], b: ['e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 Qc7'] }, bio: 'Antwortet auf e4 mit e6 und baut ihre Bauernkette geduldig auf.',
      say: { start: ['Eine französische Verteidigung hat Charme.'] } },
    { id: 'karlo', name: 'Caro-Karlo', elo: 1700, emoji: '🛡️', hue: 130, kind: 'char', book: { w: ['d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5'], b: ['e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7'] }, bio: 'Stabil wie eine Mauer. Der Läufer kommt vor die Bauernkette.',
      say: { start: ['Solide, solider, Caro.'] } },
    { id: 'ivan', name: 'Indischer-Ivan', elo: 2000, emoji: '🧘', hue: 280, kind: 'char', style: { pawnAdv: 15 },
      book: { w: ['d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7'], b: ['d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7'] }, bio: 'Lässt dich das Zentrum bauen und schlägt dann gnadenlos zu.',
      say: { start: ['Das Zentrum gehört dir. Vorerst.'] } },
    { id: 'mirko', name: 'Matt-Mirko', elo: 1350, emoji: '🎯', hue: 350, kind: 'char', style: { pawnAdv: 30, hg: 30, chk: 25, aggr: 6 }, bio: 'Hat nur ein Ziel: den gegnerischen König matt zu setzen.',
      say: { start: ['Ich will nur dein König.'], win: ['Matt. Wie geplant.'] } },
    { id: 'olga', name: 'Park-Olga', elo: 1200, emoji: '👵', hue: 20, kind: 'char', style: { rook: 10, king: 8 }, pBl: 0.05, bio: 'Spielt seit sechzig Jahren im Park und schlägt Anfänger mit Geduld.',
      say: { start: ['Setz dich, mein Kind.'], win: ['Das lernt man mit den Jahren.'] } }
  ];
  /* Elo-Bots nach Stärke sortieren, Charakter-Bots dahinter */
  BOTS = BOTS.filter(function (b) { return b.kind === 'elo'; }).sort(function (a, b) { return a.elo - b.elo; }).concat(BOTS.filter(function (b) { return b.kind !== 'elo'; }));

  /* Zeitmodi */
  var TIMES = [
    { group: 'Bullet', items: [{ m: 1, i: 0, n: '1 min' }, { m: 1, i: 1, n: '1 | 1' }, { m: 2, i: 1, n: '2 | 1' }] },
    { group: 'Blitz', items: [{ m: 3, i: 0, n: '3 min' }, { m: 3, i: 2, n: '3 | 2' }, { m: 5, i: 0, n: '5 min' }, { m: 5, i: 3, n: '5 | 3' }] },
    { group: 'Schnellschach', items: [{ m: 10, i: 0, n: '10 min' }, { m: 10, i: 5, n: '10 | 5' }, { m: 15, i: 10, n: '15 | 10' }, { m: 30, i: 0, n: '30 min' }] },
    { group: 'Ohne Uhr', items: [{ m: 0, i: 0, n: 'Unbegrenzt' }] }
  ];

  G.DATA = { openings: O, bots: BOTS, times: TIMES, parseLine: parseLine };
})(typeof globalThis !== 'undefined' ? globalThis : self);
