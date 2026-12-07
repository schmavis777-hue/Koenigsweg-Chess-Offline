require('../src/js/core.js'); require('../src/js/engine.js'); require('../src/js/data.js'); require('../src/js/coach.js');
// Partie mit Fehlern: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5?! 6.Nxf7 (Fried Liver) Kxf7 7.Qf3+ Ke6 8.Nc3 Nb4 9.Qe4 c6 ...
const sans='e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Nb4 O-O c6 d4 Kd6 Rd1 Ke7 Qe4 Nxc2 Qxe5+ Kf8 Bxd5 Nxa1 Bf4 Be7 Nxd5 Nxb3 Nxe7 Nxd4'.split(' ');
const p=new Core.Chess(); const uci=[]; for(const s of sans){ const m=p.move(s); if(!m){console.log('illegal',s);break;} uci.push(m.from+m.to+(m.promo||'')); }
const game={startFen:Core.START,moves:uci}; const res=[]; const t0=Date.now();
for(let i=0;i<=uci.length;i++){ res.push(Engine.analyze({startFen:Core.START,moves:uci.slice(0,i),depth:8,movetime:250,multipv:2})); }
console.log('analyse',(Date.now()-t0)+'ms');
const r=Coach.classifyGame(game,res,{});
r.moves.forEach(m=>console.log((m.i%2?'   ':'')+(Math.floor(m.i/2)+1)+(m.i%2?'...':'.'),m.san.padEnd(7),m.cls.padEnd(11),m.loss.toFixed(1).padStart(5),m.bestSan||''));
console.log('acc',r.acc.w.toFixed(1),r.acc.b.toFixed(1)); console.log(JSON.stringify(r.counts.w),JSON.stringify(r.counts.b));
