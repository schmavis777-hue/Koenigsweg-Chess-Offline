require('../src/js/i18n.js');require('../src/js/core.js'); require('../src/js/engine.js'); require('../src/js/data.js'); require('../src/js/coach.js');
const sans='e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#'.split(' ');
const p=new Core.Chess(); const uci=[]; for(const s of sans){ const m=p.move(s); if(!m){console.log('illegal',s);break;} uci.push(m.from+m.to+(m.promo||'')); }
const game={startFen:Core.START,moves:uci}; const res=[];
for(let i=0;i<=uci.length;i++) res.push(Engine.analyze({startFen:Core.START,moves:uci.slice(0,i),depth:8,movetime:250,multipv:2}));
const r=Coach.classifyGame(game,res,{});
r.moves.forEach(m=>console.log(m.san.padEnd(6),m.cls.padEnd(10),m.sacP||'',m.sacV||'', Coach.extra('hype',m)));
