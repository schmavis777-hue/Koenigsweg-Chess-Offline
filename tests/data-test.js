globalThis.document = undefined;
require('../src/js/i18n.js'); require('../src/js/core.js'); require('../src/js/data.js'); require('../src/js/data_en.js'); require('../src/js/data2.js'); require('../src/js/data_lichess.js');
let bad=0, n=0, lines=0; const ids={};
for(const o of DATA.openings){
  if(ids[o.id]) { console.log('DOPPELTE ID',o.id); bad++; } ids[o.id]=1;
  if(!o.name_en||!o.idea_en) { console.log('FEHLT EN',o.id); bad++; }
  for(const l of o.lines){
    lines++; if(!l.n_en){ console.log('FEHLT n_en',o.id,l.n); bad++; }
    const p=new Core.Chess(); let i=0;
    for(const mv of l.moves){ const r=p.move(mv.san); i++; if(!r){ console.log('FEHLER',o.id,'|',l.n,'Zug',i,mv.san,'Stellung',p.fen()); bad++; break;} n++; }
    if(l.moves.length<(l.db?3:4)){ console.log('ZU KURZ',o.id,l.n); bad++; }
  }
}
for(const b of DATA.bots){ if(!b.book) continue; for(const side of ['w','b']) for(const line of (b.book[side]||[])){ const p=new Core.Chess(); let i=0; for(const t of line.split(' ')){ const r=p.move(t); i++; if(!r){console.log('BOOKFEHLER',b.id,line,i,t);bad++;break;} } } }
console.log('Eröffnungen',DATA.openings.length,'Linien',lines,'Züge geprüft',n,'Fehler',bad);
