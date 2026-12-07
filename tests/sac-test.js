require('./../src/js/i18n.js');require('../src/js/core.js');require('../src/js/data.js');require('../src/js/data_en.js');require('../src/js/data2.js');require('../src/js/coach.js');
for (const lg of ['en','de']) { I18N.set(lg); for (const pc of ['q','r','n']) { console.log(lg,pc, Coach.extra('hype',{cls:'brilliant',sacP:pc}), '|', Coach.extra('hype',{cls:'blunder',replyMo:{captured:pc==='n'?'q':pc}})); } }
console.log(Coach.extra('warm',{cls:'brilliant',sacP:'q'}));
