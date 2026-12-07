/* Königsweg – englische Texte für Bots und die ursprünglichen Eröffnungen */
(function (G) {
  'use strict';
  var D = G.DATA;
  var BOTS = {
    e250: ['Newbie Nils', 'Is just learning how the pieces move.', { start: ['Hi! I think the knight moves in an L-shape?'] }],
    e400: ['Beginner Anna', 'Loves playing, but still enjoys hanging pieces.', { start: ['Good luck!'] }],
    e600: ['Club Member Victor', 'Knows the basic rules and a few traps.', { start: ['Let’s have a fair game.'] }],
    e800: ['Casual Fiona', 'Plays online after work. Tactically awake, strategically loose.', { start: ['Let’s see what happens!'] }],
    e1000: ['Blitz Ben', 'Moves fast and tactically, rarely calculates deeply.', { start: ['Here we go!'] }],
    e1200: ['Club Player Clara', 'Solid, knows the opening principles.', { start: ['Good game!'] }],
    e1400: ['Tactics Tobias', 'Finds forks and skewers if you get sloppy.', { start: ['Watch your pieces.'] }],
    e1600: ['Tournament Player Theo', 'Plays properly and makes few blunders.', { start: ['Concentrate, please.'] }],
    e1800: ['Candidate Kai', 'Strong tactics and good endgame technique.', { start: ['Show me what you’ve got.'] }],
    e2000: ['Expert Elena', 'Calculates precisely and punishes inaccuracies.', { start: ['Let’s play.'] }],
    e2200: ['Master Magnus', 'Converts small advantages ruthlessly.', { start: ['I am ready.'] }],
    e2400: ['Grandmaster Greta', 'Deep calculation and sure opening knowledge.', { start: ['May the better player win.'] }],
    e2700: ['Super-GM Sasha', 'Almost flawless. Only a perfect day helps here.', { start: ['Good luck. You will need it.'] }],
    e3000: ['Machine Max', 'The full strength of the built-in engine.', { start: ['Calculating… done.'] }],
    hannah: ['Hanging Hannah', 'Gives away her queen without noticing. Accept the gift!', { start: ['Oh, we’re starting? I haven’t set everything up yet.'], capture: ['Oops, did you see that?'], lose: ['That was surely on purpose…'], win: ['Really? I won?!'] }],
    dieter: ['Queen Dieter', 'The queen must come out early. Always. No matter what.', { start: ['The queen is the best thing there is.'], capture: ['The queen strikes!'], lose: ['My poor queen…'], win: ['The queen reigns!'] }],
    rudi: ['Edge-Pawn Rudi', 'Pushes the edge pawns as if there were no tomorrow. Will it work?', { start: ['H4. Always h4.'], capture: ['Ha! You did not see that coming.'], lose: ['That was a plan, honestly…'] }],
    oskar: ['Sacrifice Oscar', 'Sacrifices anything that is not nailed down. Either mate or bust.', { start: ['Material is overrated!'], capture: ['Zap!'], lose: ['My sacrifice was too beautiful.'], win: ['That is how chess is played!'] }],
    tina: ['Trade-Machine Tina', 'Trades everything until only the kings are left.', { start: ['I like trading.'], capture: ['Thanks! Your turn.'], lose: ['I am bored. Why is there still something on the board?'], win: ['Everything traded, win secured.'] }],
    bruno: ['Castle-Builder Bruno', 'Castles on move five and barricades himself. You have to crack the wall.', { start: ['First, seal everything off.'], lose: ['The wall has cracks…'], win: ['Unbreakable.'] }],
    sven: ['Knight Sven', 'Loves knights above all and hops through your position.', { start: ['Neigh!'], capture: ['Hop, hop!'], lose: ['My stable is empty…'], win: ['The knight wins!'] }],
    lena: ['Bishop Lena', 'Diagonals are her territory. The bishop pair is sacred.', { start: ['Diagonal is better.'], win: ['Diagonal dominance.'] }],
    gerda: ['Gambit Gerda', 'Offers pawns in the opening. Whoever accepts has to play precisely.', { start: ['One pawn down, one attack up.'], capture: ['And now I strike.'], lose: ['Gambit failed.'], win: ['Gambit succeeded!'] }],
    sam: ['Speedy Sam', 'Moves instantly, thinks later. Ideal for practising premoves.', { start: ['Go go go!'], capture: ['Zap!'], win: ['Too fast for you.'] }],
    rolf: ['Draw Rolf', 'Plays it safe. He always gladly takes the half point.', { start: ['A draw would be fine too, right?'], lose: ['Fine, next time.'] }],
    ede: ['Endgame Ede', 'Trades the queens at once and then wins everything in the endgame.', { start: ['Queens come off, then we talk.'], win: ['Endgame is craftsmanship.'] }],
    attila: ['Attack Attila', 'Always attacks the king, with force if necessary.', { start: ['Your king is afraid, I can feel it.'], win: ['He did not survive it.'] }],
    greta2: ['Positional Petra', 'Takes her time, improves every piece and wins slowly.', { start: ['I have all the time in the world.'], win: ['Piece by piece.'] }],
    e150: ['Random Zoe', 'Moves almost by dice roll. Ideal for getting started.', { start: ['Let’s see where the pieces want to go!'] }],
    e300: ['Curious Nora', 'Tries everything that is possible and then wonders what happened.', { start: ['Oh, this looks exciting!'] }],
    e500: ['Playground Pia', 'Plays during break, quick and cheerful, with many traps for beginners.', { start: ['Whoever mates first wins!'] }],
    e700: ['Casual Gero', 'Knows the rules but calculates one move ahead at most.', { start: ['A friendly little game.'] }],
    e900: ['Café Carla', 'Plays over coffee, sees simple tactics but misses deep ones.', { start: ['I’ll have another coffee, your move.'] }],
    e1100: ['School Club Simon', 'Loves winning school tournaments and knows the main opening traps.', { start: ['Board and clock are ready.'] }],
    e1300: ['Club Mate Ralf', 'Solid club level, few mistakes, but also few ideas.', { start: ['Let’s get to it.'] }],
    e1500: ['League Player Lotte', 'Prepares, calculates cleanly and hardly hangs anything.', { start: ['Good game, as always.'] }],
    e1700: ['District Champion Bastian', 'Knows tactical motifs inside out and plays endgames decently.', { start: ['Show me your strengths.'] }],
    e1900: ['Candidate Katja', 'Calculates deeply, is rarely surprised, punishes every inaccuracy.', { start: ['Stay focused.'] }],
    e2100: ['FIDE Master Fabian', 'Secure opening knowledge and precise technique.', { start: ['Let us begin.'] }],
    e2300: ['International Master Ilya', 'Almost a grandmaster. Finds plans where others only see moves.', { start: ['Good luck.'] }],
    e2500: ['Grandmaster Gregor', 'Deep positional understanding and hardly any weaknesses.', { start: ['May the better chess win.'] }],
    e2850: ['World Class Wanya', 'Plays like a world-class player. Every mistake is punished.', { start: ['This is getting serious.'] }],
    tilo: ['Rook Tilo', 'Pushes the rooks early onto open files and loves rook endgames.', { start: ['Rooks belong on open files.'], win: ['The rook decided it.'] }],
    konrad: ['King Conrad', 'Takes his king for a walk in the middlegame. Brave or reckless?', { start: ['The king leads from the front!'], lose: ['A king does not get mated… oh.'] }],
    bernd: ['Pawn Storm Bernd', 'Rolls forward with all his pawns. Whoever holds on wins.', { start: ['Pawns, forward!'], win: ['The pawns have triumphed.'] }],
    schorsch: ['Check George', 'Gives check whenever possible. Even when it achieves nothing.', { start: ['Check! Oh, not yet? Soon.'], capture: ['And check!'] }],
    rita: ['Castling Rita', 'Castles as early as possible and then builds up calmly.', { start: ['Castling first, everything else later.'] }],
    nina: ['Nervous Nina', 'Plays well until it gets exciting. Then mistakes happen.', { start: ['I am a bit nervous…'], lose: ['I knew I would mess it up.'], win: ['Really? I won?!'] }],
    lars: ['London Lars', 'Plays the London System with both colors, every time.', { start: ['Bf4. Always Bf4.'], win: ['The London System works.'] }],
    sofia: ['Sicilian Sofia', 'Always answers e4 with c5 and plays for a win.', { start: ['1.e4 c5. That is my way.'] }],
    gustav: ['Gambit Gus', 'Loves the King’s Gambit and sacrifices pawns for the attack.', { start: ['One pawn less, one attack more.'], win: ['The gambit worked!'] }],
    paul: ['Professor Paul', 'Plays by the book: Ruy Lopez, solid structure, clean technique.', { start: ['We follow the textbook principles.'] }],
    bella: ['Bluffing Bella', 'Fakes attacks, loves sacrifices and hopes you miscalculate.', { start: ['I have a strong hand.'], win: ['Bluff successful.'] }],
    zack: ['Time-Trouble Zack', 'Always moves lightning fast, as if the clock were about to run out.', { start: ['No time, no time!'] }],
    sebastian: ['Sleepy Sebastian', 'Plays waiting and passive. Whoever attacks has the initiative.', { start: ['Hmm… oh, it’s my turn.'] }],
    fleur: ['French Fleur', 'Answers e4 with e6 and patiently builds her pawn chain.', { start: ['A French Defense has charm.'] }],
    karlo: ['Caro Carlo', 'Stable as a wall. The bishop comes out before the pawn chain.', { start: ['Solid, more solid, Caro.'] }],
    ivan: ['Indian Ivan', 'Lets you build the center and then strikes ruthlessly.', { start: ['The center is yours. For now.'] }],
    mirko: ['Mate Mirko', 'Has only one goal: to mate the enemy king.', { start: ['I only want your king.'], win: ['Mate. As planned.'] }],
    olga: ['Park Olga', 'Has played in the park for sixty years and beats beginners with patience.', { start: ['Sit down, my dear.'], win: ['You learn that with the years.'] }]
  };
  D.bots.forEach(function (b) {
    var e = BOTS[b.id]; if (!e) return;
    b.name_en = e[0]; b.bio_en = e[1]; b.say_en = e[2];
    G.I18N.known(e[0]); G.I18N.known(e[1]); G.I18N.known(e[2]);
  });

  /* Kommentare: gleiche Reihenfolge wie das erste Auftreten in der deutschen Datenbasis */
  var CEN = [
    'You claim the centre and open lines for bishop and queen.', 'Black answers symmetrically.', 'Development with tempo: the knight attacks e5.', 'Black defends the pawn and develops.',
    'The bishop eyes f7. That is the idea of the Italian Game.', 'Black mirrors and eyes f2.', 'Prepares d4. Now the centre is supposed to fall.', 'Black attacks e4.',
    'The quiet main line: you support e4 and keep everything together.', 'Castling brings the king to safety.', 'The rook covers e4 and later supports a central break.', 'Prevents b5 and keeps the bishop on the diagonal.',
    'The immediate central break. Sharp, but risky for both.', 'You now have a full pawn centre.', 'Check! Black forces you to make a decision.', 'The calm block. You sacrifice nothing, but watch out for Nxe4.',
    'Important: with the knight, not the queen. Development stays harmonious.', 'Black breaks through in the centre.', 'Double attack on d5 and f7. Pure tactics.', 'Black defends but leaves you the initiative.',
    'The bishop attacks the knight that defends e5. Indirect pressure on e5.', 'Black asks the bishop immediately.', 'You keep the tension and keep the diagonal.', 'You deliberately leave e4 hanging: Nxe4 is answered by Re1.',
    'The rook covers e4 and prepares d4.', 'Black chases the bishop away.', 'A square for the bishop and the base for d4.', 'Prevents Bg4, an important waiting and preventive move.',
    'Black wants to trade the bishop on b3.', 'Now you strike in the centre.', 'You give up the bishop to wreck Black’s pawn structure.', 'Castle before anything changes.',
    'You open the centre. With the better pawn structure you head into a favourable endgame.', 'Black develops actively.', 'You open the centre. After exd4 you have tempo.', 'The knight stands magnificently in the centre.',
    'You destroy Black’s pawn structure.', 'Gain of tempo! Black’s queen has to react.', 'You hold e5 and attack the knight.', 'The knight is driven away.',
    'Black aims at your queen.', 'You support e5 and build up space.', 'Instead of capturing, you develop with an attacking spirit. A gambit with lots of play.', 'You attack the knight.',
    'The gambit. You sacrifice a pawn for tempo.', 'You attack the bishop and build the centre.', 'The bishop keeps the diagonal.', 'The centre stands, you are clearly ahead in development.',
    'You castle and let Black keep the pawn. It is all about the attack.', 'Black stays solid.', 'Threatening Bxf7 and Qh5.', 'The King’s Gambit: a pawn sacrifice for activity and the centre.',
    'You prevent Qh4+ and develop.', 'Black holds on to the pawn.', 'You attack the pawn chain.', 'The knight storms forward. Very sharp.',
    'Black declines and attacks f2.', 'You prepare d4.', 'Watch out for Qh5.', 'Development and control over e4 and d5.',
    'Now comes the break.', 'Black strikes back in the centre.', 'You develop and keep the initiative.', 'A central pawn. You prepare the set-up.',
    'The bishop comes out in front of the pawn chain. That is the idea of the system.', 'You open the path for the bishop and protect d4.', 'Black wants to trade the bishop.', 'You keep the bishop. It can go to h4 if necessary.',
    'The knight covers c4 and stands flexibly.', 'You support d4.', 'The bishop eyes the kingside.', 'The bishop needs a retreat square.',
    'The Queen’s Gambit. You offer a pawn that Black cannot keep.', 'You open the bishop and win back c4.', 'The pawn is back, and you have the better centre.', 'The fianchetto. The bishop on g2 becomes a monster.',
    'The queen wins back c4.', 'You attack the knight. The Trompowsky idea.', 'You retreat and attack nothing, but you control the centre.', 'A flank pawn that controls d5.',
    'A fianchetto, known from the Catalan.', 'Flexible, guards the e5 squares.', 'The set-up is complete: you prepare e4.', 'The Sicilian: you fight for the centre at once.',
    'The Najdorf: a6 prevents Nb5 and Bb5 and prepares b5.', 'You drive the knight away.', 'White pins the knight.', 'The Dragon begins: the bishop goes to g7.',
    'White aims at the king position.', 'The French: a solid base.', 'You challenge the centre.', 'You attack d4.',
    'The bishop pins the knight. The Winawer.', 'The foundation of the Caro-Kann.', 'The bishop comes out in front of the chain. That is the big idea.', 'White gains space.',
    'You challenge the centre immediately.', 'The queen is safe.', 'White attacks the knight.', 'The Nimzo: the bishop pins Nc3.',
    'The Slav Defence.', 'You decline the gambit.', 'White threatens Nxf7.', 'The classic. You win the bishop.'
  ];
  var seen = [], idx = {};
  D.openings.forEach(function (o) { o.lines.forEach(function (l) { l.moves.forEach(function (m) { if (m.c && idx[m.c] == null) { idx[m.c] = seen.length; seen.push(m.c); } }); }); });
  if (seen.length !== CEN.length) throw new Error('Kommentar-Zuordnung: ' + seen.length + ' deutsch vs ' + CEN.length + ' englisch');
  D.openings.forEach(function (o) { o.lines.forEach(function (l) { l.moves.forEach(function (m) { if (m.c && !m.ce) m.ce = CEN[idx[m.c]]; }); }); });

  var OP = {
    italienisch: ['Italian Game', 'Fast development, pressure on f7 and a flexible centre with c3 and d4.', ['The bishop on c4 eyes f7, the weakest point in Black’s camp.', 'With c3 and d4 you build a strong pawn centre.', 'Castle early and bring the rooks into the centre.'], ['Giuoco Pianissimo', 'Attacking line with d4']],
    spanisch: ['Ruy Lopez', 'The queen of openings: you put the knight that defends e5 under pressure.', ['You create lasting pressure on Black’s centre.', 'After c3 and d4 you are ready for a long positional game with pawn levers.', 'Many variations lead to positions with a small but stable edge.'], ['Closed main line', 'Exchange variation']],
    schottisch: ['Scotch Game', 'You open the centre at once and gain space through tempo.', ['The d-pawn is exchanged so your pieces get open lines.', 'You aim for early activity instead of long manoeuvres.', 'Good for players who love clarity.'], ['Main line', 'Bishop variation']],
    evans: ['Evans Gambit', 'A pawn sacrifice for tempo and a huge centre. Tactical, bold, entertaining.', ['With b4 you deflect the bishop so you can play c3 and d4 with tempo.', 'The lead in development is your capital.', 'Keep your pieces active and give Black no rest.'], ['Main line']],
    koenigsgambit: ['King’s Gambit', 'The classic romantic gambit: a pawn sacrifice for lines on the kingside and a quick attack.', ['f4 opens the f-file for your rook.', 'You want to conquer the centre with d4.', 'Your king is exposed, so you need tempo.'], ['King’s Bishop Gambit', 'Declined with …Bc5']],
    wiener: ['Vienna Game', 'Flexible and combative: f4 comes later, you develop first and keep your options.', ['Nc3 prepares f4 without giving too much away.', 'You can choose between a calm set-up and an attack.', 'Black has to play precisely.'], ['Vienna Gambit', 'Quiet line']],
    london: ['London System', 'A solid, easy-to-learn system: you play almost the same moves whatever Black does.', ['Bishop to f4, pawns to e3 and c3, knights to d2 and f3.', 'The set-up is safe and flexible.', 'Later you attack with e4 or a kingside attack.'], ['Standard set-up', 'Against the King’s Indian set-up']],
    damengambit: ['Queen’s Gambit Accepted', 'You seem to sacrifice a pawn, but you get it back and have the better centre.', ['After dxc4 you get a broad centre with e3 and Bxc4.', 'Play quickly and castle early.', 'Use the open queen file.'], ['Main line']],
    katalanisch: ['Catalan Opening', 'A long bishop on g2 puts pressure on Black and makes regaining the pawn possible.', ['The fianchetto bishop works on the long diagonal.', 'You usually win the gambit pawn back.', 'Strategic, patient, ideal for positional players.'], ['Open Catalan']],
    trompowsky: ['Trompowsky Attack', 'A surprise weapon: the bishop attacks the knight early and takes Black out of theory.', ['Bg5 eyes Nf6 and disturbs development.', 'You often get the bishop pair.', 'Black has to make decisions immediately.'], ['Main line']],
    englisch: ['English Opening', 'A flank start with c4: you control d5 and can switch into many systems.', ['Play g3, Bg2 and knights to c3 and f3.', 'Later strike in the centre with d4.', 'Feels like a Sicilian with reversed colours.'], ['Reversed Sicilian']],
    kia: ['King’s Indian Attack', 'A flexible system with g3, Bg2 and d3 that works against almost everything.', ['You always develop the same way: g3, Bg2, O-O, d3, Nbd2, e4.', 'The plan is the e4 advance followed by a kingside attack.', 'Easy to learn, hard to crack.'], ['Standard']],
    najdorf: ['Sicilian: Najdorf', 'The sharpest weapon against 1.e4: you play for a win, not a draw.', ['With a6 you take b5 away from White and prepare …b5.', 'You play for a counterattack on the queenside.', 'Beware, the theory is huge.'], ['English Attack', 'Against Bg5']],
    drache: ['Sicilian: Dragon', 'The bishop on g7 is like a dragon on the long diagonal. Dangerous for both sides.', ['You build the fianchetto set-up and castle.', 'Your counterplay comes on the queenside with the c-file.', 'The game quickly becomes very tactical.'], ['Yugoslav Attack']],
    franzoesisch: ['French Defence', 'Solid structure and counterplay: e6 and d5 form a pawn chain, you attack later with c5.', ['The bishop on c8 is your problem piece. Free it early.', 'Attack the d4 chain with c5.', 'Typical are levers with f6 on the kingside.'], ['Classical variation', 'Winawer']],
    carokann: ['Caro-Kann', 'Very solid: you build a centre, free your bishop before e6 and have hardly any weaknesses.', ['With c6 you support d5 without locking in the bishop.', 'Play …Bf5 or …Bg4 early and develop calmly.', 'Good for players who want to avoid mistakes.'], ['Classical variation', 'Advance variation']],
    skandinavisch: ['Scandinavian Defence', 'An immediate central counter: you capture on d5 and get clear plans.', ['The queen comes out early, but after …Qa5 or …Qd6 it is stable.', 'Develop quickly and castle short.', 'Little theory, lots of structure.'], ['Qa5 variation']],
    pirc: ['Pirc Defence', 'You let White build a big centre and attack it later. Hypermodern.', ['The bishop on g7 eyes the centre.', 'Attack with …c5 or …e5.', 'Looks passive, but is full of counterplay.'], ['Classical']],
    alekhine: ['Alekhine’s Defence', 'You provoke White into pawn advances and attack the overextended chain later.', ['Lure the pawns forward to attack them later.', 'Keep your pieces flexible behind the chain.', 'Good against aggressive players.'], ['Modern variation']],
    koenigsindisch: ['King’s Indian Defence', 'You give White the centre, build a compact position and counterattack later.', ['The bishop on g7 eyes the long diagonal.', 'With …e5 and later …f5 you advance on the kingside.', 'White plays on the queenside, you on the kingside.'], ['Classical']],
    nimzo: ['Nimzo-Indian Defence', 'You pin the knight on c3 and control e4 without occupying the centre yourself.', ['…Bb4 pins Nc3 and controls e4.', 'You can force doubled pawns.', 'High strategy, a favourite of many grandmasters.'], ['Rubinstein System']],
    slawisch: ['Slav Defence', 'You support d5 with c6 and let the c8 bishop become active.', ['Holds the centre and frees the bishop.', 'The gambit pawn is often kept.', 'Very solid and practical to play.'], ['Main line']],
    dga: ['Queen’s Gambit Declined', 'You decline the gambit and build a stable pawn chain with e6 and d5.', ['Develop …Be7 and …Nf6.', 'Castle early.', 'Free your game later with …c5 or …e5.'], ['Main line']],
    hollaendisch: ['Dutch Defence', 'You control e4 with f5 and play for a kingside attack.', ['f5 takes e4 and gives you space.', 'Play …Be7, …O-O and …Nf6.', 'Watch out for the weak a2–g8 diagonal.'], ['Stonewall-like']],
    zweispringer: ['Two Knights Defence', 'An active answer to the Italian: you counterattack at once with …Nf6.', ['After Ng5 d5 you are ahead in development.', 'Play actively, but stay alert for tactics.', 'Sharp and entertaining.'], ['Main line']],
    berliner: ['Berlin Defence', 'The Wall: you trade queens early and head for a solid endgame.', ['After Qxd8+ White’s edge is minimal.', 'The black king stands in the centre, but safely.', 'Perfect against the Ruy Lopez.'], ['Endgame variation']]
  };
  D.openings.forEach(function (o) {
    var e = OP[o.id]; if (!e) return;
    o.name_en = e[0]; o.idea_en = e[1]; o.plans_en = e[2]; o.eloHint_en = ['Beginner', 'Intermediate', 'Expert'][o.level - 1];
    G.I18N.known(e[0]); G.I18N.known(e[1]); G.I18N.known(e[2]); G.I18N.known(o.eloHint_en);
    o.lines.forEach(function (l, i) { l.n_en = e[3][i]; G.I18N.known(e[3][i]); l.moves.forEach(function (m) { if (m.ce) G.I18N.known(m.ce); }); });
  });
})(typeof globalThis !== 'undefined' ? globalThis : self);
