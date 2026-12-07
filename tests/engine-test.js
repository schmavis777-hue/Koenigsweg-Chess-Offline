require('../src/js/core.js'); require('../src/js/engine.js');
const E=Engine;
function an(fen,depth,ms){ const t=Date.now(); const r=E.analyze({startFen:fen,moves:[],depth,movetime:ms,multipv:2}); console.log(fen.slice(0,30),'→',r.lines.map(l=>l.move+' '+l.score+' d'+l.depth+' pv:'+l.pv.slice(0,5).join(' ')).join(' | '),(Date.now()-t)+'ms','nodes',r.nodes); }
an(Core.START,12,1500);
an('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',10,1000); // Qxf7#
an('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',10,800); // Ra8#
an('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',10,800);
an('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1',14,800);
// bot levels
for(const elo of [300,800,1400,2000,2600]){ const t=Date.now(); const r=E.botMove({startFen:Core.START,moves:['e2e4','e7e5'],elo,movetime:800}); console.log('elo',elo,r.move,r.score,'d',r.depth,(Date.now()-t)+'ms'); }
// style
const r=E.botMove({startFen:Core.START,moves:['e2e4'],elo:1800,movetime:500,style:{pawn:-40,queen:60,hg:80}}); console.log('style',r.move);
// self-play quick: 600 vs 2000, 3 games, check legal and finish
function play(eW,eB,maxPly){ const p=new Core.Chess(); const mv=[]; while(!p.status().over && mv.length<maxPly){ const elo=p.turn?eB:eW; const r=E.botMove({startFen:Core.START,moves:mv,elo,movetime:150}); if(!r.move) break; const o=p.move({from:r.move.slice(0,2),to:r.move.slice(2,4),promo:r.move[4]}); if(!o){console.log('ILLEGAL',r.move);break;} mv.push(r.move);} return p.status().result||'*'; }
const res={}; for(let i=0;i<4;i++){ const a=play(600,2200,200); const b=play(2200,600,200); console.log('600v2200',a,' 2200v600',b);} 
